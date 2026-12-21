/**
 * 모든 화면 하단 고정 긴급 안내 바 (PRD F4, 안전 원칙).
 * tel: 링크라 휴대폰에서 누르면 번호가 입력된 전화 앱이 열린다.
 * 노트북처럼 전화가 안 되는 기기를 위해 번호를 글자로도 보여 준다.
 */
export function SafetyBar() {
  return (
    <section aria-label="긴급 연락" className="px-3 pt-2 pb-2">
      <div className="flex items-center gap-2">
        <p className="flex-1 text-[13px] leading-snug font-semibold text-ink">
          긴급할 땐 112·119
          <span className="block text-[12px] font-normal text-muted">
            이 앱은 112·119를 대신하지 않습니다
          </span>
        </p>
        <a
          href="tel:112"
          className="flex min-h-12 min-w-[72px] items-center justify-center rounded-lg bg-emergency px-3 text-base font-bold text-white active:bg-emergency-strong"
          aria-label="112에 전화 걸기 (경찰)"
        >
          112 전화
        </a>
        <a
          href="tel:119"
          className="flex min-h-12 min-w-[72px] items-center justify-center rounded-lg bg-emergency px-3 text-base font-bold text-white active:bg-emergency-strong"
          aria-label="119에 전화 걸기 (소방·구급)"
        >
          119 전화
        </a>
      </div>
      <p className="mt-1.5 text-center text-[11px] text-muted">
        학생 해커톤 시제품이며 실제 긴급 신고·상담 서비스가 아닙니다
      </p>
    </section>
  );
}
