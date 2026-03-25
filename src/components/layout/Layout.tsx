import { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { useAssessment } from '../../context/AssessmentContext';
import { getCompletionPercent } from '../../utils/scoring';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { state } = useAssessment();
  const totalQuestions = 24;
  const pct = getCompletionPercent(state.answers, totalQuestions);

  return (
    <div className="min-h-screen bg-vlight">
      <Header />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="fixed top-14 left-0 right-0 h-1 bg-light z-30 print:hidden lg:left-[252px]">
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed top-[62px] left-3 z-30 lg:hidden p-2 bg-charcoal rounded text-white print:hidden"
        aria-label="Open sidebar"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <main className="pt-[60px] lg:ml-[252px] min-h-screen">
        <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
