import React from 'react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { InterviewResult } from '../../types';

interface Props {
  result: InterviewResult;
}

export const AnalysisCharts: React.FC<Props> = ({ result }) => {
  const radarData = [
    { subject: 'Technical', A: result.technicalScore, fullMark: 100 },
    { subject: 'Communication', A: result.communicationScore, fullMark: 100 },
    { subject: 'Culture Fit', A: result.cultureFitScore, fullMark: 100 },
    { subject: 'Problem Solving', A: (result.technicalScore + result.communicationScore) / 2, fullMark: 100 },
    { subject: 'Confidence', A: result.communicationScore - 5, fullMark: 100 },
  ];

  const barData = [
    { name: 'Technical', score: result.technicalScore },
    { name: 'Comm.', score: result.communicationScore },
    { name: 'Culture', score: result.cultureFitScore },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="h-80 w-full">
        <h4 className="text-sm font-semibold text-slate-500 mb-4 text-center">Competency Radar</h4>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#cbd5e1" />
            <Radar
              name="Candidate"
              dataKey="A"
              stroke="#4F46E5" // Indigo 600
              fill="#4F46E5"   // Indigo 600
              fillOpacity={0.4}
            />
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="h-80 w-full">
        <h4 className="text-sm font-semibold text-slate-500 mb-4 text-center">Score Breakdown</h4>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Bar dataKey="score" fill="#4F46E5" radius={[4, 4, 0, 0]} barSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};