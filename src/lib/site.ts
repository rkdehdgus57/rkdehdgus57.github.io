export const SITE = {
  name: 'blog.dhroot.net',
  url: 'https://blog.dhroot.net',
  title: 'blog.dhroot.net — 프로덕트를 만들며 부딪힌 문제와 해결 과정을 기록합니다',
  description:
    '프론트엔드 · 백엔드 · 인프라 · AI — 실무에서 직접 검증한 아키텍처, 성능 개선, 트러블슈팅 노트',
  eyebrow: 'BLOG.DHROOT.NET · TECH BLOG',
  eyebrowMobile: 'BLOG.DHROOT.NET',
  motto: '기록하고, 만들고, 개선합니다',
  introMotto: '문제를 정의하고, 구조로 풀어내는 개발자의 기록',
  copyrightYear: 2026,
  desktopPageSize: 10,
  mobilePageSize: 6,
} as const;

export const NAV_ITEMS = [
  { label: '전체', href: '/', key: 'all' },
  { label: '프론트엔드', href: '/category/frontend/', key: '프론트엔드' },
  { label: '백엔드', href: '/category/backend/', key: '백엔드' },
  { label: '인프라', href: '/category/infra/', key: '인프라' },
  { label: 'AI', href: '/category/ai/', key: 'AI' },
  { label: '소개', href: '/about/', key: 'about' },
] as const;
