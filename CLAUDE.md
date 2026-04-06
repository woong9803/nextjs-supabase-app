# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 개요

이 프로젝트는 Next.js 15 + Supabase 스타터 킷입니다. 전체 스택(App Router, 서버 컴포넌트, 클라이언트 컴포넌트, 라우트 핸들러)에서 작동하는 인증 시스템을 제공합니다.

## 주요 명령어

```bash
# 개발 서버 실행 (localhost:3000)
npm run dev

# 프로덕션 빌드
npm run build

# 프로덕션 서버 실행
npm start

# ESLint 검사
npm run lint
```

## 프로젝트 구조

### 디렉토리 구성

- **`app/`** - Next.js 13+ App Router
  - `app/layout.tsx` - 루트 레이아웃 (ThemeProvider, 글로벌 스타일)
  - `app/page.tsx` - 홈 페이지
  - `app/auth/` - 인증 관련 페이지 (로그인, 회원가입, 비밀번호 초기화)
  - `app/protected/` - 인증 필요한 보호된 페이지

- **`components/`** - React 컴포넌트
  - `components/ui/` - shadcn/ui 컴포넌트 (Button, Input, Label, Card 등)
  - 인증 폼 컴포넌트 (LoginForm, SignUpForm, ForgotPasswordForm)
  - 기타 유틸리티 컴포넌트 (LogoutButton, ThemeSwitcher, EnvVarWarning)

- **`lib/`** - 유틸리티 및 설정
  - `lib/supabase/server.ts` - 서버 컴포넌트용 Supabase 클라이언트
  - `lib/supabase/client.ts` - 클라이언트 컴포넌트용 Supabase 클라이언트
  - `lib/supabase/proxy.ts` - 프록시 관련 설정
  - `lib/utils.ts` - 유틸리티 함수 (클래스 이름 병합 등)

## 아키텍처 핵심

### Supabase 인증 패턴

**서버 컴포넌트에서 사용자 정보 접근:**

```typescript
// lib/supabase/server.ts의 createClient() 활용
import { createClient } from "@/lib/supabase/server";

export default async function ProtectedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // ...
}
```

**클라이언트 컴포넌트에서 인증 처리:**

```typescript
// lib/supabase/client.ts의 createClient() 활용
"use client";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const supabase = createClient();
  // 로그인 로직 구현
}
```

**중요:** Supabase 서버 클라이언트는 가능한 한 함수 내에서 새로 생성하세요. 글로벌 변수에 저장하지 않기 (Fluid compute 사용 시 특히 중요).

### 인증 흐름

1. **회원가입/로그인** - `app/auth/` 페이지
2. **이메일 확인** - `app/auth/confirm/route.ts` (콜백 라우트)
3. **보호된 페이지** - `app/protected/` (인증된 사용자만 접근)
4. **라우트 미들웨어** - Supabase의 세션을 통해 자동 관리

### UI 시스템

- **shadcn/ui** - 접근 가능하고 커스터마이징 가능한 UI 컴포넌트
- **Tailwind CSS** - 유틸리티-first CSS 프레임워크
- **next-themes** - 다크모드 지원 (ThemeProvider로 설정)

## 개발 시 주의사항

### 환경 변수

프로젝트가 정상 작동하려면 `.env.local` 파일이 필요합니다:

```env
NEXT_PUBLIC_SUPABASE_URL=[Supabase 프로젝트 URL]
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=[publishable 또는 anon 키]
```

> 참고: `NEXT_PUBLIC_` 접두사가 있으므로 이 값들은 브라우저에서 노출됩니다. 민감한 정보는 담지 않기.

### TypeScript

- `strict: true`로 설정되어 있음 - 타입 안정성 필수
- `@/*` 경로 별칭 사용 가능 (root directory 기준)
- ESLint: `next/core-web-vitals`, `next/typescript` 확장 활용

### shadcn/ui 컴포넌트 추가

기존 컴포넌트가 필요한 경우:

```bash
npx shadcn-ui@latest add [component-name]
```

`components.json` 파일에서 스타일 설정 관리 가능.

## Supabase 로컬 개발

Supabase를 로컬에서 실행하려면:

```bash
# Supabase CLI 설치 및 설정
# https://supabase.com/docs/guides/getting-started/local-development
```

## 배포

- **Vercel** - 자동 환경 변수 할당 지원 (Supabase Vercel Integration)
- 환경 변수는 Vercel 대시보드에서 설정 필요

## 추가 리소스

- [Next.js 문서](https://nextjs.org)
- [Supabase 문서](https://supabase.com/docs)
- [shadcn/ui 컴포넌트](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com)
