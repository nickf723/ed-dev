"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CornerLeftUp } from "lucide-react";
import { useLayoutEffect, useRef } from "react";

export type ParentDestination = { label: string; href: string };

export default function MainContent({
  children,
  isCollapsed,
  parent,
}: {
  children: React.ReactNode;
  isCollapsed: boolean;
  parent?: ParentDestination;
}) {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const scene = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    // Opacity only: scaling or translating the wrapper also moves fixed
    // atmospheres and can create transient overflow in some browsers.
    const animation = scene.current?.animate(
      [{ opacity: .72 }, { opacity: 1 }],
      { duration: 270, easing: "cubic-bezier(.18,.73,.2,1)" },
    );
    const motionChanged = () => { if (motion.matches) animation?.cancel(); };
    motion.addEventListener("change", motionChanged);
    return () => {
      animation?.cancel();
      motion.removeEventListener("change", motionChanged);
    };
  }, [pathname]);

  return (
    <div
      className={`
        relative flex min-h-[100svh] w-full min-w-0 flex-col
        bg-neutral-950 text-slate-200 antialiased selection:bg-cyan-500/30 selection:text-cyan-100
        transition-[padding] duration-300 ease-[cubic-bezier(.2,.75,.25,1)] motion-reduce:transition-none
        ${isCollapsed ? "md:pl-20" : "md:pl-72"} pl-0
      `}
      data-parent-navigation={parent ? "true" : undefined}
    >
      {parent && (
        <div className="atlas-return-bar">
          <Link href={parent.href} className="atlas-return-link">
            <CornerLeftUp size={16} aria-hidden="true" />
            <span>Back to {parent.label}</span>
          </Link>
        </div>
      )}
      <div ref={scene} className="relative z-0 w-full min-w-0 flex-1" data-atlas-scene>{children}</div>
    </div>
  );
}
