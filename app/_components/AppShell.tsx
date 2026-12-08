"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import MainContent, { type ParentDestination } from "@/app/_components/MainContent";
import MasteryDock from "@/app/_components/MasteryDock";
import PagePolicyProvider from "@/app/_components/PagePolicyProvider";
import Sidebar from "@/app/_components/Sidebar";
import { normalizeCurriculumPath } from "@/lib/curriculum/route";
import { getDomainForPath } from "@/lib/domains";
import type { NavigationItem, NavigationSection } from "@/lib/navigation";
import type { PagePolicyRouteSnapshot } from "@/lib/page-policy-snapshot";

const DEVTOOLS_SESSION_KEY = "educationstation:developer-tools";
const DEVTOOLS_DEFAULT = process.env.NODE_ENV !== "production";

type DomainThemeStyle = CSSProperties & {
  "--domain-rgb": string;
  "--domain-accent": string;
};

type AppShellProps = {
  children: React.ReactNode;
  navigationData: NavigationSection[];
  pagePolicyRoutes: PagePolicyRouteSnapshot;
};

function parentDestination(
  pathname: string,
  navigation: NavigationSection[],
): ParentDestination | undefined {
  const route = normalizeCurriculumPath(pathname);
  if (route === "/") return undefined;
  const home = { label: "the domain map", href: "/" };
  let best = home;
  let matchLength = 0;
  function visit(items: NavigationItem[], parent: ParentDestination): ParentDestination | undefined {
    for (const item of items) {
      const href = normalizeCurriculumPath(item.href);
      if (href === "/") continue;
      if (route === href) return parent;
      if (href.length > matchLength && route.startsWith(href + "/")) {
        matchLength = href.length;
        best = { label: item.label, href };
      }
      const descendant = item.children && visit(item.children, { label: item.label, href });
      if (descendant) return descendant;
    }
  }
  for (const section of navigation) {
    const exact = visit(section.items, home);
    if (exact) return exact;
  }
  return best;
}

export default function AppShell({
  children,
  navigationData,
  pagePolicyRoutes,
}: AppShellProps) {
  const pathname = usePathname();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [developerToolsEnabled, setDeveloperToolsEnabled] = useState(DEVTOOLS_DEFAULT);
  const activeDomain = getDomainForPath(pathname);
  const domainRgb = activeDomain?.theme.rgb ?? "34, 211, 238";
  const themeStyle: DomainThemeStyle = {
    "--domain-rgb": domainRgb,
    "--domain-accent": `rgb(${domainRgb})`,
  };
  const isKnowledgeStudio = pathname === "/studio" || pathname.startsWith("/studio/");

  useEffect(() => {
    if (DEVTOOLS_DEFAULT) return;

    const nextFrame = requestAnimationFrame(() => {
      const requested = new URLSearchParams(window.location.search).get("devtools");
      try {
        if (requested === "1") window.sessionStorage.setItem(DEVTOOLS_SESSION_KEY, "1");
        if (requested === "0") window.sessionStorage.removeItem(DEVTOOLS_SESSION_KEY);
        setDeveloperToolsEnabled(window.sessionStorage.getItem(DEVTOOLS_SESSION_KEY) === "1");
      } catch {
        setDeveloperToolsEnabled(requested === "1");
      }
    });
    return () => cancelAnimationFrame(nextFrame);
  }, [pathname]);

  if (isKnowledgeStudio) return <>{children}</>;

  return (
    <PagePolicyProvider routePolicies={pagePolicyRoutes}>
      <div
        className="flex min-h-screen"
        data-domain={activeDomain?.id ?? "home"}
        data-developer-tools={developerToolsEnabled ? "true" : "false"}
        data-site-shell
        style={themeStyle}
      >
        <Sidebar
          key={developerToolsEnabled ? "developer-tools" : "learner-shell"}
          navigationData={navigationData}
          developerToolsEnabled={developerToolsEnabled}
          isCollapsed={isSidebarCollapsed}
          onCollapsedChange={setIsSidebarCollapsed}
        />
        <MainContent isCollapsed={isSidebarCollapsed} parent={parentDestination(pathname, navigationData)}>{children}</MainContent>
        <MasteryDock />
      </div>
    </PagePolicyProvider>
  );
}
