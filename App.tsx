
import React, { useState, useCallback } from 'react';
import { AnalysisResult } from './types';
import { analyzeResumeAndJD } from './services/geminiService';
import { extractTextFromFile } from './utils/fileUtils';
import FileUpload from './components/FileUpload';
import ResultsDisplay from './components/ResultsDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import { HeaderIcon } from './components/icons';

const App: React.FC = () => {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleResumeChange = (file: File | null) => {
    setResumeFile(file);
    setAnalysisResult(null);
    setError(null);
  };

  const handleJdChange = (file: File | null) => {
    setJdFile(file);
    setAnalysisResult(null);
    setError(null);
  };

  const handleSubmit = useCallback(async () => {
    if (!resumeFile || !jdFile) {
      setError('Please upload both a resume and a job description.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const [resumeText, jdText] = await Promise.all([
        extractTextFromFile(resumeFile),
        extractTextFromFile(jdFile),
      ]);

      if (!resumeText.trim()) {
        throw new Error("Could not extract text from the resume PDF. It might be an image-based file. Please use a text-based PDF.");
      }
      if (!jdText.trim()) {
        throw new Error("The job description file appears to be empty.");
      }
      
      const result = await analyzeResumeAndJD(resumeText, jdText);
      setAnalysisResult(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      console.error(err);
      setError(`Analysis Failed: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [resumeFile, jdFile]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      <main className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-8 md:mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <HeaderIcon />
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-teal-400">
              AI Resume Analyzer
            </h1>
          </div>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Upload a resume and job description to get an NLP-focused analysis and compatibility score.
          </p>
        </header>

        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 md:p-8 border border-slate-200 dark:border-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <FileUpload
              id="resume-upload"
              label="Upload Resume"
              onFileChange={handleResumeChange}
              acceptedTypes=".pdf"
              file={resumeFile}
            />
            <FileUpload
              id="jd-upload"
              label="Upload Job Description"
              onFileChange={handleJdChange}
              acceptedTypes=".txt,.md"
              file={jdFile}
            />
          </div>

          <div className="text-center">
            <button
              onClick={handleSubmit}
              disabled={!resumeFile || !jdFile || isLoading}
              className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-400 disabled:dark:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            >
              {isLoading ? 'Analyzing...' : 'Analyze Match'}
            </button>
          </div>
        </div>
        
        {isLoading && <LoadingSpinner />}
        
        {error && (
            <div className="max-w-4xl mx-auto mt-8 p-4 bg-red-100 dark:bg-red-900/50 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded-lg text-center">
                <p className="font-semibold">Error</p>
                <p>{error}</p>
            </div>
        )}

        {analysisResult && !isLoading && (
          <div className="mt-8 md:mt-12">
            <ResultsDisplay result={analysisResult} candidateName={analysisResult.candidate_name} />
          </div>
        )}

      </main>
       <footer className="text-center p-4 mt-8 text-slate-500 dark:text-slate-400 text-sm">
        <p>Built with React & Tailwind CSS</p>
      </footer>
    </div>
  );
};

export default App;
