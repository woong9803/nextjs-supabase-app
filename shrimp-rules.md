# Development Guidelines for Next.js + Supabase Project

## 프로젝트 개요

이 프로젝트는 **Next.js 15 + Supabase 스타터 킷**입니다.

- **목적**: 전체 스택(App Router, 서버 컴포넌트, 클라이언트 컴포넌트, 라우트 핸들러)에서 작동하는 인증 시스템 제공
- **기술 스택**:
  - Framework: Next.js 15, React 19
  - Language: TypeScript (strict mode)
  - Styling: Tailwind CSS
  - UI Components: shadcn/ui
  - State Management: Zustand
  - Forms: React Hook Form + Zod
  - Database: Supabase (PostgreSQL + Auth)

---

## 프로젝트 아키텍처

### 디렉토리 구조

```
├── app/                          # Next.js 13+ App Router
│   ├── layout.tsx               # 루트 레이아웃 (ThemeProvider, 글로벌 스타일)
│   ├── page.tsx                 # 홈 페이지
│   ├── auth/                    # 인증 관련 페이지
│   │   ├── login/               # 로그인 페이지
│   │   ├── signup/              # 회원가입 페이지
│   │   ├── forgot-password/     # 비밀번호 초기화 페이지
│   │   └── confirm/route.ts     # 이메일 확인 콜백 라우트
│   ├── protected/               # 인증 필요한 보호된 페이지
│   └── api/                     # API 라우트 핸들러
│
├── components/                  # React 컴포넌트
│   ├── ui/                      # shadcn/ui 컴포넌트 (Button, Input, Card 등)
│   ├── auth/                    # 인증 관련 컴포넌트 (폼, 버튼)
│   └── [feature]/               # 기능별 컴포넌트
│
├── lib/                         # 유틸리티 및 설정
│   ├── supabase/
│   │   ├── server.ts           # 서버 컴포넌트용 Supabase 클라이언트
│   │   ├── client.ts           # 클라이언트 컴포넌트용 Supabase 클라이언트
│   │   └── proxy.ts            # 프록시 관련 설정
│   ├── utils.ts                # 유틸리티 함수 (clsx 등)
│   └── [feature]/              # 기능별 로직 (서비스, 헬퍼)
│
├── docs/                        # 문서
│   ├── PRD.md                  # 제품 요구사항
│   └── ROADMAP.md              # 개발 로드맵
│
├── CLAUDE.md                    # 프로젝트 가이드 (개발자용)
└── shrimp-rules.md             # AI 에이전트용 표준 (이 문서)
```

### 핵심 레이어 구조

- **Pages/Routes** (`app/`): UI 렌더링, 라우팅 처리
- **Components** (`components/`): UI 컴포넌트 (재사용 가능, 비즈니스 로직 없음)
- **Services/Logic** (`lib/[feature]/`): 비즈니스 로직, 데이터 처리 (레이어드 아키텍처)
- **Utilities** (`lib/utils.ts`, `lib/supabase/`): 공통 유틸리티, 외부 서비스 통합

---

## 코드 표준

### 명명 규칙

- **파일명**: kebab-case (예: `login-form.tsx`, `auth-service.ts`)
- **폴더명**: kebab-case (예: `auth-form/`, `api-routes/`)
- **함수/변수명**: camelCase (예: `getUserById`, `isLoggedIn`)
- **클래스/타입명**: PascalCase (예: `UserDTO`, `AuthService`)
- **상수명**: UPPER_SNAKE_CASE (예: `DEFAULT_TIMEOUT`, `API_BASE_URL`)
- **컴포넌트명**: PascalCase (예: `LoginForm`, `UserCard`)

### 코드 포맷팅

- **들여쓰기**: 2칸 (tabs 금지)
- **세미콜론**: 사용 (Prettier 설정)
- **따옴표**: 더블 쿼트(`"`) 또는 백틱 (JSX에선 자동)
- **줄바꿈**: 최대 100자 권장 (Prettier 설정)

### 주석 규칙

- **언어**: 한국어 (CLAUDE.md 명시)
- **위치**: 코드 위에 작성 (한 줄 이상)
- **용도**: 왜(Why)를 설명 (무엇(What)은 코드로 명확하게)
- **포맷**:

  ```typescript
  // 이것은 한국어 주석입니다
  const value = 42;

  /**
   * 함수 설명 (JSDoc 사용)
   * @param id - 사용자 ID
   * @returns 사용자 정보
   */
  function getUser(id: string) {}
  ```

