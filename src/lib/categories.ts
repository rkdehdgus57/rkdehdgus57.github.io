import type { DomainCategory } from '@/content.config';

export interface DomainInfo {
  label: DomainCategory;
  slug: string;
  href: string;
  description: string;
  eyebrow: string;
  accentTint: string;
}

export const DOMAINS: DomainInfo[] = [
  {
    label: '프론트엔드',
    slug: 'frontend',
    href: '/category/frontend/',
    description: '디자인 시스템, 렌더링 성능, 브라우저 아키텍처와 UI 엔지니어링 기록',
    eyebrow: 'DOMAIN · FRONTEND',
    accentTint: '#E8F1FF',
  },
  {
    label: '백엔드',
    slug: 'backend',
    href: '/category/backend/',
    description: '대용량 트래픽 처리, 데이터베이스 튜닝, 캐싱 전략과 분산 시스템 노트',
    eyebrow: 'DOMAIN · BACKEND',
    accentTint: '#EDF6FF',
  },
  {
    label: '인프라',
    slug: 'infra',
    href: '/category/infra/',
    description: 'CI/CD 파이프라인, 빌드 캐시 최적화, 클라우드 운영과 자동화 경험',
    eyebrow: 'DOMAIN · INFRASTRUCTURE',
    accentTint: '#EEF2FF',
  },
  {
    label: 'AI',
    slug: 'ai',
    href: '/category/ai/',
    description: 'LLM 워크플로우, RAG 검색 품질 개선, 에이전트 자동화와 평가 기록',
    eyebrow: 'DOMAIN · AI ENGINEERING',
    accentTint: '#EFF6FF',
  },
];

export const DOMAIN_BY_LABEL: Record<DomainCategory, DomainInfo> = Object.fromEntries(
  DOMAINS.map((d) => [d.label, d]),
) as Record<DomainCategory, DomainInfo>;

export const DOMAIN_BY_SLUG: Record<string, DomainInfo> = Object.fromEntries(
  DOMAINS.map((d) => [d.slug, d]),
);

export function getCategoryHref(category: DomainCategory): string {
  return DOMAIN_BY_LABEL[category].href;
}

export function getTagHref(tag: string): string {
  return `/tags/${encodeURIComponent(tag.toLowerCase())}/`;
}
