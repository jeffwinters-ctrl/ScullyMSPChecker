import { useAssessment } from '../../context/AssessmentContext';

const INDUSTRIES = [
  'Healthcare', 'Legal', 'Financial Services', 'Manufacturing', 'Technology/SaaS',
  'Professional Services', 'Construction', 'Retail/Distribution', 'Education',
  'Government/Public Sector', 'Other',
];

const EMPLOYEE_COUNTS = ['1–10', '11–50', '51–200', '201–500', '500+'];
const CLIENT_STATUS = ['Yes — active', 'Yes — lapsed', 'No — prospect'];

export default function ClientIntake() {
  const { state, dispatch } = useAssessment();
  const c = state.clientInfo;

  const update = (field: string, value: string) => {
    dispatch({ type: 'SET_CLIENT_INFO', info: { [field]: value } });
  };

  const canBegin = c.companyName && c.contactName && c.industry && c.employeeCount;

  return (
    <div>
      <div className="mb-6">
        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate text-white mb-2">
          PHASE 0
        </span>
        <h2 className="text-2xl font-bold text-charcoal">Client Intake</h2>
        <p className="text-midgray mt-1 text-sm">Collect basic information about the organization before beginning the assessment.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Company Name *" value={c.companyName} onChange={(v) => update('companyName', v)} />
        <Field label="Primary Contact Name *" value={c.contactName} onChange={(v) => update('contactName', v)} />
        <Field label="Contact Title" value={c.contactTitle} onChange={(v) => update('contactTitle', v)} />
        <div>
          <label className="block text-xs font-medium text-midgray mb-1">Audit Date</label>
          <input
            type="date"
            value={c.auditDate}
            onChange={(e) => update('auditDate', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-light rounded-md focus:outline-none focus:border-blue"
          />
        </div>
        <Select label="Industry *" value={c.industry} options={INDUSTRIES} onChange={(v) => update('industry', v)} />
        <Select label="Number of Employees *" value={c.employeeCount} options={EMPLOYEE_COUNTS} onChange={(v) => update('employeeCount', v)} />
        <Field label="Auditor Name" value={c.auditorName} onChange={(v) => update('auditorName', v)} />
        <Select label="Existing Client?" value={c.existingClient} options={CLIENT_STATUS} onChange={(v) => update('existingClient', v)} />
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-midgray mb-1">IT Environment Notes</label>
          <textarea
            value={c.itNotes}
            onChange={(e) => update('itNotes', e.target.value)}
            rows={3}
            className="w-full px-3 py-2 text-sm border border-light rounded-md focus:outline-none focus:border-blue resize-y"
            placeholder="Describe the current IT environment, infrastructure, key systems..."
          />
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          disabled={!canBegin}
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 1 })}
          className="px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-md hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Begin Audit &rarr;
        </button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-xs font-medium text-midgray mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-sm border border-light rounded-md focus:outline-none focus:border-blue"
      />
    </div>
  );
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-xs font-medium text-midgray mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-sm border border-light rounded-md focus:outline-none focus:border-blue bg-white"
      >
        <option value="">Select...</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
