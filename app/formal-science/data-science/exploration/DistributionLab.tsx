"use client";

import { useState } from "react";

const ROUTES = [
  { name: "Route A", values: [10, 10, 11, 11, 12, 12, 13, 13, 14, 14] },
  { name: "Route B", values: [4, 6, 8, 8, 10, 10, 12, 14, 22, 26] },
] as const;

const TICKS = [0, 5, 10, 15, 20, 25, 30];
const x = (minutes: number) => 22 + minutes * 9;

function dotPositions(values: readonly number[]) {
  const seen = new Map<number, number>();
  return values.map((minutes) => {
    const stack = seen.get(minutes) ?? 0;
    seen.set(minutes, stack + 1);
    return { minutes, stack };
  });
}

export default function DistributionLab() {
  const [deadline, setDeadline] = useState(15);
  return (
    <section aria-labelledby="delivery-compare" className="mt-5">
      <h2 id="delivery-compare" className="text-2xl font-semibold tracking-tight">Compare the deliveries</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">Each dot is one delivery in a fictional teaching sample. Both plots use the same scale. Diamonds mark deliveries that took longer than the deadline.</p>
      <div className="my-4 flex flex-wrap items-center gap-x-5 gap-y-1 rounded-lg border border-teal-100/15 px-4 py-2">
        <label htmlFor="delivery-deadline" className="text-sm text-slate-200">Deadline <output htmlFor="delivery-deadline" className="ml-2 font-mono text-amber-200">{deadline} min</output></label>
        <input id="delivery-deadline" className="min-h-11 w-full max-w-72 accent-amber-300" type="range" min={5} max={25} value={deadline} onChange={(event) => setDeadline(Number(event.currentTarget.value))} />
        <button type="button" onClick={() => setDeadline(15)} className="min-h-11 rounded-md px-2 py-1 text-sm text-teal-200 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-300">Reset to 15 min</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2" aria-live="polite">
        {ROUTES.map(({ name, values }) => {
          const late = values.filter((minutes) => minutes > deadline).length;
          const mean = values.reduce<number>((total, value) => total + value, 0) / values.length;
          return (
            <figure key={name} className="min-w-0 rounded-xl border border-teal-100/15 bg-slate-950/70 p-4">
              <figcaption className="flex flex-wrap items-baseline justify-between gap-1 text-slate-100">
                <span className="font-semibold">{name}</span>
                <span className="text-sm text-slate-300">Mean: {mean} min</span>
              </figcaption>
              <svg viewBox="0 0 314 104" className="my-2 block w-full" role="img" aria-label={name + " dot plot, delivery minutes: " + values.join(", ")}>
                <line x1={22} x2={292} y1={64} y2={64} stroke="#64748b" />
                <line x1={x(deadline)} x2={x(deadline)} y1={14} y2={64} stroke="#fde68a" strokeDasharray="3 3" />
                {TICKS.map((minutes) => (
                  <g key={minutes} fill="#cbd5e1" fontSize={11} textAnchor="middle">
                    <line x1={x(minutes)} x2={x(minutes)} y1={64} y2={69} stroke="#94a3b8" />
                    <text x={x(minutes)} y={81}>{minutes}</text>
                  </g>
                ))}
                {dotPositions(values).map(({ minutes, stack }) => {
                  const cx = x(minutes), cy = 55 - stack * 11;
                  return minutes > deadline
                    ? <rect key={minutes + ":" + stack} x={cx - 3.4} y={cy - 3.4} width={6.8} height={6.8} transform={"rotate(45 " + cx + " " + cy + ")"} fill="#fde68a" />
                    : <circle key={minutes + ":" + stack} cx={cx} cy={cy} r={4.1} fill="#5eead4" />;
                })}
                <text x={157} y={99} fill="#cbd5e1" fontSize={11} textAnchor="middle">Delivery time (minutes)</text>
              </svg>
              <p className="text-sm text-slate-200"><strong className="text-amber-200">{late} of {values.length}</strong> missed the deadline ({late * 100 / values.length}%).</p>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
