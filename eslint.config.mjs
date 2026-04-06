import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import eslintConfigPrettier from "eslint-config-prettier";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  // ESLint가 검사할 파일과 무시할 파일 정의
  {
    ignores: [
      ".next/**",
      "out/**",
      "dist/**",
      "build/**",
      "node_modules/**",
      "*.lock",
      "next-env.d.ts",
    ],
  },

  // Next.js 기본 규칙 적용
  ...compat.extends("next/core-web-vitals", "next/typescript"),

  // TypeScript 및 코드 품질 규칙 강화
  {
    rules: {
      // any 타입 금지 (프로젝트 요구사항)
      "@typescript-eslint/no-explicit-any": "error",

      // 미사용 변수 에러 처리 (언더스코어 접두사는 허용)
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],

      // import/export 시 type 명시 강제
      "@typescript-eslint/consistent-type-imports": [
        "error",
        {
          prefer: "type-imports",
          fixStyle: "inline-type-imports",
        },
      ],

      // 로그 레벨 제한 (디버깅용 console 방지)
      "no-console": ["warn", { allow: ["warn", "error"] }],

      // const 강제 사용
      "prefer-const": "error",
    },
  },

  // Prettier와 ESLint 충돌 규칙 비활성화 (반드시 마지막)
  eslintConfigPrettier,
];

export default eslintConfig;
