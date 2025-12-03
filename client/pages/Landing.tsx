import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PlayCircle, 
  Users, 
  BarChart3, 
  ArrowRight, 
  Star, 
  Briefcase, 
  Video, 
  Trophy,
  CheckCircle,
  Zap,
  Twitter,
  Linkedin,
  Github,
  Check,
  Hexagon,
  Triangle,
  Circle,
  Box,
  Layers,
  Command,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Button } from '../components/ui/Components';

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const logos = [
    { name: "TechFlow", icon: Hexagon },
    { name: "Nebula", icon: Circle },
    { name: "DevCorp", icon: Box },
    { name: "InnovateX", icon: Layers },
    { name: "TrioSystems", icon: Triangle },
    { name: "CmdLine", icon: Command },
  ];

  const faqs = [
    {
      question: "How does the AI scoring model work?",
      answer: "Our AI models analyze audio transcriptions, vocal tone, and keywords against a database of millions of successful interviews. We provide a breakdown of technical accuracy, communication clarity, and cultural fit confidence scores validated by HR experts."
    },
    {
      question: "Can I customize the interview questions?",
      answer: "Absolutely. You can choose from our library of 500+ role-specific questions or write your own custom questions tailored to your specific job requirements."
    },
    {
      question: "Is the video interview recorded?",
      answer: "Yes, the entire session is recorded securely. You can watch the playback, view the transcript, or jump to specific questions using our timestamped navigation."
    },
    {
      question: "What happens if a candidate tries to cheat?",
      answer: "Our proctoring features monitor for multiple voices, tab switching, and suspicious eye movement patterns. We flag these incidents in the final report for your review."
    },
    {
      question: "Is there a free trial available?",
      answer: "Yes! We offer a 14-day free trial with full access to all features, including AI analysis for up to 10 candidates. No credit card required to get started."
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      {/* Navbar */}
      <nav className="border-b border-slate-100 backdrop-blur-md bg-white/70 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <PlayCircle className="text-indigo-600 w-6 h-6" />
              <span className="text-xl font-bold text-slate-900">TalentAI</span>
            </div>
            <div className="flex space-x-4">
              <Button variant="ghost" onClick={() => navigate('/auth?mode=login')}>Log in</Button>
              <Button onClick={() => navigate('/auth?mode=signup')}>Get Started</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="inline-flex items-center py-1 px-3 rounded-full bg-indigo-50 text-indigo-600 text-sm font-semibold mb-6 border border-indigo-100">
            <Zap className="w-4 h-4 mr-2" /> New: AI-Powered Analysis 2.0
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-tight">
            Hire the best talent,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
              twice as fast.
            </span>
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-600 mb-10 leading-relaxed">
            TalentAI automates the first round of interviews with intelligent, role-specific video assessments. Get detailed insights, scores, and transcripts instantly.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-lg shadow-indigo-500/25" onClick={() => navigate('/auth?mode=signup')}>
              Start Hiring Now <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full" onClick={() => navigate('/auth?mode=login')}>
              I'm a Candidate
            </Button>
          </div>
        </div>
        
        {/* Background blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none z-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute top-20 right-10 w-72 h-72 bg-violet-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>
      </section>

      {/* Trusted By - Infinite Scroll */}
      <section className="py-10 bg-white border-y border-slate-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-center">
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Trusted by 500+ innovative companies</p>
        </div>
        <div className="relative w-full overflow-hidden mask-linear-gradient">
            <div className="flex w-max animate-scroll">
                {/* First Set */}
                {[...logos, ...logos, ...logos].map((logo, index) => (
                    <div key={index} className="flex items-center space-x-2 mx-12 opacity-60 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 cursor-pointer">
                        <logo.icon className="w-8 h-8 text-indigo-600" />
                        <span className="text-xl font-bold text-slate-700">{logo.name}</span>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-indigo-900 py-12 text-white border-y border-indigo-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-indigo-800/50">
                {[
                    { label: "Candidates Interviewed", value: "10,000+" },
                    { label: "Hours Saved", value: "50,000+" },
                    { label: "Partner Companies", value: "500+" },
                    { label: "AI Accuracy", value: "99.9%" },
                ].map((stat, i) => (
                    <div key={i} className="px-4">
                        <div className={`text-3xl md:text-4xl font-bold mb-1 ${stat.label.includes("Accuracy") ? 'text-neon' : 'text-indigo-200'}`}>{stat.value}</div>
                        <div className="text-indigo-300 text-sm font-medium uppercase tracking-wide">{stat.label}</div>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Top Companies Choose TalentAI</h2>
            <p className="text-lg text-slate-600">We replace the bottleneck of initial screening with an intelligent, unbiased, and efficient process.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: PlayCircle,
                title: "Automated Interviews",
                desc: "Candidates complete video interviews on their own time. Our AI asks follow-up questions."
              },
              {
                icon: BarChart3,
                title: "Intelligent Scoring",
                desc: "Get objective scores on technical skills, communication, and culture fit instantly."
              },
              {
                icon: Users,
                title: "Recruiter Dashboard",
                desc: "Manage pipelines, review top candidates, and share reports with your team seamlessly."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-6 text-indigo-600">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-20">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">How It Works</h2>
                <p className="text-lg text-slate-600">Streamline your hiring process in four simple steps.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
                {/* Connector Line (Desktop) */}
                <div className="hidden md:block absolute top-8 left-0 w-full h-0.5 bg-gradient-to-r from-indigo-100 via-violet-200 to-indigo-100 -z-10" />

                {[
                    { title: "Create Job", desc: "Define the role and key competencies required.", icon: Briefcase }, 
                    { title: "Invite Candidates", desc: "Share a magic link or invite via email instantly.", icon: Users },
                    { title: "AI Interview", desc: "Candidates take a secure video interview 24/7.", icon: Video },
                    { title: "Instant Results", desc: "Review detailed scores and hire the best.", icon: Trophy }, 
                ].map((step, i) => (
                    <div key={i} className="text-center relative bg-white p-4">
                        <div className="w-16 h-16 mx-auto bg-white border-2 border-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-xl shadow-lg mb-6 z-10 relative">
                             <step.icon className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
             <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Trusted by HR Leaders</h2>
                <p className="text-lg text-slate-600">See what recruitment managers are saying about TalentAI.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                    { quote: "TalentAI cut our screening time by 70%. The AI insights are surprisingly accurate and detailed.", author: "Sarah Jenkins", role: "Head of People, TechFlow" },
                    { quote: "The candidate experience is seamless. We can now interview 100s of candidates overnight without lifting a finger.", author: "Michael Chen", role: "Recruiting Manager, DevCorp" },
                    { quote: "I love the radar charts. It makes comparing candidates so much easier and objective than skimming resumes.", author: "Jessica Lee", role: "HR Director, StartUp Inc" }
                ].map((t, i) => (
                    <div key={i} className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm relative">
                        <div className="flex text-amber-400 mb-4">
                            {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-current" />)}
                        </div>
                        <p className="text-slate-700 mb-6 italic text-lg leading-relaxed">"{t.quote}"</p>
                        <div className="flex items-center pt-4 border-t border-slate-50">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-full flex items-center justify-center font-bold text-white mr-3 shadow-md">
                                {t.author.charAt(0)}
                            </div>
                            <div>
                                <div className="font-bold text-slate-900">{t.author}</div>
                                <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">{t.role}</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-slate-600">Everything you need to know about the product and billing.</p>
          </div>
          
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="border border-slate-200 rounded-lg overflow-hidden transition-all duration-200 hover:border-indigo-200">
                <button
                  className="w-full flex justify-between items-center p-5 text-left bg-white hover:bg-slate-50 transition-colors focus:outline-none"
                  onClick={() => toggleFaq(index)}
                >
                  <span className="font-medium text-slate-900 text-lg">{faq.question}</span>
                  {openFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-indigo-600 transition-transform" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 transition-transform" />
                  )}
                </button>
                <div 
                  className={`px-5 text-slate-600 overflow-hidden transition-all duration-300 ease-in-out ${
                    openFaq === index ? 'max-h-48 pb-5 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="leading-relaxed">{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-12 text-center bg-slate-50 rounded-2xl p-8 border border-slate-100">
            <h4 className="font-semibold text-slate-900 mb-2">Still have questions?</h4>
            <p className="text-slate-600 mb-6">Can’t find the answer you’re looking for? Please chat to our friendly team.</p>
            <Button variant="secondary" onClick={() => window.location.href = 'mailto:support@talentai.com'}>Get in touch</Button>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 bg-indigo-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-900"></div>
        
        {/* Abstract Shapes */}
        <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-violet-500/30 rounded-full blur-3xl"></div>

        <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-50 mb-8 backdrop-blur-sm">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-sm font-medium">New: GPT-4o Integration Live</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight leading-tight">
                Ready to transform your <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-violet-200">hiring pipeline?</span>
            </h2>
            
            <p className="text-indigo-100 text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed font-light">
                Join 10,000+ forward-thinking companies using TalentAI to identify top talent, reduce bias, and save 50+ hours per hire.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
                <Button size="lg" className="bg-white text-black hover:bg-indigo-50 hover:text-white border-none h-14 px-8 text-lg font-semibold shadow-xl shadow-indigo-900/20" onClick={() => navigate('/auth?mode=signup')}>
                    Start Your Free Trial
                </Button>
                <Button size="lg" variant="outline" className="text-white border-white/30 hover:bg-white/10 h-14 px-8 text-lg backdrop-blur-sm">
                    Schedule a Demo
                </Button>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 text-indigo-200/80 text-sm font-medium">
                <div className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-emerald-400" />
                    <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-emerald-400" />
                    <span>14-day free trial</span>
                </div>
                <div className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-emerald-400" />
                    <span>Cancel anytime</span>
                </div>
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-indigo-950 text-indigo-200/70 pt-20 pb-10 border-t border-indigo-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-16">
                <div className="col-span-1 md:col-span-2">
                    <div className="flex items-center space-x-2 text-white mb-6">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                            <PlayCircle className="text-white w-5 h-5" />
                        </div>
                        <span className="text-2xl font-bold">TalentAI</span>
                    </div>
                    <p className="text-indigo-200/70 leading-relaxed mb-8 max-w-sm">
                        The intelligent hiring platform that automates screening, reduces bias, and identifies the best candidates instantly using advanced AI models.
                    </p>
                    <div className="flex space-x-4">
                        {[Twitter, Linkedin, Github].map((Icon, i) => (
                            <a key={i} href="#" className="w-10 h-10 bg-indigo-900/50 rounded-lg flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all duration-300 border border-indigo-900 hover:border-indigo-500 text-indigo-300">
                                <Icon className="w-5 h-5" />
                            </a>
                        ))}
                    </div>
                </div>

                <div>
                    <h4 className="text-white font-semibold mb-6">Product</h4>
                    <ul className="space-y-4">
                        {['Features', 'Pricing', 'Integrations', 'Enterprise', 'Changelog'].map((item) => (
                            <li key={item}><a href="#" className="hover:text-indigo-400 transition-colors block text-sm">{item}</a></li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h4 className="text-white font-semibold mb-6">Company</h4>
                    <ul className="space-y-4">
                        {['About Us', 'Careers', 'Blog', 'Contact', 'Partners'].map((item) => (
                            <li key={item}><a href="#" className="hover:text-indigo-400 transition-colors block text-sm">{item}</a></li>
                        ))}
                    </ul>
                </div>

                <div className="col-span-1 md:col-span-2">
                    <h4 className="text-white font-semibold mb-6">Stay Updated</h4>
                    <p className="text-sm text-indigo-300/80 mb-4">Subscribe to our newsletter for the latest hiring trends and AI insights.</p>
                    <div className="flex gap-2 justify-center items-center">
                        <input 
                            type="email" 
                            placeholder="Enter your email" 
                            className="bg-indigo-900/50 border border-indigo-800 text-white text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5 placeholder-indigo-400/50"
                        />
                        <Button size="sm" className="whitespace-nowrap">Subscribe</Button>
                    </div>
                </div>
            </div>

            <div className="border-t border-indigo-900 pt-8 flex flex-col md:flex-row justify-between items-center text-sm">
                <p>&copy; {new Date().getFullYear()} TalentAI Inc. All rights reserved.</p>
                <div className="flex flex-wrap gap-6 mt-4 md:mt-0">
                    <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                    <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                    <a href="#" className="hover:text-white transition-colors">Security</a>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-900 border border-indigo-800">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        <span className="text-xs font-medium text-indigo-200">All Systems Operational</span>
                    </div>
                </div>
            </div>
        </div>
      </footer>
    </div>
  );
};