### TypeScript 규칙

- **any 타입 금지**: 반드시 구체적인 타입 지정
- **unknown 사용**: 타입을 모를 때는 `unknown` 사용 후 타입 좁히기
- **제네릭**: 필요시 사용 (과도한 사용 금지)
- **Interface vs Type**:
  - `interface`: 객체 구조 정의 (확장 가능)
  - `type`: Union, Intersection 등 복잡한 타입
- **예시**:

  ```typescript
  // ❌ 금지
  const user: any = fetchUser();

  // ✅ 허용
  const user: User = fetchUser();
  const data: unknown = JSON.parse(json);
  if (typeof data === "object") {
    /* ... */
  }
  ```

---

## 기능 구현 표준

### Supabase 클라이언트 사용 (⚠️ 가장 중요)

#### 서버 컴포넌트 (Server Component)

```typescript
// ✅ 올바른 사용법
import { createClient } from "@/lib/supabase/server";

export default async function ProtectedPage() {
  // 함수 내에서 매번 새로 생성 (글로벌 변수 금지)
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase.from('users').select('*');

  return <div>{/* ... */}</div>;
}
```

#### 클라이언트 컴포넌트 (Client Component)

```typescript
// ✅ 올바른 사용법
"use client";

import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

export function LoginForm() {
  const supabase = createClient();

  async function handleLogin(email: string) {
    const { error } = await supabase.auth.signInWithPassword({ email });
  }

  return <form>{/* ... */}</form>;
}
```

#### 금지 사항

```typescript
// ❌ 금지: 글로벌 변수에 저장
const supabase = createClient();
export default function Component() {
  supabase.from("users").select("*");
}

// ❌ 금지: 모듈 레벨 생성
const globalClient = await createClient();
```

**이유**: Supabase 서버 클라이언트는 요청 컨텍스트(쿠키 등)에 의존. 글로벌 변수 사용 시 Fluid Compute에서 쿠키 손실 발생 가능.

### 컴포넌트 구조

#### UI 컴포넌트 (`components/ui/`)

- shadcn/ui에서 제공하는 컴포넌트 저장소
- 비즈니스 로직 금지 (순수 UI만)
- Props로 상태/콜백 전달
- **예시**: `Button`, `Input`, `Card`, `Dialog` 등

#### 기능 컴포넌트 (`components/[feature]/`)

- 비즈니스 로직 포함 가능 (하지만 최소화)
- API 호출은 상위 컴포넌트 또는 서비스에서 처리
- Props drilling 피하기 (Context 또는 상태관리 사용)

#### 페이지 컴포넌트 (`app/[route]/page.tsx`)

- 라우트별 메인 컴포넌트
- 서버 컴포넌트가 기본값
- 필요시 클라이언트 컴포넌트로 분리
- 데이터 페칭 + 하위 컴포넌트 렌더링

### API 라우트 핸들러 (`app/api/`)

#### 구조

```typescript
// app/api/users/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // 인증 확인
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 비즈니스 로직 처리
    const body = await request.json();
    const { data, error } = await supabase.from("users").insert([body]).select();

    if (error) throw error;

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
```

#### 규칙

- **일관된 응답 형식**:

  ```typescript
  // ✅ 성공
  { data: T, status: 200 }

  // ✅ 에러
  { error: "메시지", status: 400|401|500 }
  ```

- **에러 핸들링**: try-catch로 모든 에러 처리
- **인증 확인**: 보호된 엔드포인트는 `supabase.auth.getUser()` 호출
- **검증**: Zod를 사용하여 입력 검증

### 폼 처리 (React Hook Form + Zod)

```typescript
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// ✅ Zod 스키마 정의
const loginSchema = z.object({
  email: z.string().email("이메일 형식이 잘못되었습니다"),
  password: z.string().min(6, "6자 이상이어야 합니다"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginFormData) {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
    // ...
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("email")} />
      {errors.email && <span>{errors.email.message}</span>}
      {/* ... */}
    </form>
  );
}
```

### 상태 관리 (Zustand)

