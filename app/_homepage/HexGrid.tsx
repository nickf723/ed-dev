"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Boxes } from "lucide-react";
import { DOMAINS, type DomainDefinition } from "@/lib/domains";
import styles from "./hex-grid.module.css";

// A regular point-up hex of width w has height 2w/√3. The full
// cluster is 3w by 2.5h, with neighbors at ±w or ±w/2 and ±3h/4.
const POSITIONS = {
  formal: [1/3, .2], natural: [2/3, .2], social: [5/6, .5],
  humanities: [2/3, .8], applied: [1/3, .8], inter: [1/6, .5],
} as const;

function accent(domain: DomainDefinition | null) {
  return { "--tile-rgb": domain?.theme.rgb ?? "165, 224, 241" } as CSSProperties;
}

export default function HexGrid() {
  const [pointer, setPointer] = useState<DomainDefinition | null>(null);
  const [focused, setFocused] = useState<DomainDefinition | null>(null);
  const active = pointer ?? focused;
  const CenterIcon = active?.icon ?? Boxes;

  return (
    <nav className={styles.zone} aria-label="Explore the six knowledge domains">
      <div className={styles.stage} onPointerLeave={() => setPointer(null)} style={accent(active)}>
        <div className={styles.halo} aria-hidden="true" />
        <div className={`${styles.cell} ${styles.core}`} aria-hidden="true" data-core>
          <span className={styles.skin} />
          <div className={styles.coreContent}>
            <CenterIcon size={24} />
            <span className={styles.kicker}>{active ? active.subtitle : "Domain array"}</span>
            <strong>{active?.title ?? "Education Station 64"}</strong>
            <p>{active?.description ?? "Select a domain to explore its curriculum."}</p>
          </div>
        </div>
        {DOMAINS.map((domain) => {
          const Icon = domain.icon;
          const [x,y] = POSITIONS[domain.id];
          return (
            <Link
              key={domain.id}
              href={domain.href}
              data-domain-tile={domain.id}
              aria-label={`Explore ${domain.title}`}
              className={`${styles.cell} ${styles.tile}`}
              style={{ ...accent(domain), left: `${x*100}%`, top: `${y*100}%` }}
              onPointerEnter={(event) => { if (event.pointerType !== "touch") setPointer(domain); }}
              onFocus={() => { setPointer(null); setFocused(domain); }}
              onBlur={() => setFocused(null)}
            >
              <span className={styles.skin} />
              <span className={styles.tileContent}>
                <Icon size={25} aria-hidden="true" />
                <strong>{domain.title}</strong>
                <span className={styles.kicker}>{domain.subtitle}</span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className={styles.list}>
        {DOMAINS.map((domain) => {
          const Icon = domain.icon;
          return (
            <Link key={domain.id} href={domain.href} style={accent(domain)}>
              <Icon size={22} aria-hidden="true" />
              <span><strong>{domain.title}</strong><small>{domain.description}</small></span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
