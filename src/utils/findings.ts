import { CategoryScore, Finding, RiskCategory } from '../types';
import { getCategoryPercent, CATEGORY_LABELS } from './scoring';

interface FindingRule {
  category: RiskCategory;
  minPercent: number;
  level: Finding['level'];
  title: string;
  description: string;
}

const RULES: FindingRule[] = [
  { category: 'gov', minPercent: 60, level: 'Critical', title: 'No effective AI governance', description: 'The organization lacks meaningful AI governance. No policies, no ownership, no review cadence. This is the single biggest accelerator of shadow AI risk.' },
  { category: 'gov', minPercent: 30, level: 'High', title: 'Incomplete AI governance framework', description: 'Some governance elements exist but significant gaps remain. Policies may be informal, unenforced, or missing key components.' },
  { category: 'vis', minPercent: 60, level: 'Critical', title: 'No visibility into AI tool usage', description: 'The organization has virtually no ability to detect or inventory AI tools in use. Shadow AI is operating unchecked across the environment.' },
  { category: 'vis', minPercent: 30, level: 'High', title: 'Significant AI visibility blind spots', description: 'IT has limited visibility into AI tool adoption. Discovery capabilities are insufficient to track the true scope of shadow AI.' },
  { category: 'data', minPercent: 60, level: 'Critical', title: 'Sensitive data actively leaking to AI tools', description: 'Technical controls are absent or inadequate. Sensitive data is likely flowing to uncontrolled AI systems without detection or prevention.' },
  { category: 'data', minPercent: 30, level: 'High', title: 'Data security controls insufficient for AI risk', description: 'Some controls exist but are not configured for AI-specific data flows. Significant gaps in DLP coverage for AI tool submissions.' },
  { category: 'comp', minPercent: 60, level: 'Critical', title: 'Significant regulatory exposure', description: 'AI tool usage is creating regulatory compliance failures. Audit trails, DPAs, and regulatory assessments are missing or inadequate.' },
  { category: 'comp', minPercent: 30, level: 'High', title: 'Compliance gaps require immediate attention', description: 'Regulatory frameworks apply but AI usage has not been assessed against compliance requirements. Gaps in DPAs and audit capabilities.' },
  { category: 'ir', minPercent: 60, level: 'Critical', title: 'No incident response capability for AI breaches', description: 'The organization cannot detect, respond to, or recover from an AI-related data exposure. No playbooks, no training, no insurance coverage verified.' },
  { category: 'ir', minPercent: 30, level: 'High', title: 'Incident response gaps for AI scenarios', description: 'General incident response exists but AI-specific scenarios are not covered. Response capability for shadow AI events is untested.' },
];

export function generateFindings(scores: CategoryScore): Finding[] {
  const findings: Finding[] = [];
  const triggeredCategories = new Set<RiskCategory>();

  for (const rule of RULES) {
    const pct = getCategoryPercent(rule.category, scores);
    if (pct >= rule.minPercent && !triggeredCategories.has(rule.category)) {
      findings.push({
        level: rule.level,
        title: rule.title,
        description: rule.description,
        category: rule.category,
      });
      triggeredCategories.add(rule.category);
    }
  }

  if (findings.length === 0) {
    findings.push({
      level: 'Low',
      title: 'Strong baseline — maintain and monitor',
      description: 'The organization demonstrates solid AI governance fundamentals. Continue monitoring, updating policies, and conducting periodic assessments to maintain this position.',
      category: 'gov',
    });
  }

  findings.push({
    level: 'Medium',
    title: 'Proactive monitoring required',
    description: 'Shadow AI is a rapidly evolving risk. Even well-governed organizations should maintain continuous discovery, regular policy updates, and ongoing training to stay ahead of emerging threats.',
    category: 'gov',
  });

  return findings;
}

export function getRecommendedServices(scores: CategoryScore, services: { id: number; triggers: Partial<Record<RiskCategory, number>> }[]): number[] {
  const recommended: number[] = [];
  for (const svc of services) {
    for (const [cat, threshold] of Object.entries(svc.triggers)) {
      const pct = getCategoryPercent(cat as RiskCategory, scores);
      if (pct >= (threshold as number)) {
        recommended.push(svc.id);
        break;
      }
    }
  }
  return recommended;
}
