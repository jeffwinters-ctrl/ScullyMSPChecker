import { useState, useMemo } from 'react';
import { useAssessment } from '../../context/AssessmentContext';
import { calculateCategoryScores } from '../../utils/scoring';
import { getRecommendedServices } from '../../utils/findings';
import { Service, PriceRange } from '../../types';
import servicesData from '../../../public/data/services.json';

const services = servicesData as Service[];
const categoryOrder = [
  'Governance & Policy', 'Discovery & Visibility', 'Data Security & DLP',
  'Compliance & Regulatory', 'Incident Response', 'Training & Awareness', 'Managed Services',
];

function formatPrice(p: PriceRange | null): string {
  if (!p) return '—';
  return `$${p.low.toLocaleString()}–$${p.high.toLocaleString()}`;
}

export default function ServiceBuilder() {
  const { state, dispatch } = useAssessment();
  const scores = calculateCategoryScores(state.answers);
  const recommended = useMemo(() => getRecommendedServices(scores, services), [state.answers]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [initialized, setInitialized] = useState(false);

  if (!initialized && state.selectedServices.length === 0 && recommended.length > 0) {
    dispatch({ type: 'SET_SELECTED_SERVICES', ids: [...recommended] });
    setInitialized(true);
  }

  const isSelected = (id: number) => state.selectedServices.includes(id);

  const totals = useMemo(() => {
    const selected = services.filter((s) => isSelected(s.id));
    let setupLow = 0, setupHigh = 0, monthlyLow = 0, monthlyHigh = 0;
    selected.forEach((s) => {
      if (s.setupPrice) { setupLow += s.setupPrice.low; setupHigh += s.setupPrice.high; }
      if (s.monthlyPrice) { monthlyLow += s.monthlyPrice.low; monthlyHigh += s.monthlyPrice.high; }
    });
    return {
      count: selected.length, setupLow, setupHigh, monthlyLow, monthlyHigh,
      yr1Low: setupLow + monthlyLow * 12,
      yr1High: setupHigh + monthlyHigh * 12,
    };
  }, [state.selectedServices]);

  const toggleCategory = (cat: string) => {
    setCollapsed((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <div>
      <h3 className="text-lg font-bold text-charcoal mb-3">Service Proposal Builder</h3>

      {/* Sticky pricing bar */}
      <div className="sticky top-[60px] z-20 bg-white border border-light rounded-lg p-3 mb-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div>
            <span className="text-midgray">Selected:</span>{' '}
            <span className="font-bold text-charcoal">{totals.count}</span>
          </div>
          <div>
            <span className="text-midgray">Setup:</span>{' '}
            <span className="font-bold text-charcoal">${totals.setupLow.toLocaleString()}–${totals.setupHigh.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-midgray">Monthly:</span>{' '}
            <span className="font-bold text-charcoal">${totals.monthlyLow.toLocaleString()}–${totals.monthlyHigh.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-midgray">Year 1:</span>{' '}
            <span className="font-bold text-charcoal">${totals.yr1Low.toLocaleString()}–${totals.yr1High.toLocaleString()}</span>
          </div>
          <div className="flex gap-2 ml-auto">
            <button
              onClick={() => dispatch({ type: 'CLEAR_SERVICES' })}
              className="px-3 py-1.5 border border-light rounded text-midgray hover:bg-light transition-colors"
            >
              Clear all
            </button>
            <button
              onClick={() => dispatch({ type: 'SHOW_CUSTOMIZE' })}
              className="px-4 py-1.5 bg-green text-white rounded hover:bg-green/90 transition-colors font-semibold"
            >
              Accept &amp; Generate Proposal &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Service categories */}
      {categoryOrder.map((cat) => {
        const catServices = services.filter((s) => s.category === cat);
        if (catServices.length === 0) return null;
        const isCollapsed = collapsed[cat];

        return (
          <div key={cat} className="mb-3">
            <button
              onClick={() => toggleCategory(cat)}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-slate/5 border border-light rounded-t-lg text-sm font-semibold text-slate hover:bg-slate/10 transition-colors"
            >
              <span>{cat} ({catServices.filter((s) => isSelected(s.id)).length}/{catServices.length})</span>
              <span className="text-midgray">{isCollapsed ? '+' : '\u2212'}</span>
            </button>
            {!isCollapsed && (
              <div className="border border-t-0 border-light rounded-b-lg divide-y divide-light">
                {catServices.map((svc) => {
                  const sel = isSelected(svc.id);
                  const rec = recommended.includes(svc.id);
                  return (
                    <div
                      key={svc.id}
                      className={`flex items-start gap-3 px-4 py-3 text-sm transition-colors ${sel ? 'bg-blue/5' : 'bg-white'}`}
                    >
                      <input
                        type="checkbox"
                        checked={sel}
                        onChange={() => dispatch({ type: 'TOGGLE_SERVICE', serviceId: svc.id })}
                        className="mt-1 shrink-0 accent-primary"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-charcoal">{svc.name}</span>
                          {rec && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-yellow-400/80 text-yellow-900">
                              Recommended
                            </span>
                          )}
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold
                            ${svc.priority === 'Immediate' ? 'bg-primary/10 text-primary' : svc.priority === 'High' ? 'bg-orange/10 text-orange' : 'bg-light text-midgray'}`}>
                            {svc.priority}
                          </span>
                        </div>
                        <p className="text-xs text-midgray mt-0.5">{svc.description}</p>
                      </div>
                      <div className="text-right shrink-0 space-y-0.5">
                        <div className="text-xs text-midgray">Setup: {formatPrice(svc.setupPrice)}</div>
                        <div className="text-xs text-midgray">Monthly: {formatPrice(svc.monthlyPrice)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
