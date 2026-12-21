"use client";

import { usePathname } from "next/navigation";
import { TabLinks } from "./TabLinks";

/** 지금 보고 있는 화면의 탭을 강조한다. */
export function ActiveTabBar() {
  const pathname = usePathname();
  return <TabLinks active={pathname} />;
}
