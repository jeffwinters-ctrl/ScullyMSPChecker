import { useAssessment } from '../../context/AssessmentContext';

export default function CustomizeStep() {
  const { state, dispatch } = useAssessment();
  const c = state.proposalCustomization;

  const update = (field: string, value: string) => {
    dispatch({ type: 'SET_CUSTOMIZATION', data: { [field]: value } });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h3 className="text-xl font-bold text-charcoal mb-1">Customize Proposal</h3>
      <p className="text-sm text-midgray mb-6">Personalize the proposal before generating the final document.</p>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-midgray mb-1">Proposal Title</label>
          <input
            type="text"
            value={c.title}
            onChange={(e) => update('title', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-light rounded-md focus:outline-none focus:border-blue"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-midgray mb-1">Your Company / MSP Name</label>
          <input
            type="text"
            value={c.mspName}
            onChange={(e) => update('mspName', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-light rounded-md focus:outline-none focus:border-blue"
            placeholder="e.g. Acme Managed Services"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-midgray mb-1">Logo URL (optional)</label>
          <input
            type="text"
            value={c.mspLogoUrl}
            onChange={(e) => update('mspLogoUrl', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-light rounded-md focus:outline-none focus:border-blue"
            placeholder="https://yoursite.com/logo.png"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-midgray mb-1">Executive Summary / Cover Message (optional)</label>
          <textarea
            value={c.coverMessage}
            onChange={(e) => update('coverMessage', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 text-sm border border-light rounded-md focus:outline-none focus:border-blue resize-y"
            placeholder="Add a personalized message or executive summary for the client..."
          />
        </div>
      </div>

      <div className="mt-6 flex gap-3 justify-end">
        <button
          onClick={() => dispatch({ type: 'BACK_TO_SERVICE_BUILDER' })}
          className="px-4 py-2 text-sm border border-light rounded-md hover:bg-light transition-colors"
        >
          &larr; Back to Services
        </button>
        <button
          onClick={() => dispatch({ type: 'SHOW_PROPOSAL' })}
          className="px-6 py-2 text-sm bg-primary text-white rounded-md hover:bg-red-700 transition-colors font-semibold"
        >
          Generate Proposal &rarr;
        </button>
      </div>
    </div>
  );
}
