import { CategoryScore, RiskCategory, RiskLevel, QuestionAnswer } from '../types';

export const CATEGORY_MAX: Record<RiskCategory, number> = {
  gov: 80,
  vis: 80,
  data: 80,
  comp: 80,
  ir: 80,
};

export const CATEGORY_LABELS: Record<RiskCategory, string> = {
  gov: 'Governance',
  vis: 'Visibility',
  data: 'Data Security',
  comp: 'Compliance',
  ir: 'IR & Training',
};

export function calculateCategoryScores(answers: Record<string, QuestionAnswer>): CategoryScore {
  const scores: CategoryScore = { gov: 0, vis: 0, data: 0, comp: 0, ir: 0 };
  Object.values(answers).forEach((a) => {
    scores[a.category] += a.score;
  });
  return scores;
}

export function calculateTotalScore(scores: CategoryScore): number {
  return Object.values(scores).reduce((sum, v) => sum + v, 0);
}

export function getRiskLevel(total: number): RiskLevel {
  if (total <= 40) return 'Low';
  if (total <= 90) return 'Medium';
  if (total <= 140) return 'High';
  return 'Critical';
}

export function getCategoryPercent(category: RiskCategory, scores: CategoryScore): number {
  return Math.min(100, Math.round((scores[category] / CATEGORY_MAX[category]) * 100));
}

export function getRiskLevelColor(level: RiskLevel): string {
  switch (level) {
    case 'Low': return '#1E8449';
    case 'Medium': return '#D35400';
    case 'High': return '#C0392B';
    case 'Critical': return '#922B21';
  }
}

export function getCompletionPercent(answers: Record<string, QuestionAnswer>, totalQuestions: number): number {
  return Math.round((Object.keys(answers).length / totalQuestions) * 100);
}
