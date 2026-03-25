import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { AssessmentState, ClientInfo, QuestionAnswer, ProposalCustomization } from '../types';

const STORAGE_KEY = 'shadow-ai-assessment-state';

const defaultClientInfo: ClientInfo = {
  companyName: '',
  contactName: '',
  contactTitle: '',
  auditDate: new Date().toISOString().split('T')[0],
  industry: '',
  employeeCount: '',
  auditorName: '',
  existingClient: '',
  itNotes: '',
};

const defaultCustomization: ProposalCustomization = {
  title: 'Shadow AI Security Engagement Proposal',
  coverMessage: '',
  mspName: '',
  mspLogoUrl: '',
};

const initialState: AssessmentState = {
  currentPhase: 0,
  clientInfo: defaultClientInfo,
  answers: {},
  selectedServices: [],
  proposalCustomization: defaultCustomization,
  showResults: false,
  showProposal: false,
  showCustomize: false,
};

type Action =
  | { type: 'SET_PHASE'; phase: number }
  | { type: 'SET_CLIENT_INFO'; info: Partial<ClientInfo> }
  | { type: 'SET_ANSWER'; answer: QuestionAnswer }
  | { type: 'TOGGLE_SERVICE'; serviceId: number }
  | { type: 'SET_SELECTED_SERVICES'; ids: number[] }
  | { type: 'CLEAR_SERVICES' }
  | { type: 'SET_CUSTOMIZATION'; data: Partial<ProposalCustomization> }
  | { type: 'SHOW_RESULTS' }
  | { type: 'SHOW_PROPOSAL' }
  | { type: 'SHOW_CUSTOMIZE' }
  | { type: 'BACK_TO_RESULTS' }
  | { type: 'BACK_TO_SERVICE_BUILDER' }
  | { type: 'NEW_ASSESSMENT' }
  | { type: 'LOAD_STATE'; state: AssessmentState };

function reducer(state: AssessmentState, action: Action): AssessmentState {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, currentPhase: action.phase, showResults: false, showProposal: false, showCustomize: false };
    case 'SET_CLIENT_INFO':
      return { ...state, clientInfo: { ...state.clientInfo, ...action.info } };
    case 'SET_ANSWER':
      return { ...state, answers: { ...state.answers, [action.answer.questionId]: action.answer } };
    case 'TOGGLE_SERVICE': {
      const exists = state.selectedServices.includes(action.serviceId);
      return {
        ...state,
        selectedServices: exists
          ? state.selectedServices.filter((id) => id !== action.serviceId)
          : [...state.selectedServices, action.serviceId],
      };
    }
    case 'SET_SELECTED_SERVICES':
      return { ...state, selectedServices: action.ids };
    case 'CLEAR_SERVICES':
      return { ...state, selectedServices: [] };
    case 'SET_CUSTOMIZATION':
      return { ...state, proposalCustomization: { ...state.proposalCustomization, ...action.data } };
    case 'SHOW_RESULTS':
      return { ...state, showResults: true, showProposal: false, showCustomize: false };
    case 'SHOW_PROPOSAL':
      return { ...state, showProposal: true, showCustomize: false };
    case 'SHOW_CUSTOMIZE':
      return { ...state, showCustomize: true, showProposal: false };
    case 'BACK_TO_RESULTS':
      return { ...state, showResults: true, showProposal: false, showCustomize: false };
    case 'BACK_TO_SERVICE_BUILDER':
      return { ...state, showResults: true, showProposal: false, showCustomize: false };
    case 'NEW_ASSESSMENT':
      return { ...initialState, clientInfo: { ...defaultClientInfo, auditDate: new Date().toISOString().split('T')[0] } };
    case 'LOAD_STATE':
      return action.state;
    default:
      return state;
  }
}

interface ContextValue {
  state: AssessmentState;
  dispatch: React.Dispatch<Action>;
  savedIndicator: boolean;
}

const AssessmentContext = createContext<ContextValue | null>(null);

export function AssessmentProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState, () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as AssessmentState;
    } catch {}
    return initialState;
  });

  const [savedIndicator, setSavedIndicator] = React.useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setSavedIndicator(true);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => setSavedIndicator(false), 1500);
    } catch {}
  }, [state]);

  return (
    <AssessmentContext.Provider value={{ state, dispatch, savedIndicator }}>
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment() {
  const ctx = useContext(AssessmentContext);
  if (!ctx) throw new Error('useAssessment must be used within AssessmentProvider');
  return ctx;
}
