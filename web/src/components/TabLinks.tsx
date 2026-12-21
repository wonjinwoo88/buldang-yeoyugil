import Link from "next/link";

const TABS = [
  { href: "/", label: "홈" },
  { href: "/graph", label: "그래프" },
  { href: "/hotspots", label: "사고다발" },
  { href: "/about", label: "안내" },
] as const;

/** 결과 화면(/result)은 홈에서 이어지므로 홈 탭을 켠다. */
function isActive(href: string, active: string | null) {
  if (active === null) return false;
  if (href === "/") return active === "/" || active.startsWith("/result");
  return active.startsWith(href);
}

export function TabLinks({ active }: { active: string | null }) {
  return (
    <nav aria-label="화면 이동" className="grid grid-cols-4 border-b border-line">
      {TABS.map((tab) => {
        const on = isActive(tab.href, active);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={on ? "page" : undefined}
            className={`flex min-h-12 items-center justify-center text-[15px] ${
              on
                ? "font-bold text-accent shadow-[inset_0_-3px_0_0_var(--color-accent)]"
                : "text-muted"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
