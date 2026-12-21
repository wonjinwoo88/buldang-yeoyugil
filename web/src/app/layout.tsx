import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { SafetyBar } from "@/components/SafetyBar";
import { ActiveTabBar } from "@/components/ActiveTabBar";
import { TabLinks } from "@/components/TabLinks";

export const metadata: Metadata = {
  title: "불당 여유길",
  description:
    "불당동 길이 덜 붐비는 출발 시각을 알려 주고 사고다발 지점을 따로 보여 주는 통학 앱 (학생 해커톤 시제품)",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full">
        <div className="mx-auto min-h-screen w-full max-w-md pb-52">
          {children}
        </div>

        {/* 모든 화면 공통 하단: 탭 + 긴급 바 + 시제품 문구 (PRD F4) */}
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
          <div className="mx-auto w-full max-w-md">
            {/* 현재 주소를 읽는 탭은 Suspense 안에 둔다(미리 그릴 때는 강조 없는 탭) */}
            <Suspense fallback={<TabLinks active={null} />}>
              <ActiveTabBar />
            </Suspense>
            <SafetyBar />
          </div>
        </div>
      </body>
    </html>
  );
}
