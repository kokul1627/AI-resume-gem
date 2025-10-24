
import React from 'react';
import { AnalysisResult, DetailItem, Score } from '../types';

interface ResultsDisplayProps {
  result: AnalysisResult;
  candidateName: string;
}

const ScoreCircle: React.FC<{ score: number }> = ({ score }) => {
  const percentage = score * 10;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 8) return 'stroke-green-500';
    if (s >= 5) return 'stroke-yellow-500';
    return 'stroke-red-500';
  };

  return (
    <div className="relative flex items-center justify-center w-40 h-40">
      <svg className="w-full h-full" viewBox="0 0 100 100">
        <circle
          className="text-slate-200 dark:text-slate-700"
          strokeWidth="10"
          stroke="currentColor"
          fill="transparent"
          r="45"
          cx="50"
          cy="50"
        />
        <circle
          className={`${getColor(score)} transition-all duration-1000 ease-out`}
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r="45"
          cx="50"
          cy="50"
          transform="rotate(-90 50 50)"
        />
      </svg>
      <span className="absolute text-4xl font-bold">{score.toFixed(1)}</span>
    </div>
  );
};


const DetailRow: React.FC<{
  label: string;
  item: DetailItem;
  score: Score;
}> = ({ label, item, score }) => {
  
  const formatValue = (value: string | number | string[]) => {
    if (Array.isArray(value)) {
      return value.length > 0 ? (
        <ul className="list-disc list-inside">
          {value.map((v, i) => <li key={i}>{v}</li>)}
        </ul>
      ) : 'N/A';
    }
    return value || 'N/A';
  };

  return (
    <tr className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50">
      <td className="p-4 font-semibold text-slate-600 dark:text-slate-300 align-top">{label}</td>
      <td className="p-4 text-slate-700 dark:text-slate-300 align-top">{formatValue(item.jd_requirement)}</td>
      <td className="p-4 text-slate-700 dark:text-slate-300 align-top">{formatValue(item.resume_extract)}</td>
      <td className="p-4 text-center font-bold text-lg align-top">{score.score}/10</td>
      <td className="p-4 text-sm text-slate-600 dark:text-slate-400 align-top italic">{score.justification}</td>
    </tr>
  );
};


const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result, candidateName }) => {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-8 border border-slate-200 dark:border-slate-700">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-2">Overall Match Score</h2>
        <p className="text-center text-slate-600 dark:text-slate-400 mb-6">For candidate: <span className="font-semibold text-blue-500">{candidateName}</span></p>
        <div className="flex justify-center">
            <ScoreCircle score={result.resume_scoring.score} />
        </div>
        <p className="text-center mt-6 text-slate-600 dark:text-slate-400 italic max-w-2xl mx-auto">{result.resume_scoring.justification}</p>
      </div>
      
      <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 md:p-8 border border-slate-200 dark:border-slate-700">
        <h3 className="text-2xl font-bold mb-6">Detailed Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left table-auto">
            <thead className="bg-slate-100 dark:bg-slate-900/50 text-sm uppercase text-slate-500 dark:text-slate-400">
              <tr>
                <th className="p-4 w-1/6">Category</th>
                <th className="p-4 w-1/4">JD Requirement</th>
                <th className="p-4 w-1/4">Resume Extract</th>
                <th className="p-4 w-1/12 text-center">Score</th>
                <th className="p-4 w-1/4">Justification</th>
              </tr>
            </thead>
            <tbody>
              <DetailRow label="Job Role" item={result.details.job_role} score={result.job_role_score} />
              <DetailRow label="Education" item={result.details.educational_qualification} score={result.academic_score} />
              <DetailRow label="ML Experience (Yrs)" item={result.details.experience_ml} score={result.experience_ml_score} />
              <DetailRow label="Mandatory Skills" item={result.details.technical_skills_mand} score={result.technical_skills_mand_score} />
              <DetailRow label="Traditional NLP Skills" item={result.details.technical_skills_nlp} score={result.technical_skills_nlp_score} />
              <DetailRow label="GenAI & Other Skills" item={result.details.technical_skills_other} score={result.technical_skills_other_score} />
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ResultsDisplay;
