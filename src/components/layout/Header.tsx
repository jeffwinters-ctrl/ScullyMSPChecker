import { useAssessment } from '../../context/AssessmentContext';

export default function Header() {
  const { state, dispatch, savedIndicator } = useAssessment();

  return (
    <header className="h-14 bg-charcoal flex items-center print:hidden fixed top-0 left-0 right-0 z-50">
      <div className="w-1.5 h-full bg-primary" />
      <div className="flex items-center justify-between flex-1 px-4">
        <div className="flex items-center gap-3">
          <h1 className="text-white text-base font-semibold tracking-tight">
            Shadow AI Risk Assessment & Proposal Builder
          </h1>
          {savedIndicator && (
            <span className="text-xs text-green-400 animate-pulse">Saved</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => dispatch({ type: 'NEW_ASSESSMENT' })}
            className="px-3 py-1.5 text-xs text-white border border-white/30 rounded hover:bg-white/10 transition-colors"
          >
            New Assessment
          </button>
          {state.showProposal && (
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 text-xs bg-primary text-white rounded hover:bg-red-700 transition-colors"
            >
              Print / Save as PDF
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
