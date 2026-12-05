"use client";

import React from "react";

export function RiskBadge({ risk }: { risk: string }) {
  const r = risk.toLowerCase();
  const map: Record<string, { bg: string; text: string; dot: string; label: string }> = {
    high: { bg: "bg-[#7A2E1F]", text: "text-white", dot: "bg-[#FFD9C9]", label: "HIGH RISK" },
    medium: { bg: "bg-[#8A6A2E]", text: "text-white", dot: "bg-[#FFE9B8]", label: "MEDIUM RISK" },
    low: { bg: "bg-[#174B37]", text: "text-white", dot: "bg-[#BFE6CF]", label: "LOW RISK" },
  };
  const s = map[r] ?? map.medium;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold tracking-wide ${s.bg} ${s.text}`}>
      <span className={`h-2 w-2 rounded-full ${s.dot} animate-pulse-soft`} />
      {s.label}
    </span>
  );
}

export function ScoreBar({ score }: { score: number }) {
  const color = score >= 70 ? "#7A2E1F" : score >= 40 ? "#8A6A2E" : "#174B37";
  return (
    <div>
      <div className="flex items-end justify-between">
        <span className="text-xs font-bold uppercase tracking-widest text-[#6F4E37]">Risk score</span>
        <span className="font-display text-4xl font-bold" style={{ color }}>
          {score}
          <span className="text-base font-semibold text-[#8F9B92]">/100</span>
        </span>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#F6ECDF]">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${Math.max(4, Math.min(100, score))}%`, background: `linear-gradient(90deg, #BB9B78, ${color})` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] font-semibold text-[#8F9B92]">
        <span>0 · Safe</span>
        <span>40 · Caution</span>
        <span>70+ · Danger</span>
      </div>
    </div>
  );
}

export function SectionHeader({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <div className="mb-5">
      <p className="inline-flex items-center gap-2 rounded-full bg-[#F6ECDF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#6F4E37]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#174B37]" />
        {eyebrow}
      </p>
      <h2 className="font-display mt-2 text-[26px] font-semibold leading-tight text-[#133023] sm:text-[32px]">{title}</h2>
      <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-[#5c6f64]">{sub}</p>
    </div>
  );
}

export function PrivacyNote({ text }: { text?: string }) {
  return (
    <div className="flex gap-2.5 rounded-2xl border border-[#BB9B78]/40 bg-[#F6ECDF]/70 p-3.5 text-[12.5px] leading-relaxed text-[#6F4E37]">
      <span className="text-base leading-none">🔒</span>
      <p>
        <strong className="font-bold">Privacy promise:</strong>{" "}
        {text ??
          "We never ask for your UPI PIN, OTP, ATM PIN, passwords or CVV. Your checks stay on this device database and are only used to show your history."}
      </p>
    </div>
  );
}

export function LoadingDots({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-[#133023] p-4 text-white">
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2.5 w-2.5 rounded-full bg-[#BB9B78]"
            style={{ animation: `pulseSoft 1s ease-in-out ${i * 0.2}s infinite` }}
          />
        ))}
      </div>
      <div className="text-[13px] font-semibold">
        {label}
        <p className="text-[11.5px] font-normal text-white/70">Contacting FraudShield detection service… (first request may take ~30s)</p>
      </div>
    </div>
  );
}

export function SampleChips({ samples, onPick }: { samples: string[]; onPick: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#8F9B92]">Try an example:</span>
      {samples.map((s, i) => (
        <button
          key={i}
          onClick={() => onPick(s)}
          className="rounded-full border border-[#BB9B78]/50 bg-white px-3 py-1.5 text-left text-[12px] font-semibold text-[#6F4E37] transition hover:border-[#174B37] hover:bg-[#F6ECDF]"
        >
          {s.length > 52 ? s.slice(0, 52) + "…" : s}
        </button>
      ))}
    </div>
  );
}

export function ResultPanel({
  risk,
  score,
  indicators,
  advice,
  extra,
}: {
  risk: string;
  score: number;
  indicators: string[];
  advice: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="animate-fade-up overflow-hidden rounded-3xl border border-[#BB9B78]/30 bg-white card-shadow">
      <div className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 ${risk.toLowerCase() === "high" ? "bg-[#7A2E1F]" : risk.toLowerCase() === "low" ? "bg-[#174B37]" : "bg-[#6F4E37]"}`}>
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/15 text-xl">
            {risk.toLowerCase() === "high" ? "🚨" : risk.toLowerCase() === "low" ? "✅" : "⚠️"}
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/70">Detection result</p>
            <p className="font-display text-lg font-semibold text-white">
              {risk.toLowerCase() === "high" ? "Likely scam — do not proceed" : risk.toLowerCase() === "low" ? "Looks relatively safe" : "Suspicious — proceed with caution"}
            </p>
          </div>
        </div>
        <RiskBadge risk={risk} />
      </div>
      <div className="grid gap-5 p-5 sm:grid-cols-[1fr_1.1fr]">
        <ScoreBar score={score} />
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#6F4E37]">Safety advice</p>
          <p className="mt-1.5 rounded-2xl bg-[#FDF6EE] p-3 text-[13.5px] leading-relaxed text-[#133023]">{advice}</p>
        </div>
      </div>
      <div className="border-t border-[#F6ECDF] px-5 py-4">
        <p className="text-xs font-bold uppercase tracking-widest text-[#6F4E37]">
          Detected indicators ({indicators.length})
        </p>
        {indicators.length === 0 ? (
          <p className="mt-2 text-[13px] text-[#8F9B92]">No specific warning phrases were flagged, but stay cautious and verify independently.</p>
        ) : (
          <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {indicators.map((ind, i) => (
              <li key={i} className="flex gap-2 rounded-xl bg-[#F6ECDF]/70 px-3 py-2 text-[12.5px] font-medium leading-snug text-[#133023]">
                <span className="mt-0.5 text-[#8A6A2E]">▸</span> {ind}
              </li>
            ))}
          </ul>
        )}
        {extra}
      </div>
    </div>
  );
}
