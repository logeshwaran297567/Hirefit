
import React from 'react';
import { Verdict } from '../types';

interface VerdictBadgeProps {
  verdict: Verdict;
}

export const VerdictBadge: React.FC<VerdictBadgeProps> = ({ verdict }) => {
  const styles = {
    Hire: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Hold: 'bg-amber-100 text-amber-700 border-amber-200',
    Reject: 'bg-rose-100 text-rose-700 border-rose-200'
  };

  return (
    <div className={`px-4 py-1.5 rounded-full border text-sm font-bold tracking-wide uppercase ${styles[verdict]}`}>
      {verdict}
    </div>
  );
};
