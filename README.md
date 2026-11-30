# blog.dhroot.net

> 기록하고, 만들고, 개선합니다

클린 에디토리얼 라이트 UI 기반 개인 기술 블로그 (`https://blog.dhroot.net`).

## 기술 스택

- **Framework**: Astro (`output: 'static'`) + React Islands (6종)
- **Language & Styling**: TypeScript (strict), Tailwind CSS v4 (`@theme` Editorial Tokens)
- **Content**: Astro Content Collections (Zod 스키마 검증), MDX, Shiki, `astro:assets` WebP 최적화
- **Discovery & SEO**: 빌드 타임 `search-index.json` (`⌘K`), `rss.xml`, `sitemap-index.xml`, `robots.txt`

## 주요 명령어

```bash
# 로컬 개발 서버 실행
npm run dev

# 타입·스키마 검증 및 정적 프로덕션 빌드
npm run build

# 프로덕션 빌드 로컬 미리보기
npm run preview
```

## 콘텐츠 작성 규격

`content/posts/YYYY-MM-DD-<slug>/index.mdx` 경로에 글을 작성합니다.

```yaml
---
title: "아티클 제목"
slug: "article-slug"
summary: "2줄 이내 요약 문구"
date: "2026-11-30"
updatedAt: "2026-11-30" # 선택
category: "프론트엔드"   # 프론트엔드 | 백엔드 | 인프라 | AI
tags: ["DesignSystem", "Astro"]
featured: false
draft: false
cover: "./cover.png"   # 선택 (있는 글만 데스크톱 썸네일/커버 노출)
---
```
