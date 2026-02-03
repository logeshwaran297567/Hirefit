
import React, { useState } from 'react';
import { evaluateCandidate } from './services/geminiService';
import { EvaluationResult, EvaluationInput } from './types';
import { CircularProgress } from './components/CircularProgress';
import { VerdictBadge } from './components/VerdictBadge';

const App: React.FC = () => {
  const [input, setInput] = useState<EvaluationInput>({
    jobDescription: '',
    candidateResume: ''
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEvaluate = async () => {
    if (!input.jobDescription.trim() || !input.candidateResume.trim()) {
      setError('Please provide both a Job Description and a Candidate Resume.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await evaluateCandidate(input);
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during evaluation.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setInput({ jobDescription: '', candidateResume: '' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">H</span>
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">HireFit Master</h1>
          </div>
          <div className="text-sm text-slate-500 font-medium">Precision Recruitment Analysis</div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!result ? (
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Candidate Fit Evaluator</h2>
              <p className="mt-4 text-lg text-slate-600">
                Compare candidate resumes against job descriptions with an objective, data-driven lens.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex flex-col space-y-3">
                <label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Job Description</label>
                <textarea
                  className="h-96 w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-sm resize-none shadow-sm bg-white"
                  placeholder="Paste the target job description here..."
                  value={input.jobDescription}
                  onChange={(e) => setInput({ ...input, jobDescription: e.target.value })}
                />
              </div>
              <div className="flex flex-col space-y-3">
                <label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Candidate Resume</label>
                <textarea
                  className="h-96 w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-sm resize-none shadow-sm bg-white"
                  placeholder="Paste the candidate's resume content here..."
                  value={input.candidateResume}
                  onChange={(e) => setInput({ ...input, candidateResume: e.target.value })}
                />
              </div>
            </div>

            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-lg text-sm flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                {error}
              </div>
            )}

            <div className="mt-10 flex justify-center">
              <button
                onClick={handleEvaluate}
                disabled={loading}
                className={`
                  relative px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg shadow-xl shadow-indigo-200 
                  hover:bg-indigo-700 hover:-translate-y-0.5 active:translate-y-0 transition-all
                  disabled:opacity-70 disabled:cursor-not-allowed flex items-center space-x-3
                `}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Evaluating Fit...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span>Generate Evaluation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center space-x-6">
                <CircularProgress score={result.matchScore} />
                <div>
                  <h3 className="text-2xl font-bold text-slate-800">Final Verdict</h3>
                  <div className="mt-2">
                    <VerdictBadge verdict={result.verdict} />
                  </div>
                </div>
              </div>
              <button 
                onClick={reset}
                className="text-slate-400 hover:text-indigo-600 font-semibold text-sm transition-colors flex items-center"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                New Analysis
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strengths */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full">
                <h4 className="flex items-center text-sm font-bold text-emerald-600 uppercase tracking-widest mb-4">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                  Strengths
                </h4>
                <ul className="space-y-4">
                  {result.strengths.map((s, i) => (
                    <li key={i} className="flex items-start text-slate-700 text-sm leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 mr-3 shrink-0"></span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Gaps */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full">
                <h4 className="flex items-center text-sm font-bold text-rose-600 uppercase tracking-widest mb-4">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  Gaps & Weaknesses
                </h4>
                <ul className="space-y-4">
                  {result.gaps.map((g, i) => (
                    <li key={i} className="flex items-start text-slate-700 text-sm leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 mr-3 shrink-0"></span>
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {/* Supporting Reasons */}
               <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl h-full">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4">Justification for {result.verdict}</h4>
                <ul className="space-y-4">
                  {result.reasonsSupporting.map((r, i) => (
                    <li key={i} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-sm text-slate-700 italic">
                      &ldquo;{r}&rdquo;
                    </li>
                  ))}
                </ul>
              </div>

              {/* Opposing Reasons */}
              <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl h-full">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4">Risks & Counter-Arguments</h4>
                <ul className="space-y-4">
                  {result.reasonsAgainst.map((r, i) => (
                    <li key={i} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-sm text-slate-700 italic">
                      &ldquo;{r}&rdquo;
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Suggestions */}
            <div className="bg-indigo-900 p-8 rounded-3xl text-white shadow-2xl shadow-indigo-200">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-indigo-500/30 p-2 rounded-lg">
                  <svg className="w-6 h-6 text-indigo-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <h4 className="text-xl font-bold tracking-tight">Improvement Roadmap</h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {result.improvementSuggestions.map((s, i) => (
                  <div key={i} className="bg-white/10 backdrop-blur-sm p-5 rounded-2xl border border-white/20">
                    <span className="inline-block px-2 py-0.5 rounded bg-indigo-500 text-[10px] font-bold uppercase mb-2">Step {i + 1}</span>
                    <p className="text-indigo-50 text-sm font-medium leading-relaxed">{s}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-200 py-3 text-center text-xs text-slate-400">
        &copy; 2024 HireFit Master &bull; Advanced Talent Intelligence System
      </footer>
    </div>
  );
};

export default App;
