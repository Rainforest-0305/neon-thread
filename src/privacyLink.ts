/**
 * 개인정보처리방침 링크 배선 — 2026-08-23 Chief 지시, 피고지고(bloom-circuit)
 * `src/privacyLink.ts` 그대로 이식(재구현 아님, PRIVACY_LINK_KIT.md §2 원칙).
 *
 * ── 왜 별도 파일인가 ────────────────────────────────────────────────────
 * exitConfirmUi.ts 와 같은 패턴(원본 게임 파일 무접촉, index.html 의 정적
 * 마크업 위에 얹는다). #linkPrivacy 는 index.html 에 <a href="./privacy.html">
 * 로 이미 정적으로 박혀 있다 — JS 가 실패해도 기본 앵커 동작이 살아있는 게
 * 기본값이다(폴백의 폴백). 이 모듈은 ko/en 텍스트를 실시간 반영하는 것만
 * 얹는다. 클릭 핸들러가 없다 — target="_blank" 도 안 쓰고 preventDefault 도
 * 안 해서, 팝업차단 함정(PRIVACY_LINK_KIT.md 1절) 자체가 발생할 수 없다.
 *
 * ── same-tab 인 이유 (네온 실측) ─────────────────────────────────────────
 * 이 링크는 #scrTitle(state==="menu")에서만 노출된다(플레이 영역·광고
 * 지면과 인접 금지 규칙, index.html 배치 주석 참고). 그 화면에 있다는 것
 * 자체가 "진행 중인 런이 없다"는 뜻이고, 거기 보이는 진행값(최고점수 등)은
 * 전부 game.js 의 persist()로 이미 localStorage 에 저장돼 있다([실측]
 * endRun/toggleSound/난이도선택 등 상태 변경 지점마다 persist() 즉시 호출,
 * public/game/neon-thread-game.js 전수 확인). same-tab 이동 후 뒤로가기로
 * 돌아와도 잃을 상태가 없다 — target=_blank 로 새 탭을 열 이유가 없다
 * (같은 오리진 상대경로라 애초에 "외부로 나가는" 것도 아니다).
 *
 * ── ko/en 텍스트를 어떻게 따라가는가 ────────────────────────────────────
 * 원본 게임(public/game/neon-thread-game.js)의 applyLang() 이 언어 전환마다
 * `document.documentElement.lang` 을 그 언어 코드로 갱신한다(1952행 실측,
 * 게임 코드 자체는 안 건드림). 이 모듈은 그 속성을 MutationObserver 로
 * «관측»만 한다 — 게임 내부 함수를 호출하거나 훅을 걸지 않는다.
 */

const LABEL: Record<string, string> = {
  ko: '개인정보처리방침',
  en: 'Privacy Policy',
};

function currentLang(): string {
  const lang = document.documentElement.lang;
  return LABEL[lang] ? lang : 'ko';
}

function syncLabel(link: HTMLAnchorElement): void {
  link.textContent = LABEL[currentLang()];
}

export function installPrivacyLink(): void {
  const link = document.getElementById('linkPrivacy') as HTMLAnchorElement | null;
  if (!link) return;

  syncLabel(link);

  const observer = new MutationObserver(() => syncLabel(link));
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // 클릭 핸들러 없음 — 네이티브 <a href="./privacy.html"> 기본 동작에
  // 전부 맡긴다(의도적, 위 설명 참고).
}
