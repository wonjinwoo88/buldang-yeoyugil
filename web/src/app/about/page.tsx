import { PageHeader } from "@/components/PageHeader";
import { StaleBadge } from "@/components/StaleBadge";
import { getSources } from "@/lib/data";

/* S5 안내: 하는 일·하지 않는 일, 출처(N1 갱신일·누락), 계산 방법, 공사 소식(N2), 도움 받을 곳, 개인정보 */
const card = "rounded-xl border border-line bg-surface p-4";
const ext = "text-accent underline underline-offset-4";

export default async function AboutPage() {
  const src = await getSources();
  const t = src?.find((s) => s.id === 1);
  const h = src?.find((s) => s.id === 2);
  return (
    <>
      <PageHeader title="안내" />
      <main className="space-y-4 px-4 py-5 text-[15px]">
        <section className={card}>
          <h2 className="font-bold">이 앱이 하는 일</h2>
          <p className="mt-1 text-muted">
            불당동 교차로의 최근 한 달 평일 교통량으로 덜 붐비는 출발 시각을 알려 주고, 사고다발 지점을 따로 보여 줍니다.
          </p>
          <h2 className="mt-3 font-bold">하지 않는 일</h2>
          <p className="mt-1 text-muted">사고 예측, 실시간 길안내, 위치 수집, 112·119 신고 대행, 의학적 조언</p>
        </section>

        <section className={card}>
          <h2 className="font-bold">데이터 출처</h2>
          <ul className="mt-1 space-y-1 text-muted">
            <li>
              교통량:{" "}
              <a className={ext} href="https://its.cheonan.go.kr/stat/sis-stat.do" target="_blank" rel="noopener noreferrer">
                천안시 교통정보센터 스마트교차로 통계
              </a>{" "}
              ({t?.period ?? "2026-11-21~12-20 평일 평균"})
              <br />
              {t ? <>마지막 갱신 {t.updated_at}<StaleBadge updated={t.updated_at} /></> : "갱신일을 불러오지 못했어요."}
              <br />
              빠진 날: 2026-11-27(모든 교차로 기록 0, 결측으로 보고 평균에서 뺌) · 주말 제외 · 보행자·자전거 포함 여부는 확인 필요
            </li>
            <li>
              사고다발:{" "}
              <a className={ext} href="https://www.data.go.kr/data/15029185/standard.do" target="_blank" rel="noopener noreferrer">
                도로교통공단 전국교통사고다발지역표준데이터
              </a>{" "}
              ({h?.period ?? "기준일 2025-09-24"})
              <br />
              {h ? <>마지막 갱신 {h.updated_at} · 연 1회 갱신</> : "갱신일을 불러오지 못했어요."}
              <br />
              노인·어린이·스쿨존·자전거 유형만 들어 있는 자료입니다.
            </li>
          </ul>
        </section>

        <section className={card}>
          <h2 className="font-bold">공사 구간 소식</h2>
          <p className="mt-1 text-muted">
            불당대로 일부 구간 차로 통제 관련 보도입니다. 일정은 바뀔 수 있으니 원문과 천안시 공지를 확인하세요.
          </p>
          <a
            className={`${ext} mt-2 inline-block`}
            href="https://www.kukinews.com/article/view/kuk202604060103"
            target="_blank"
            rel="noopener noreferrer"
          >
            쿠키뉴스 기사 원문 보기
          </a>
        </section>

        <section className={card}>
          <h2 className="font-bold">계산 방법</h2>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
            <li>추천 출발 = 도착 시각 − 소요 시간 − 여유 10분</li>
            <li>혼잡 단계(팀이 정한 기준, 공식 기준 아님): 같은 접근로 하루 최댓값 대비 70% 이상 많음, 40~70% 보통, 40% 미만 적음</li>
            <li>한산한 시간대 3개: 추천 시각부터 2시간 전까지 평균이 낮은 순</li>
          </ul>
        </section>

        <section className={card}>
          <h2 className="font-bold">도움 받을 곳</h2>
          <ul className="mt-2 space-y-2">
            <li><a className={ext} href="tel:112">112</a> <span className="text-muted">경찰</span></li>
            <li><a className={ext} href="tel:119">119</a> <span className="text-muted">소방·구급</span></li>
            <li>
              <a className={ext} href="tel:109">109</a>{" "}
              <span className="text-muted">자살예방상담전화(24시간) · </span>
              <a className={ext} href="https://www.129.go.kr/109" target="_blank" rel="noopener noreferrer">공식 안내</a>
            </li>
          </ul>
        </section>

        <section className={card}>
          <h2 className="font-bold">개인정보</h2>
          <p className="mt-1 text-muted">위치를 묻지 않고, 입력값은 이 휴대폰에만 저장합니다.</p>
          <p className="mt-1 text-muted">
            &quot;지금 어땠나요&quot; 버튼은 교차로와 붐빔 정도(3가지)만 보내고, 30분 뒤 자동으로 지웁니다. 글은 받지 않습니다.
          </p>
        </section>
      </main>
    </>
  );
}
