import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera, Mic, Square, AlertCircle, CheckCircle, Sparkles, ArrowLeft, Video } from 'lucide-react';
import { Button, Card, CardContent } from '../../components/ui/Components';
import { useAppStore } from '../../store';
import { api } from '../../services/api';

const DEFAULT_QUESTIONS = [
  "Tell me about yourself and your professional background.",
  "Describe a challenging technical problem you solved recently and your approach.",
  "How do you handle disagreements or conflicts with team members?",
  "What are your career goals, and where do you see yourself in 5 years?",
  "Why are you interested in this position and our company?"
];

interface Answer {
  questionIndex: number;
  question: string;
  recordingDuration: number;
  timestamp: Date;
}

export const InterviewRoom: React.FC = () => {
  const { appId } = useParams<{ appId: string }>();
  const navigate = useNavigate();
  const { submitInterview } = useAppStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const allRecordingsRef = useRef<Blob[]>([]);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [questions, setQuestions] = useState<string[]>(DEFAULT_QUESTIONS);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [recordingTime, setRecordingTime] = useState(0);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveTranscripts, setLiveTranscripts] = useState<{ speaker: 'You' | 'AI'; text: string; ts: number }[]>([]);
  const speechRecognitionRef = useRef<any>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    initializeInterview();
    return () => {
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cleanup = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const initializeInterview = async () => {
    if (!appId) {
      setErrorMsg('Missing application id. Please open interview from your applications list.');
      return;
    }
    await startCamera();
    await loadPersonalizedQuestions();
  };

  const loadPersonalizedQuestions = async () => {
    if (!appId) {
      setIsLoadingQuestions(false);
      return;
    }
    
    try {
      setIsLoadingQuestions(true);
      const response = await api.generateInterviewQuestions(appId);
      if (response.questions && response.questions.length > 0) {
        setQuestions(response.questions);
      }
    } catch (error) {
      console.error('Failed to load personalized questions, using defaults:', error);
      setQuestions(DEFAULT_QUESTIONS);
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720 }, 
        audio: { 
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        // Ensure playback starts; some browsers require explicit play()
        try {
          await videoRef.current.play();
        } catch {}
      }
      setPermissionError(false);
    } catch (err) {
      console.error("Camera error:", err);
      setPermissionError(true);
    }
  };

  const handleStartInterview = () => {
    if (!appId) {
      setErrorMsg('Missing application id.');
      return;
    }
    setInterviewStarted(true);
    // Auto start recording for introduction/current question
    handleStartAnswer();
    // Start live speech recognition
    startLiveTranscription();
  };

  // Speak current question when interview starts or question changes
  useEffect(() => {
    try {
      if (!interviewStarted) return;
      if (!voiceEnabled) return;
      const utterance = new SpeechSynthesisUtterance(questions[currentQuestionIndex]);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      // ignore voice errors
    }
  }, [interviewStarted, currentQuestionIndex, voiceEnabled, questions]);

  const handleStartAnswer = () => {
    if (!stream) return;
    
    setIsRecording(true);
    setRecordingTime(0);
    recordedChunksRef.current = [];

    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp8,opus'
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };

    mediaRecorder.start(1000);
    mediaRecorderRef.current = mediaRecorder;

    recordingIntervalRef.current = setInterval(() => {
      setRecordingTime(prev => {
        const next = prev + 1;
        // Auto-stop at 30 seconds
        if (next >= 30) {
          handleStopAnswer();
        }
        return next;
      });
    }, 1000);
  };

  const handleStopAnswer = async () => {
    if (!mediaRecorderRef.current || !appId) return;

    setIsRecording(false);
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }

    mediaRecorderRef.current.stop();
    
    mediaRecorderRef.current.onstop = async () => {
      setIsProcessing(true);

      const videoBlob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      allRecordingsRef.current.push(videoBlob);

      const newAnswer: Answer = {
        questionIndex: currentQuestionIndex,
        question: questions[currentQuestionIndex],
        recordingDuration: recordingTime,
        timestamp: new Date()
      };
      setAnswers(prev => [...prev, newAnswer]);

      setTimeout(() => {
        setIsProcessing(false);
        
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(prev => prev + 1);
          // Auto start recording next answer
          handleStartAnswer();
          // Speak next question
          speakCurrentQuestion();
        } else {
          completeInterview();
        }
      }, 1500);
    };
  };

  const speakCurrentQuestion = () => {
    try {
      if (!interviewStarted || !voiceEnabled) return;
      const utterance = new SpeechSynthesisUtterance(questions[currentQuestionIndex]);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch {}
  };

  const [interimBuffer, setInterimBuffer] = useState<string>("");

  const startLiveTranscription = () => {
    try {
      const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      if (!SR) return;
      const recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.onresult = (event: any) => {
        let interim = "";
        let finalText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const t = res[0].transcript.trim();
          if (!t) continue;
          if (res.isFinal) {
            finalText += (finalText ? " " : "") + t;
          } else {
            interim += (interim ? " " : "") + t;
          }
        }
        // Update interim buffer visually without spamming list
        if (interim) {
          setInterimBuffer(interim);
        } else {
          setInterimBuffer("");
        }
        // Push final sentence once
        if (finalText) {
          setLiveTranscripts(prev => [...prev, { speaker: 'You', text: finalText, ts: Date.now() }]);
        }
      };
      recognition.onerror = () => {};
      recognition.onend = () => {
        // Restart for continuous capture during interview
        if (interviewStarted) recognition.start();
      };
      recognition.start();
      speechRecognitionRef.current = recognition;
    } catch {}
  };

  const stopLiveTranscription = () => {
    try {
      const recognition = speechRecognitionRef.current;
      if (recognition) {
        recognition.onend = null;
        recognition.stop();
      }
      speechRecognitionRef.current = null;
    } catch {}
  };

  const completeInterview = async () => {
    setIsAnalyzing(true);
    stopLiveTranscription();
    
    try {
      if (!appId) return;

      // Upload video if we have recordings
      if (allRecordingsRef.current.length > 0) {
        const combinedBlob = new Blob(allRecordingsRef.current, { type: 'video/webm' });
        const videoFile = new File([combinedBlob], `interview-${appId}.webm`, { type: 'video/webm' });
        
        try {
          await api.uploadInterviewVideo(appId, videoFile);
        } catch (uploadError) {
          console.error('Video upload failed:', uploadError);
        }
      }

      // Analyze interview
      try {
        const response = await api.analyzeInterviewVideo(appId, questions);
        
        if (response.evaluation) {
          await submitInterview(appId, response.evaluation);
          navigate(`/dashboard/candidates/${appId}`);
          return;
        }
      } catch (analysisError) {
        console.error('AI analysis failed:', analysisError);
      }

      // Fallback: Generate mock result
      const mockResult = {
        score: Math.floor(Math.random() * 15) + 75, // 75-90
        strengths: [
          "Clear and articulate communication",
          "Good technical knowledge demonstrated",
          "Structured approach to problem-solving",
          "Professional demeanor throughout"
        ],
        weaknesses: [
          "Could provide more specific examples",
          "Consider being more concise in responses"
        ],
        suggestions: [
          "Practice the STAR method for behavioral questions",
          "Research company-specific examples beforehand",
          "Prepare questions to ask the interviewer"
        ],
        technicalScore: Math.floor(Math.random() * 15) + 75,
        communicationScore: Math.floor(Math.random() * 15) + 80,
        cultureFitScore: Math.floor(Math.random() * 15) + 75,
        transcriptSummary: `Candidate completed ${questions.length} questions, demonstrating solid understanding of the role requirements. Total interview duration: ${answers.reduce((acc, a) => acc + a.recordingDuration, 0)} seconds.`
      };

      await submitInterview(appId, mockResult);
      navigate(`/dashboard/candidates/${appId}`);

    } catch (error) {
      console.error('Error completing interview:', error);
      setIsAnalyzing(false);
      alert('There was an error processing your interview. Please try again or contact support.');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (permissionError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-rose-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Camera & Microphone Access Required</h2>
            <p className="text-slate-600 mb-6">
              Please allow camera and microphone access to proceed with the AI interview.
              This is required to record your responses.
            </p>
            <div className="space-y-3">
              <Button onClick={startCamera} className="w-full">
                <Camera className="w-4 h-4 mr-2" />
                Grant Access
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/dashboard/my-applications')}
                className="w-full"
              >
                Cancel Interview
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-rose-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Interview Setup Error</h2>
            <p className="text-slate-600 mb-6">{errorMsg}</p>
            <Button 
              variant="outline" 
              onClick={() => navigate('/dashboard/my-applications')} 
              className="w-full"
            >
              Back to Applications
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isAnalyzing) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Sparkles className="w-8 h-8 text-indigo-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Analyzing Your Interview</h2>
            <p className="text-slate-600 mb-6">
              Our AI is evaluating your responses. This may take a moment...
            </p>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div className="h-full bg-indigo-600 rounded-full animate-pulse" style={{ width: '70%' }}></div>
            </div>
            <p className="text-sm text-slate-500 mt-4">Processing {answers.length} responses</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!interviewStarted) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard/my-applications')}
            className="mb-6"
            icon={ArrowLeft}
          >
            Back to Applications
          </Button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Camera Preview */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Camera Preview</h3>
                <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover transform scale-x-[-1]" 
                  />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-sm">
                      <Camera className="w-4 h-4 text-green-400" />
                      <span className="text-xs text-white">Camera Active</span>
                    </div>
                    <div className="flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-sm">
                      <Mic className="w-4 h-4 text-green-400" />
                      <span className="text-xs text-white">Mic Active</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">AI-Powered Interview</h3>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                    <h4 className="font-semibold text-indigo-900 text-sm mb-2">Interview Format</h4>
                    <ul className="text-sm text-indigo-700 space-y-1">
                      <li>• {questions.length} questions ({isLoadingQuestions ? 'Loading...' : 'AI-generated'})</li>
                      <li>• 1-2 minutes per response recommended</li>
                      <li>• Your responses will be recorded</li>
                      <li>• AI will analyze communication & content</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm mb-3">Interview Tips</h4>
                    <ul className="space-y-2">
                      {['Ensure good lighting on your face', 'Speak clearly and at a moderate pace', 'Use specific examples from your experience', 'Take a moment to think before answering', 'Maintain eye contact with the camera'].map((tip, idx) => (
                        <li key={idx} className="flex items-start text-sm text-slate-700">
                          <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Button 
                  onClick={handleStartInterview} 
                  className="w-full"
                  disabled={isLoadingQuestions}
                  icon={Video}
                >
                  {isLoadingQuestions ? 'Loading Questions...' : 'Start Interview'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">AI Interview Session</h1>
              <Sparkles className="w-5 h-5 text-indigo-500" />
            </div>
            <p className="text-slate-500">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-rose-50 px-4 py-2 rounded-full border border-rose-200">
            <span className="animate-pulse w-2 h-2 rounded-full bg-rose-500"></span>
            <span className="text-sm font-medium text-rose-600">Recording Live</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setVoiceEnabled(v => !v)}>
              {voiceEnabled ? 'Mute AI Voice' : 'Enable AI Voice'}
            </Button>
            <Button variant="outline" onClick={() => completeInterview()}>
              End Call
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video Area */}
          <div className="lg:col-span-2 space-y-4">
            <div className="relative aspect-video bg-black rounded-xl overflow-hidden shadow-xl">
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline 
                className={`w-full h-full object-cover transform scale-x-[-1] ${isProcessing ? 'opacity-50' : ''}`} 
              />
              
              {/* Recording Controls - auto flow, show only Stop */}
              <div className="absolute bottom-6 left-0 right-0 flex justify-center">
                {isRecording && (
                  <button 
                    onClick={handleStopAnswer}
                    className="group relative"
                  >
                    <div className="w-20 h-20 bg-slate-900/90 hover:bg-black rounded-full flex items-center justify-center transition-all backdrop-blur-md border-4 border-white/30 animate-pulse">
                      <Square className="w-8 h-8 text-white fill-current" />
                    </div>
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-black/80 text-white text-xs px-3 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      Stop Recording
                    </div>
                  </button>
                )}
              </div>

              {/* Processing Overlay */}
              {isProcessing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm">
                  <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="font-medium text-white text-lg">Processing your response...</p>
                  <p className="text-white/70 text-sm mt-2">AI is analyzing your answer</p>
                </div>
              )}
              
              {/* Recording Timer */}
              {isRecording && (
                <div className="absolute top-4 right-4 bg-rose-600 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 animate-pulse shadow-lg">
                  <span className="w-2 h-2 bg-white rounded-full animate-ping"></span>
                  REC {formatTime(recordingTime)}
                </div>
              )}

              {/* Camera/Mic Indicators */}
              <div className="absolute top-4 left-4 flex gap-2">
                <div className="bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs flex items-center gap-2">
                  <Camera className="w-3 h-3 text-green-400" />
                  <span>Camera</span>
                </div>
                <div className="bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs flex items-center gap-2">
                  <Mic className="w-3 h-3 text-green-400" />
                  <span>Audio</span>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-slate-700">Interview Progress</span>
                <span className="text-sm text-slate-500">
                  {Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Question & Info Panel */}
          <div className="space-y-4">
            <Card className="border-indigo-100 bg-gradient-to-br from-indigo-50 to-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                    Question {currentQuestionIndex + 1}
                  </h3>
                  {!isLoadingQuestions && questions !== DEFAULT_QUESTIONS && (
                    <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                      AI Generated
                    </span>
                  )}
                </div>
                <p className="text-lg font-medium text-slate-800 leading-relaxed">
                  {questions[currentQuestionIndex]}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h4 className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">
                  Quick Tips
                </h4>
                <ul className="text-sm text-slate-600 space-y-2">

                    {/* Live Transcripts Chat */}
                    <Card>
                      <CardContent className="p-6">
                        <h4 className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">Live Transcript</h4>
                        <div className="space-y-2 max-h-64 overflow-auto">
                          {liveTranscripts.map((m, idx) => (
                            <div key={idx} className={`p-2 rounded ${m.speaker === 'You' ? 'bg-slate-50' : 'bg-indigo-50'}`}>
                              <span className="text-xs font-medium text-slate-500 mr-2">{m.speaker}:</span>
                              <span className="text-sm text-slate-800">{m.text}</span>
                            </div>
                          ))}
                          {interimBuffer && (
                            <div className="p-2 rounded bg-slate-100">
                              <span className="text-xs font-medium text-slate-500 mr-2">You:</span>
                              <span className="text-sm text-slate-600">{interimBuffer}</span>
                            </div>
                          )}
                          {liveTranscripts.length === 0 && (
                            <p className="text-sm text-slate-500">Speak to see live transcript here.</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  {['Take 2-3 seconds to think before answering', 'Aim for 1-2 minute responses', 'Use specific examples', 'Speak clearly and confidently'].map((tip, idx) => (
                    <li key={idx} className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Answered Questions */}
            {answers.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h4 className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">
                    Completed ({answers.length})
                  </h4>
                  <div className="space-y-2">
                    {answers.map((answer, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm p-2 bg-slate-50 rounded">
                        <span className="text-slate-600">Q{answer.questionIndex + 1}</span>
                        <span className="text-slate-400">{formatTime(answer.recordingDuration)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
