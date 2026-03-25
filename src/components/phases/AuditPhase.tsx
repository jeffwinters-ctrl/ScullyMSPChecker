import { useState } from 'react';
import { useAssessment } from '../../context/AssessmentContext';
import { RiskCategory } from '../../types';
import phasesData from '../../../public/data/questions.json';

export default function AuditPhase({ phaseId }: { phaseId: number }) {
  const { state, dispatch } = useAssessment();
  const phase = phasesData.find((p: any) => p.id === phaseId);
  if (!phase) return null;

  const answeredCount = phase.questions.filter((q: any) => state.answers[q.id]).length;
  const allAnswered = answeredCount === phase.questions.length;

  return (
    <div>
      <div className="mb-6">
        <span
          className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold text-white mb-2"
          style={{ backgroundColor: phase.tagColor }}
        >
          {phase.tag}
        </span>
        <h2 className="text-2xl font-bold text-charcoal">{phase.title}</h2>
        <p className="text-midgray mt-1 text-sm">{phase.description}</p>
      </div>

      <div className="bg-slate/5 border border-slate/10 rounded-lg p-4 mb-6">
        <h3 className="text-sm font-semibold text-slate mb-2">Auditor Steps</h3>
        <ul className="space-y-1.5">
          {phase.auditorSteps.map((step: string, i: number) => (
            <li key={i} className="flex gap-2 text-sm text-midgray">
              <span className="text-blue shrink-0 mt-0.5">&#9679;</span>
              {step}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        {phase.questions.map((q: any) => (
          <QuestionCard key={q.id} question={q} />
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-light pt-4">
        <span className="text-sm text-midgray">{answeredCount} of {phase.questions.length} answered</span>
        <div className="flex gap-2">
          {phaseId > 1 && (
            <button
              onClick={() => dispatch({ type: 'SET_PHASE', phase: phaseId - 1 })}
              className="px-4 py-2 text-sm border border-light rounded-md hover:bg-light transition-colors"
            >
              &larr; Previous
            </button>
          )}
          {phaseId < 6 ? (
            <button
              onClick={() => dispatch({ type: 'SET_PHASE', phase: phaseId + 1 })}
              className="px-4 py-2 text-sm bg-primary text-white rounded-md hover:bg-red-700 transition-colors"
            >
              Next Phase &rarr;
            </button>
          ) : (
            <button
              onClick={() => dispatch({ type: 'SHOW_RESULTS' })}
              className="px-4 py-2 text-sm bg-primary text-white rounded-md hover:bg-red-700 transition-colors"
            >
              View Results &rarr;
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function QuestionCard({ question: q }: { question: any }) {
  const { state, dispatch } = useAssessment();
  const current = state.answers[q.id];
  const [notes, setNotes] = useState(current?.notes || '');

  const selectAnswer = (idx: number) => {
    dispatch({
      type: 'SET_ANSWER',
      answer: {
        questionId: q.id,
        answerIndex: idx,
        score: q.answers[idx].score,
        category: q.category as RiskCategory,
        notes,
      },
    });
  };

  const updateNotes = (value: string) => {
    setNotes(value);
    if (current) {
      dispatch({
        type: 'SET_ANSWER',
        answer: { ...current, notes: value },
      });
    }
  };

  return (
    <div className="bg-white border border-light rounded-lg p-4">
      <div className="flex gap-3 mb-3">
        <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0
          ${current ? 'bg-blue text-white' : 'border-2 border-light text-midgray'}`}>
          {q.questionNumber}
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-charcoal">{q.text}</p>
          <p className="text-xs text-midgray italic mt-0.5">Why this matters: {q.why}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
        {q.answers.map((a: any, idx: number) => {
          const selected = current?.answerIndex === idx;
          return (
            <button
              key={idx}
              onClick={() => selectAnswer(idx)}
              className={`text-left p-3 rounded-md border text-sm transition-all
                ${selected
                  ? 'border-primary bg-primary/5'
                  : 'border-light hover:border-blue/30 hover:bg-blue/5'}`}
            >
              <div className="flex items-start gap-2">
                <span className={`mt-0.5 w-3.5 h-3.5 rounded-full border-2 shrink-0 flex items-center justify-center
                  ${selected ? 'border-primary' : 'border-midgray/40'}`}>
                  {selected && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                </span>
                <div>
                  <div className="font-medium text-charcoal">{a.text}</div>
                  <div className="text-xs text-midgray mt-0.5">{a.hint}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <textarea
        value={notes}
        onChange={(e) => updateNotes(e.target.value)}
        placeholder="Auditor notes (optional)..."
        rows={2}
        className="w-full px-3 py-2 text-xs border border-light rounded-md focus:outline-none focus:border-blue resize-y"
      />
    </div>
  );
}