#### 저장소 정의

```typescript
// lib/store/auth-store.ts
import { create } from "zustand";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ isLoading: loading }),
}));
```

#### 사용

```typescript
"use client";

import { useAuthStore } from "@/lib/store/auth-store";

export function UserProfile() {
  const { user, setUser } = useAuthStore();

  return <div>{user?.email}</div>;
}
```

#### 규칙

- **단일 책임**: 하나의 스토어는 하나의 도메인 관심사만
- **최소화**: 필수적인 전역 상태만 (API 응답, 사용자 정보 등)
- **Props drilling 대체**: Context 또는 Zustand 중 택일
- **금지**: 매번 변경되는 UI 상태 (hover, focus 등)

---

## 라이브러리 사용 표준

### shadcn/ui

#### 사용 규칙

- 기존 컴포넌트 필요시: `npx shadcn-ui@latest add [component]`
- 스타일 설정: `components.json`에서 관리
- 커스터마이징: `components/ui/[component].tsx`에서 수정
- 예시:
  ```typescript
  import { Button } from "@/components/ui/button";
  import { Input } from "@/components/ui/input";
  import { Card, CardContent } from "@/components/ui/card";
  ```

### Tailwind CSS

- **유틸리티-first**: 클래스 조합으로 스타일링
- **반응형**: `sm:`, `md:`, `lg:` 등 브레이크포인트 사용 필수
- **다크모드**: `dark:` 클래스 사용 (next-themes로 자동 관리)
- **클래스 최대 3개-4개 정도**: 많으면 `cn()` 유틸 사용

  ```typescript
  import { cn } from "@/lib/utils";

  <div className={cn("p-4", "bg-white", disabled && "opacity-50")} />
  ```

### React Hook Form

- **검증**: Zod와 함께 사용
- **에러 표시**: `formState.errors` 활용
- **성능**: 불필요한 리렌더링 자동 최소화
- **구조**:
  ```typescript
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onChange", // 실시간 검증 또는 onBlur
  });
  ```

### Zod

- **입력 검증**: API 라우트와 폼 모두에서 사용
- **타입 추론**: `z.infer<typeof schema>` 사용
- **에러 메시지**: 한국어로 작성
  ```typescript
  const schema = z.object({
    email: z.string().email("유효한 이메일을 입력하세요"),
  });
  ```

---

## 워크플로우 표준

### 인증 흐름

1. **회원가입**: `app/auth/signup/page.tsx`
   - SignUpForm 컴포넌트 → POST `/api/auth/signup`
   - Supabase 회원가입 + 이메일 확인 링크 전송

2. **이메일 확인**: `app/auth/confirm/route.ts`
   - 이메일의 확인 링크 클릭 → 콜백 라우트
   - 세션 설정 후 대시보드로 리다이렉트

3. **로그인**: `app/auth/login/page.tsx`
   - LoginForm 컴포넌트 → POST `/api/auth/login`
   - Supabase 로그인 + 세션 쿠키 설정

4. **로그아웃**: `components/auth/logout-button.tsx`
   - LogoutButton → POST `/api/auth/logout`
   - 세션 쿠키 제거

5. **보호된 페이지**: `app/protected/*`
   - 서버 컴포넌트에서 `supabase.auth.getUser()` 확인
   - 미인증 사용자 시 로그인 페이지로 리다이렉트

### 데이터 흐름

```
User Input (Page/Form)
  ↓
Client Component (React Hook Form)
  ↓
API Route (Validation + Business Logic)
  ↓
Supabase Client
  ↓
Database (PostgreSQL)
  ↓
Response (JSON)
  ↓
Client State (Zustand) + UI Update
```

---

## 핵심 파일 상호작용 표준

### Supabase 클라이언트 파일 사용 패턴

| 상황                            | 파일                     | 사용법                                                     |
| ------------------------------- | ------------------------ | ---------------------------------------------------------- |
| 서버 컴포넌트에서 DB 접근       | `lib/supabase/server.ts` | `const supabase = await createClient()`                    |
| 클라이언트 컴포넌트에서 DB 접근 | `lib/supabase/client.ts` | `const supabase = createClient()`                          |
| API 라우트에서 DB 접근          | `lib/supabase/server.ts` | `const supabase = await createClient()`                    |
| 사용자 인증 확인 (서버)         | `lib/supabase/server.ts` | `const { data: { user } } = await supabase.auth.getUser()` |

