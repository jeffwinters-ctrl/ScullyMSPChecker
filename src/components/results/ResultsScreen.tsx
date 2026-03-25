import { useAssessment } from '../../context/AssessmentContext';
import { calculateCategoryScores, calculateTotalScore, getRiskLevel, getCategoryPercent, getRiskLevelColor, CATEGORY_LABELS } from '../../utils/scoring';
import { generateFindings } from '../../utils/findings';
import { RiskCategory } from '../../types';
import ServiceBuilder from './ServiceBuilder';

const categories: RiskCategory[] = ['gov', 'vis', 'data', 'comp', 'ir'];

export default function ResultsScreen() {
  const { state } = useAssessment();
  const scores = calculateCategoryScores(state.answers);
  const total = calculateTotalScore(scores);
  const level = getRiskLevel(total);
  const findings = generateFindings(scores);

  return (
    <div>
      {/* Risk Summary Hero */}
      <div className="bg-charcoal rounded-lg p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-5">
          <div>
            <div className="text-4xl font-bold text-white">{total}<span className="text-lg text-white/50">/200</span></div>
            <span
              className="inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: getRiskLevelColor(level) }}
            >
              {level} Risk
            </span>
          </div>
          <div className="text-sm text-white/70">
            {state.clientInfo.companyName && <span className="block text-white font-semibold">{state.clientInfo.companyName}</span>}
            Risk assessment completed {state.clientInfo.auditDate}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {categories.map((cat) => {
            const pct = getCategoryPercent(cat, scores);
            return (
              <div key={cat} className="bg-white/5 rounded-md p-3 text-center">
                <div className="text-2xl font-bold text-white">{pct}%</div>
                <div className="text-[10px] text-white/60 mt-0.5">{CATEGORY_LABELS[cat]}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Findings */}
      <div className="mb-8">
        <h3 className="text-lg font-bold text-charcoal mb-3">Key Findings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {findings.map((f, i) => (
            <div key={i} className="border border-light rounded-lg p-4 bg-white">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold text-white
                  ${f.level === 'Critical' ? 'bg-[#922B21]' : f.level === 'High' ? 'bg-primary' : f.level === 'Medium' ? 'bg-orange' : 'bg-green'}`}>
                  {f.level}
                </span>
                <span className="text-xs text-midgray">{CATEGORY_LABELS[f.category]}</span>
              </div>
              <h4 className="text-sm font-semibold text-charcoal mb-1">{f.title}</h4>
              <p className="text-xs text-midgray">{f.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Service Proposal Builder */}
      <ServiceBuilder />
    </div>
  );
}
