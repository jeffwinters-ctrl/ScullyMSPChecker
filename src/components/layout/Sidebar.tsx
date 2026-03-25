import { useAssessment } from '../../context/AssessmentContext';
import { calculateCategoryScores, calculateTotalScore, getRiskLevel, getCategoryPercent, getRiskLevelColor, CATEGORY_LABELS } from '../../utils/scoring';
import { RiskCategory } from '../../types';
import phasesData from '../../../public/data/questions.json';

const phases = [
  { id: 0, label: 'Client Intake' },
  ...phasesData.map((p: any) => ({ id: p.id, label: p.title })),
];

const categories: RiskCategory[] = ['gov', 'vis', 'data', 'comp', 'ir'];

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, dispatch } = useAssessment();
  const scores = calculateCategoryScores(state.answers);
  const total = calculateTotalScore(scores);
  const level = getRiskLevel(total);

  const phaseComplete = (phaseId: number): boolean => {
    if (phaseId === 0) {
      const c = state.clientInfo;
      return !!(c.companyName && c.contactName && c.industry && c.employeeCount);
    }
    const phaseQuestions = phasesData.find((p: any) => p.id === phaseId)?.questions || [];
    return phaseQuestions.every((q: any) => state.answers[q.id]);
  };

  const handleNav = (phaseId: number) => {
    if (phaseId <= 6) {
      dispatch({ type: 'SET_PHASE', phase: phaseId });
    }
    onClose();
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed top-14 left-0 bottom-0 w-[252px] bg-charcoal flex flex-col z-40 transition-transform duration-200
          ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <nav className="flex-1 overflow-y-auto py-3">
          {phases.map((p) => {
            const isActive = !state.showResults && !state.showProposal && state.currentPhase === p.id;
            const done = phaseComplete(p.id);
            return (
              <button
                key={p.id}
                onClick={() => handleNav(p.id)}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm transition-colors
                  ${isActive ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0
                  ${done ? 'bg-green text-white' : 'border border-white/30 text-white/50'}`}>
                  {done ? '\u2713' : p.id}
                </span>
                <span className="truncate">{p.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => {
              dispatch({ type: 'SHOW_RESULTS' });
              onClose();
            }}
            className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm transition-colors
              ${state.showResults && !state.showProposal ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
          >
            <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border border-white/30 text-white/50 shrink-0">R</span>
            <span>Results & Proposal</span>
          </button>
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="text-center mb-3">
            <div className="text-3xl font-bold text-white">{total}</div>
            <div className="text-xs text-white/50">of 200</div>
            <span
              className="inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: getRiskLevelColor(level) }}
            >
              {level} Risk
            </span>
          </div>
          <div className="space-y-2">
            {categories.map((cat) => {
              const pct = getCategoryPercent(cat, scores);
              return (
                <div key={cat}>
                  <div className="flex justify-between text-[10px] text-white/60 mb-0.5">
                    <span>{CATEGORY_LABELS[cat]}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: pct >= 60 ? '#C0392B' : pct >= 30 ? '#D35400' : '#1E8449',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}
