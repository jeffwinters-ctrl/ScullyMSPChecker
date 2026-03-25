import React from 'react';
import { useAssessment } from '../../context/AssessmentContext';
import { calculateCategoryScores, calculateTotalScore, getRiskLevel, getCategoryPercent, getRiskLevelColor, CATEGORY_LABELS } from '../../utils/scoring';
import { generateFindings } from '../../utils/findings';
import { RiskCategory, Service, PriceRange } from '../../types';
import servicesData from '../../../public/data/services.json';
import phasesData from '../../../public/data/questions.json';

const allServices = servicesData as Service[];
const categories: RiskCategory[] = ['gov', 'vis', 'data', 'comp', 'ir'];
const categoryOrder = [
  'Governance & Policy', 'Discovery & Visibility', 'Data Security & DLP',
  'Compliance & Regulatory', 'Incident Response', 'Training & Awareness', 'Managed Services',
];

function fmt(p: PriceRange | null): string {
  if (!p) return '\u2014';
  return `$${p.low.toLocaleString()}\u2013$${p.high.toLocaleString()}`;
}

export default function Proposal() {
  const { state, dispatch } = useAssessment();
  const scores = calculateCategoryScores(state.answers);
  const total = calculateTotalScore(scores);
  const level = getRiskLevel(total);
  const findings = generateFindings(scores);
  const selected = allServices.filter((s) => state.selectedServices.includes(s.id));
  const c = state.proposalCustomization;
  const ci = state.clientInfo;

  let setupLow = 0, setupHigh = 0, monthlyLow = 0, monthlyHigh = 0;
  selected.forEach((s) => {
    if (s.setupPrice) { setupLow += s.setupPrice.low; setupHigh += s.setupPrice.high; }
    if (s.monthlyPrice) { monthlyLow += s.monthlyPrice.low; monthlyHigh += s.monthlyPrice.high; }
  });
  const yr1Low = setupLow + monthlyLow * 12;
  const yr1High = setupHigh + monthlyHigh * 12;

  const notesEntries = Object.values(state.answers).filter((a) => a.notes.trim());

  const immediate = selected.filter((s) => s.priority === 'Immediate');
  const high = selected.filter((s) => s.priority === 'High');
  const standard = selected.filter((s) => s.priority === 'Standard');

  return (
    <div className="proposal-page bg-white">
      {/* Actions bar (screen only) */}
      <div className="print:hidden mb-6 flex gap-3">
        <button
          onClick={() => dispatch({ type: 'BACK_TO_SERVICE_BUILDER' })}
          className="px-4 py-2 text-sm border border-light rounded-md hover:bg-light transition-colors"
        >
          &larr; Back to service builder
        </button>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 text-sm bg-primary text-white rounded-md hover:bg-red-700 transition-colors font-semibold"
        >
          Print / Save as PDF
        </button>
      </div>

      {/* Cover */}
      <div className="bg-charcoal rounded-lg overflow-hidden mb-8 print:rounded-none print:mb-6">
        <div className="flex">
          <div className="w-1.5 bg-primary shrink-0" />
          <div className="p-8 flex-1">
            {c.mspLogoUrl && (
              <img src={c.mspLogoUrl} alt="Logo" className="h-10 mb-4 object-contain" />
            )}
            {c.mspName && <div className="text-xs text-white/50 mb-2 uppercase tracking-wider">{c.mspName}</div>}
            <h1 className="text-2xl font-bold text-white mb-2">{c.title}</h1>
            <p className="text-sm text-white/70 mb-4">
              Prepared for <strong className="text-white">{ci.companyName || 'Client'}</strong> based on onsite risk assessment conducted {ci.auditDate}
            </p>
            <span
              className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: getRiskLevelColor(level) }}
            >
              {level} Risk — {total}/200
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-2 mt-6 text-xs text-white/70">
              <div><span className="text-white/40">Prepared for:</span> {ci.companyName}</div>
              <div><span className="text-white/40">Contact:</span> {ci.contactName}{ci.contactTitle ? `, ${ci.contactTitle}` : ''}</div>
              <div><span className="text-white/40">Audit date:</span> {ci.auditDate}</div>
              <div><span className="text-white/40">Industry:</span> {ci.industry}</div>
              <div><span className="text-white/40">Size:</span> {ci.employeeCount} employees</div>
              <div><span className="text-white/40">Auditor:</span> {ci.auditorName}</div>
            </div>
            {c.coverMessage && (
              <div className="mt-6 pt-4 border-t border-white/10 text-sm text-white/80 whitespace-pre-line">
                {c.coverMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Risk Summary */}
      <section className="mb-8">
        <h2 className="text-lg font-bold text-charcoal mb-3">Risk Assessment Summary</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4">
          {categories.map((cat) => {
            const pct = getCategoryPercent(cat, scores);
            return (
              <div key={cat} className="border border-light rounded-md p-3 text-center">
                <div className="text-xl font-bold text-charcoal">{pct}%</div>
                <div className="text-[10px] text-midgray">{CATEGORY_LABELS[cat]}</div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {findings.map((f, i) => (
            <div key={i} className="border border-light rounded-md p-3">
              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold text-white mb-1
                ${f.level === 'Critical' ? 'bg-[#922B21]' : f.level === 'High' ? 'bg-primary' : f.level === 'Medium' ? 'bg-orange' : 'bg-green'}`}>
                {f.level}
              </span>
              <h4 className="text-sm font-semibold text-charcoal">{f.title}</h4>
              <p className="text-xs text-midgray mt-0.5">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Proposed Services Table */}
      <section className="mb-8">
        <h2 className="text-lg font-bold text-charcoal mb-3">Proposed Services</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-charcoal text-left">
                <th className="py-2 pr-2 font-semibold text-charcoal">Service</th>
                <th className="py-2 pr-2 font-semibold text-charcoal hidden sm:table-cell">Description</th>
                <th className="py-2 pr-2 font-semibold text-charcoal text-right whitespace-nowrap">Setup</th>
                <th className="py-2 pr-2 font-semibold text-charcoal text-right whitespace-nowrap">Monthly</th>
                <th className="py-2 font-semibold text-charcoal text-right">Priority</th>
              </tr>
            </thead>
            <tbody>
              {categoryOrder.map((cat) => {
                const catSvcs = selected.filter((s) => s.category === cat);
                if (catSvcs.length === 0) return null;
                return (
                  <React.Fragment key={cat}>
                    <tr>
                      <td colSpan={5} className="pt-3 pb-1 font-semibold text-slate text-[11px] uppercase tracking-wide border-b border-light">
                        {cat}
                      </td>
                    </tr>
                    {catSvcs.map((s) => (
                      <tr key={s.id} className="border-b border-light/50">
                        <td className="py-2 pr-2 font-medium text-charcoal">{s.name}</td>
                        <td className="py-2 pr-2 text-midgray hidden sm:table-cell">{s.description}</td>
                        <td className="py-2 pr-2 text-right whitespace-nowrap">{fmt(s.setupPrice)}</td>
                        <td className="py-2 pr-2 text-right whitespace-nowrap">{fmt(s.monthlyPrice)}</td>
                        <td className="py-2 text-right">{s.priority}</td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-charcoal font-semibold text-charcoal">
                <td className="py-2" colSpan={2}>Estimated investment totals</td>
                <td className="py-2 text-right whitespace-nowrap">${setupLow.toLocaleString()}&ndash;${setupHigh.toLocaleString()}</td>
                <td className="py-2 text-right whitespace-nowrap">${monthlyLow.toLocaleString()}&ndash;${monthlyHigh.toLocaleString()}</td>
                <td></td>
              </tr>
              <tr className="font-bold text-charcoal">
                <td className="py-2" colSpan={2}>Estimated Year 1 investment</td>
                <td className="py-2 text-right whitespace-nowrap" colSpan={2}>${yr1Low.toLocaleString()}&ndash;${yr1High.toLocaleString()}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Implementation Timeline */}
      <section className="mb-8">
        <h2 className="text-lg font-bold text-charcoal mb-3">Implementation Timeline</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TimelineBlock title="Immediate (Week 1\u20132)" items={immediate} color="#C0392B" />
          <TimelineBlock title="Phase 2 (30 days)" items={high} color="#D35400" />
          <TimelineBlock title="Phase 3 (60\u201390 days)" items={standard} color="#2E86C1" />
        </div>
      </section>

      {/* Auditor Notes */}
      {notesEntries.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-charcoal mb-3">Auditor Notes</h2>
          <div className="space-y-3">
            {notesEntries.map((a) => {
              const phase = phasesData.find((p: any) => p.questions.some((q: any) => q.id === a.questionId));
              const question = phase?.questions.find((q: any) => q.id === a.questionId);
              return (
                <div key={a.questionId} className="border border-light rounded-md p-3">
                  <p className="text-xs font-medium text-charcoal">{question?.text}</p>
                  <p className="text-xs text-midgray mt-0.5">
                    Answer: {question?.answers[a.answerIndex]?.text}
                  </p>
                  <p className="text-xs text-slate mt-1 bg-slate/5 p-2 rounded">{a.notes}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Disclaimer */}
      <div className="text-[10px] text-midgray/60 border-t border-light pt-4 mt-8">
        All pricing shown represents estimated ranges based on typical market rates. Final pricing will be
        determined following a detailed scoping conversation specific to your organization's environment,
        compliance requirements, and timeline. This proposal is confidential and intended solely for the
        named recipient organization.
      </div>

      {/* Footer */}
      <div className="flex justify-between text-[10px] text-midgray mt-4 pt-2 border-t border-light">
        <span>Shadow AI Risk Assessment &mdash; Proposal | {ci.auditDate}</span>
        <span>{ci.companyName} &mdash; Confidential</span>
      </div>
    </div>
  );
}

function TimelineBlock({ title, items, color }: { title: string; items: Service[]; color: string }) {
  return (
    <div className="border border-light rounded-lg overflow-hidden">
      <div className="px-3 py-2 text-xs font-semibold text-white" style={{ backgroundColor: color }}>
        {title}
      </div>
      <div className="p-3">
        {items.length === 0 ? (
          <p className="text-xs text-midgray italic">No services in this phase</p>
        ) : (
          <ul className="space-y-1">
            {items.map((s) => (
              <li key={s.id} className="text-xs text-charcoal flex gap-1.5">
                <span className="text-midgray shrink-0">&bull;</span>
                {s.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
