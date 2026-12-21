import Link from "next/link";

/** 화면 위쪽 제목 줄. back을 주면 왼쪽에 돌아가기 링크를 둔다. */
export function PageHeader({
  title,
  back,
}: {
  title: string;
  back?: { href: string; label: string };
}) {
  return (
    <header className="sticky top-0 z-40 flex min-h-14 items-center gap-2 border-b border-line bg-bg/95 px-4 backdrop-blur">
      {back ? (
        <Link
          href={back.href}
          className="-ml-2 flex min-h-12 items-center px-2 text-[15px] text-accent"
        >
          ‹ {back.label}
        </Link>
      ) : null}
      <h1 className="text-lg font-bold">{title}</h1>
      <span className="ml-auto text-[13px] font-semibold text-muted">
        불당 여유길
      </span>
    </header>
  );
}
