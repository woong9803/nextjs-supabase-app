/** @type {import('@commitlint/types').UserConfig} */
const config = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // 커밋 타입 제한
    "type-enum": [
      2,
      "always",
      [
        "feat", // 새 기능
        "fix", // 버그 수정
        "docs", // 문서만 변경
        "style", // 코드 의미에 영향 없는 변경 (포맷, 세미콜론 등)
        "refactor", // 버그 수정도 기능 추가도 아닌 코드 변경
        "perf", // 성능 개선
        "test", // 테스트 추가/수정
        "chore", // 빌드 프로세스, 보조 도구 변경
        "ci", // CI 설정 변경
        "revert", // 이전 커밋 되돌리기
      ],
    ],
    // 제목 최대 길이
    "header-max-length": [2, "always", 100],
    // 제목 첫 글자 소문자 허용 (한국어 커밋 메시지 고려)
    "subject-case": [0],
  },
};

export default config;
