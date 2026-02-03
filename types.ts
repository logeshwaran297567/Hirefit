
export type Verdict = 'Hire' | 'Hold' | 'Reject';

export interface EvaluationResult {
  matchScore: number;
  strengths: string[];
  gaps: string[];
  verdict: Verdict;
  reasonsSupporting: string[];
  reasonsAgainst: string[];
  improvementSuggestions: string[];
}

export interface EvaluationInput {
  jobDescription: string;
  candidateResume: string;
}
