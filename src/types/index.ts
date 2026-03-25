export interface Answer {
  text: string;
  hint: string;
  score: number;
}

export interface Question {
  id: string;
  phaseId: number;
  questionNumber: number;
  text: string;
  why: string;
  category: RiskCategory;
  answers: Answer[];
}

export interface AuditorStep {
  text: string;
}

export interface Phase {
  id: number;
  title: string;
  tag: string;
  tagColor: string;
  description: string;
  auditorSteps: AuditorStep[];
  questions: Question[];
}

export type RiskCategory = 'gov' | 'vis' | 'data' | 'comp' | 'ir';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface CategoryScore {
  gov: number;
  vis: number;
  data: number;
  comp: number;
  ir: number;
}

export interface PriceRange {
  low: number;
  high: number;
}

export interface Service {
  id: number;
  category: string;
  name: string;
  description: string;
  setupPrice: PriceRange | null;
  monthlyPrice: PriceRange | null;
  deliveryModel: string;
  priority: 'Immediate' | 'High' | 'Standard';
  triggers: Partial<Record<RiskCategory, number>>;
}

export interface ClientInfo {
  companyName: string;
  contactName: string;
  contactTitle: string;
  auditDate: string;
  industry: string;
  employeeCount: string;
  auditorName: string;
  existingClient: string;
  itNotes: string;
}

export interface QuestionAnswer {
  questionId: string;
  answerIndex: number;
  score: number;
  category: RiskCategory;
  notes: string;
}

export interface Finding {
  level: 'Critical' | 'High' | 'Medium' | 'Low';
  title: string;
  description: string;
  category: RiskCategory;
}

export interface ProposalCustomization {
  title: string;
  coverMessage: string;
  mspName: string;
  mspLogoUrl: string;
}

export interface AssessmentState {
  currentPhase: number;
  clientInfo: ClientInfo;
  answers: Record<string, QuestionAnswer>;
  selectedServices: number[];
  proposalCustomization: ProposalCustomization;
  showResults: boolean;
  showProposal: boolean;
  showCustomize: boolean;
}