### 환경 변수 패턴

| 변수명                                 | 위치         | 노출 범위       | 용도                   |
| -------------------------------------- | ------------ | --------------- | ---------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | `.env.local` | 브라우저 + 서버 | Supabase 프로젝트 URL  |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `.env.local` | 브라우저 + 서버 | Supabase 공개 키       |
| (서버 전용 비밀키)                     | `.env.local` | 서버만          | 민감한 데이터 (필요시) |

**규칙**: `NEXT_PUBLIC_` 접두사가 있으면 브라우저에 노출 → 민감한 정보 금지

---

## AI 의사결정 표준

### 서버 vs 클라이언트 컴포넌트 선택

| 조건              | 선택                   | 이유                           |
| ----------------- | ---------------------- | ------------------------------ |
| DB 직접 접근 필요 | Server                 | 보안 + 성능                    |
| 인증 확인 필요    | Server                 | 서버에서만 안전                |
| 사용자 입력 처리  | Client                 | 상호작용 필요                  |
| 실시간 업데이트   | Client                 | 즉각적인 반응                  |
| 초기 데이터 로드  | Server                 | SEO + 성능                     |
| 폼 검증           | Client (UI)            | 사용자 경험                    |
| API 통신          | Either (권장: 중간 층) | 비즈니스 로직은 API 라우트에서 |

### 상태 관리 선택

| 상황                      | 선택               | 예시           |
| ------------------------- | ------------------ | -------------- |
| 전역 상태 (로그인 사용자) | Zustand            | 인증 정보      |
| 로컬 폼 상태              | React Hook Form    | 입력 필드      |
| 임시 UI 상태              | useState           | 모달 열기/닫기 |
| 캐시된 서버 데이터        | React Query (권장) | API 응답       |

### 에러 핸들링 우선순위

1. **입력 검증**: Zod 스키마 (클라이언트 + 서버)
2. **비즈니스 로직**: 명확한 에러 메시지
3. **데이터베이스**: Supabase 에러 해석
4. **네트워크**: 재시도 로직 또는 사용자 알림
5. **예상 밖**: 500 에러 + 로깅

---

## 금지 사항 (Prohibitions)

### TypeScript

- ❌ `any` 타입 사용
- ❌ `@ts-ignore` 주석
- ❌ 타입 선언 생략 (함수 반환값 등)

### React/Next.js

- ❌ 클래스 컴포넌트 (함수형 사용)
- ❌ `window`/`document` 접근 (서버 컴포넌트)
- ❌ Props drilling 남용 (Context/Zustand 사용)
- ❌ 무한 루프 발생 가능한 useEffect

### Supabase

- ❌ 클라이언트에서 비공개 키 사용
- ❌ 비밀 정보를 `NEXT_PUBLIC_` 변수에 저장
- ❌ Supabase 클라이언트를 글로벌 변수에 저장
- ❌ 클라이언트 컴포넌트에서 server.ts import

### 파일 및 구조

- ❌ 소문자 파일명 (컴포넌트는 PascalCase)
- ❌ 깊은 중첩 구조 (2-3 레벨까지만)
- ❌ 동의 용도의 폴더 생성 (관례 따르기)

### 보안

- ❌ SQL 쿼리 직접 조합 (Supabase 쿼리 빌더 사용)
- ❌ 사용자 입력 검증 스킵
- ❌ 미인증 API 엔드포인트 노출

---

## 실행 체크리스트 (For AI Agent)

새 기능 구현 시:

- [ ] 서버/클라이언트 컴포넌트 분리 결정
- [ ] Supabase 클라이언트 올바르게 생성 (글로벌 금지)
- [ ] API 라우트 에러 핸들링 추가
- [ ] Zod 스키마로 입력 검증
- [ ] TypeScript strict 타입 지정
- [ ] 환경 변수 필요시 `.env.local` 추가
- [ ] 반응형 디자인 확인 (Tailwind 반응형)
- [ ] 접근성 고려 (semantic HTML, ARIA)
- [ ] 한국어 주석 추가
- [ ] ESLint 검사 (`npm run lint`)

---

**최종 수정**: 2026-04-06
