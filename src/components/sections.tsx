"use client";

import { useEffect, useMemo, useState } from "react";
import { LESSONS, RISK_OPTIONS } from "@/lib/learning-content";
import { containsSensitiveData } from "@/lib/fraud-api";
import { t, LANGUAGES, type Lang } from "@/lib/translations";
import { PrivacyNote, RiskBadge, SectionHeader } from "./ui";

// ---------- types ----------
export interface ScanRow {
  id: number;
  scanType: string;
  inputText: string;
  risk: string;
  score: number;
  indicators: string[];
  advice: string | null;
  createdAt: string;
}
interface Stats { total: number; threats: number; safe: number; byType: { type: string; count: number }[] }

// ---------- DASHBOARD ----------
export function Dashboard({ go, lang, stats, scans, apiStatus }: {
  go: (tab: string) => void;
  lang: Lang;
  stats: Stats;
  scans: ScanRow[];
  apiStatus: "checking" | "live" | "down";
}) {
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <div className="animate-fade-up space-y-5">
      {/* Welcome */}
      <div className="relative overflow-hidden rounded-3xl bg-[#133023] p-6 text-white card-shadow-lg sm:p-8">
        <div className="dot-grid absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(rgba(187,155,120,0.5) 1.2px, transparent 1.2px)" }} />
        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#BB9B78]">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-soft" /> {t(lang, "tagline")}
            </p>
            <h1 className="font-display mt-3 text-[30px] font-semibold leading-tight sm:text-[40px]">
              {t(lang, "welcome")}, Priya 👋<br />
              <span className="text-[#BB9B78]">{greet} — stay one step ahead of scammers.</span>
            </h1>
            <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-white/75">{t(lang, "welcomeSub")}</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button onClick={() => go("message")} className="rounded-2xl bg-[#BB9B78] px-5 py-2.5 text-[13.5px] font-extrabold text-[#133023] transition hover:bg-white">Check a message</button>
              <button onClick={() => go("url")} className="rounded-2xl border border-white/25 bg-white/10 px-5 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-white/20">Scan a link</button>
              <button onClick={() => go("upi")} className="rounded-2xl border border-white/25 bg-white/10 px-5 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-white/20">Verify UPI request</button>
            </div>
          </div>
          <div className="grid w-full max-w-[260px] gap-2.5 rounded-3xl bg-white/[0.07] p-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#174B37] text-xl">🛡️</span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-white/60">Protection overview</p>
                <p className="text-[14px] font-extrabold text-emerald-300">Shield Active</p>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-white/[0.06] px-3 py-2.5">
              <span className="text-[12.5px] font-semibold text-white/80">{t(lang, "apiLive")}</span>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${apiStatus === "live" ? "bg-emerald-400/20 text-emerald-300" : apiStatus === "down" ? "bg-red-400/20 text-red-300" : "bg-[#BB9B78]/20 text-[#BB9B78]"}`}>
                {apiStatus === "live" ? "● LIVE" : apiStatus === "down" ? "● RETRYING" : "● CHECKING"}
              </span>
            </div>
            <p className="px-1 text-[11px] leading-relaxed text-white/55">Counts below reflect checks run on this device — educational history, not live security measurements.</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        {[
          { icon: "📊", label: t(lang, "totalScans"), value: stats.total, sub: "messages · links · UPI · voice", bg: "bg-white" },
          { icon: "🚨", label: t(lang, "threats"), value: stats.threats, sub: "high-risk results flagged", bg: "bg-white" },
          { icon: "✅", label: t(lang, "safeChecks"), value: stats.safe, sub: "low-risk results returned", bg: "bg-white" },
        ].map((s) => (
          <div key={s.label} className={`rounded-3xl ${s.bg} p-5 card-shadow`}>
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#F6ECDF] text-xl">{s.icon}</span>
              <span className="font-display text-[34px] font-bold text-[#133023]">{s.value}</span>
            </div>
            <p className="mt-2 text-[13px] font-extrabold text-[#133023]">{s.label}</p>
            <p className="text-[12px] text-[#8F9B92]">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        {/* Quick tools */}
        <div className="rounded-3xl bg-white p-5 card-shadow">
          <p className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">{t(lang, "quickTools")}</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {[
              ["message", "💬", "Message Detector", "SMS · WhatsApp · Email"],
              ["url", "🔗", "URL Scanner", "Phishing link check"],
              ["upi", "💳", "UPI Safety", "Collect-request check"],
              ["voice", "🎧", "Voice Scam Check", "Call transcript check"],
              ["risk", "📋", "Risk Assessment", "Behaviour score"],
              ["learn", "📚", "Safety Learning", "6 expert guides"],
            ].map(([id, icon, title, sub]) => (
              <button key={id} onClick={() => go(id)} className="group rounded-2xl border border-[#F6ECDF] bg-[#FDF6EE] p-3.5 text-left transition hover:border-[#174B37] hover:bg-[#F6ECDF]">
                <div className="text-2xl">{icon}</div>
                <p className="mt-1 text-[13px] font-extrabold text-[#133023] group-hover:text-[#174B37]">{title}</p>
                <p className="text-[11.5px] text-[#8F9B92]">{sub}</p>
              </button>
            ))}
          </div>
        </div>
        {/* Recent */}
        <div className="rounded-3xl bg-white p-5 card-shadow">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">{t(lang, "recentActivity")}</p>
            <button onClick={() => go("history")} className="text-[12px] font-bold text-[#174B37] underline">View all</button>
          </div>
          <div className="mt-3 space-y-2.5">
            {scans.length === 0 && (
              <div className="rounded-2xl bg-[#FDF6EE] p-5 text-center text-[13px] text-[#8F9B92]">{t(lang, "noScans")}</div>
            )}
            {scans.slice(0, 4).map((s) => (
              <div key={s.id} className="flex items-center gap-3 rounded-2xl bg-[#FDF6EE] p-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F6ECDF] text-lg">
                  {s.scanType === "message" ? "💬" : s.scanType === "url" ? "🔗" : s.scanType === "upi" ? "💳" : s.scanType === "voice" ? "🎧" : "📋"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-[#133023]">{s.inputText}</p>
                  <p className="text-[11.5px] text-[#8F9B92]">{s.scanType.toUpperCase()} · {new Date(s.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · Score {s.score}</p>
                </div>
                <RiskBadge risk={s.risk} />
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-2xl bg-[#133023] p-3.5 text-[12px] leading-relaxed text-white/85">
            🇮🇳 <strong className="text-white">Fell for something?</strong> Call <strong className="text-[#BB9B78]">1930</strong> now, then file at <strong className="text-[#BB9B78]">cybercrime.gov.in</strong> — the first hours matter most.
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- RISK ASSESSMENT ----------
export function RiskAssessment({ onSaved }: { onSaved: () => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const score = useMemo(() => Math.min(100, selected.reduce((sum, id) => sum + (RISK_OPTIONS.find((o) => o.id === id)?.weight ?? 0), 0)), [selected]);
  const level = score >= 60 ? "high" : score >= 30 ? "medium" : "low";

  function toggle(id: string) {
    setDone(false);
    setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  }

  async function save() {
    setDone(true);
    try {
      const lvl = score >= 60 ? "high" : score >= 30 ? "medium" : "low";
      await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scanType: "risk",
          inputText: `Risk assessment: ${selected.length} behaviour(s) selected (${selected.join(", ") || "none"})`,
          risk: lvl,
          score,
          indicators: selected.map((id) => RISK_OPTIONS.find((o) => o.id === id)?.label ?? id),
          advice:
            lvl === "high"
              ? "High exposure — call 1930 if money moved, change PINs/passwords and enable alerts."
              : lvl === "medium"
                ? "Moderate exposure — review statements, block unknown senders and finish Safety Learning."
                : "Low exposure — keep verifying links and declining unknown collect requests.",
        }),
      });
    } catch { /* ignore */ }
    onSaved();
  }

  return (
    <div className="animate-fade-up">
      <SectionHeader eyebrow="Tool 05 · Behaviour check" title="Fraud Risk Assessment" sub="Tick anything you've done or been asked to do recently. This is a simple educational score from your answers — not an AI prediction." />
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.9fr]">
        <div className="rounded-3xl bg-white p-5 card-shadow">
          <p className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Select all that apply</p>
          <div className="mt-3 space-y-2.5">
            {RISK_OPTIONS.map((o) => {
              const on = selected.includes(o.id);
              return (
                <button key={o.id} onClick={() => toggle(o.id)} className={`flex w-full gap-3 rounded-2xl border-2 p-3.5 text-left transition ${on ? "border-[#174B37] bg-[#174B37]/[0.06]" : "border-[#F6ECDF] bg-[#FDF6EE] hover:border-[#BB9B78]"}`}>
                  <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 text-[14px] font-bold ${on ? "border-[#174B37] bg-[#174B37] text-white" : "border-[#BB9B78] bg-white text-transparent"}`}>✓</span>
                  <span>
                    <span className="block text-[13.5px] font-bold text-[#133023]">{o.label}</span>
                    <span className="mt-0.5 block text-[12px] leading-relaxed text-[#8F9B92]">Why risky: {o.why}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button onClick={save} className="rounded-2xl bg-[#174B37] px-6 py-3 text-[14px] font-extrabold text-white transition hover:bg-[#133023]">Calculate my risk</button>
            <button onClick={() => { setSelected([]); setDone(false); }} className="rounded-2xl border border-[#BB9B78] px-6 py-3 text-[14px] font-bold text-[#6F4E37] transition hover:bg-[#F6ECDF]">Reset</button>
          </div>
        </div>
        <div>
          <div className="overflow-hidden rounded-3xl bg-white card-shadow">
            <div className={`p-5 ${level === "high" ? "bg-[#7A2E1F]" : level === "medium" ? "bg-[#6F4E37]" : "bg-[#174B37]"} text-white`}>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/70">Your behaviour risk</p>
              <p className="font-display mt-1 text-5xl font-bold">{done || selected.length > 0 ? score : "–"}<span className="text-lg text-white/60">/100</span></p>
              <div className="mt-2"><RiskBadge risk={level} /></div>
            </div>
            <div className="p-5 text-[13px] leading-relaxed text-[#133023]">
              {!done && selected.length === 0 && <p className="text-[#8F9B92]">Select activities on the left to see your score and what each one means.</p>}
              {(done || selected.length > 0) && (
                <>
                  <p className="font-bold">
                    {level === "high" ? "🚨 High exposure — act today." : level === "medium" ? "⚠️ Moderate exposure — tighten habits." : "✅ Low exposure — keep it that way."}
                  </p>
                  <p className="mt-1.5 text-[#5c6f64]">
                    {level === "high"
                      ? "You've taken actions scammers exploit directly (OTP sharing, remote access, UPI approval). Call 1930 if money moved, change PINs/passwords, and enable transaction alerts."
                      : level === "medium"
                        ? "One or two risky steps were taken. No money lost yet? Review statements, block unknown senders, and complete the Safety Learning modules."
                        : "No high-risk behaviours selected. Stay consistent: verify links, decline unknown collect requests, and never share OTPs."}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {selected.map((id) => {
                      const o = RISK_OPTIONS.find((x) => x.id === id)!;
                      return <li key={id} className="rounded-xl bg-[#FFF1EC] px-3 py-2 text-[12.5px]"><strong>+{o.weight}:</strong> {o.label}</li>;
                    })}
                  </ul>
                </>
              )}
              <p className="mt-3 rounded-xl bg-[#F6ECDF]/70 p-2.5 text-[11.5px] text-[#6F4E37]">Method: adds fixed weights per behaviour (max 100). Educational only — not an AI prediction or bank risk rating.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- HISTORY ----------
export function History({ scans, reload }: { scans: ScanRow[]; reload: () => void }) {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<number | null>(null);

  const list = scans.filter((s) => (filter === "all" || s.scanType === filter || (filter === "high" && s.risk === "high")) && (!q || s.inputText.toLowerCase().includes(q.toLowerCase())));

  async function del(id: number) {
    setBusy(id);
    await fetch(`/api/scans?id=${id}`, { method: "DELETE" });
    setBusy(null);
    reload();
  }
  async function clearAll() {
    if (!confirm("Delete all scan history on this device?")) return;
    await fetch("/api/scans?clear=all", { method: "DELETE" });
    reload();
  }

  return (
    <div className="animate-fade-up">
      <SectionHeader eyebrow="Records · Auto-saved" title="Scam History" sub="Every live analysis is auto-saved here with scan type, date, risk level and result. Use filters to review patterns." />
      <div className="rounded-3xl bg-white p-5 card-shadow">
        <div className="flex flex-wrap gap-2.5">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search history…" className="min-w-[180px] flex-1 rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] px-4 py-2.5 text-[13.5px] focus:border-[#174B37]" />
          {["all", "message", "url", "upi", "voice", "high"].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 text-[12.5px] font-bold transition ${filter === f ? "bg-[#174B37] text-white" : "bg-[#F6ECDF] text-[#6F4E37] hover:bg-[#BB9B78]/30"}`}>
              {f === "all" ? "All" : f === "high" ? "🚨 High risk" : f.toUpperCase()}
            </button>
          ))}
          <button onClick={clearAll} className="rounded-full border border-red-200 px-4 py-2 text-[12.5px] font-bold text-[#7A2E1F] hover:bg-[#FFF1EC]">Clear all</button>
        </div>
        <div className="mt-4 space-y-2.5">
          {list.length === 0 && <div className="rounded-2xl bg-[#FDF6EE] p-8 text-center text-[13px] text-[#8F9B92]">No scans match. Run a check from any security tool — results appear here automatically.</div>}
          {list.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#F6ECDF] bg-[#FDF6EE] p-3.5">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-xl card-shadow">{s.scanType === "message" ? "💬" : s.scanType === "url" ? "🔗" : s.scanType === "upi" ? "💳" : s.scanType === "voice" ? "🎧" : "📋"}</span>
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold text-[#133023] line-clamp-2">{s.inputText}</p>
                <p className="mt-0.5 text-[11.5px] text-[#8F9B92]">{s.scanType.toUpperCase()} · {new Date(s.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · Score {s.score}/100</p>
                {s.indicators?.length > 0 && <p className="mt-1 text-[11.5px] text-[#6F4E37]">⚑ {s.indicators.slice(0, 2).join(" · ")}{s.indicators.length > 2 ? ` +${s.indicators.length - 2} more` : ""}</p>}
              </div>
              <div className="flex items-center gap-2">
                <RiskBadge risk={s.risk} />
                <button onClick={() => del(s.id)} disabled={busy === s.id} className="rounded-xl border border-[#BB9B78]/40 px-3 py-1.5 text-[12px] font-bold text-[#6F4E37] hover:bg-white disabled:opacity-50">{busy === s.id ? "…" : "Delete"}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- EVIDENCE ----------
interface EvRow { id: number; title: string; category: string; incidentDate: string | null; description: string; referenceId: string; createdAt: string }

export function Evidence() {
  const [items, setItems] = useState<EvRow[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("UPI fraud");
  const [date, setDate] = useState("");
  const [desc, setDesc] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const r = await fetch("/api/evidence").then((x) => x.json()).catch(() => ({ evidence: [] }));
    setItems(r.evidence ?? []);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    setErr(null); setOk(null);
    if (!title.trim() || !desc.trim()) { setErr("Please add a title and incident description."); return; }
    const warn = containsSensitiveData(title + " " + desc);
    if (warn) { setErr(warn); return; }
    setSaving(true);
    const res = await fetch("/api/evidence", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, category, incidentDate: date, description: desc }) });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setErr(data.error ?? "Could not save evidence."); return; }
    setOk(`Saved with reference ${data.item.referenceId}. Keep this ID for your 1930 / cybercrime.gov.in complaint.`);
    setTitle(""); setDesc(""); setDate("");
    load();
  }

  async function del(id: number) {
    if (!confirm("Delete this evidence record?")) return;
    await fetch(`/api/evidence?id=${id}`, { method: "DELETE" });
    load();
  }

  function copyRef(ref: string, text: string) {
    navigator.clipboard?.writeText(`${ref}\n${text}`).catch(() => {});
    setOk(`Reference ${ref} copied to clipboard.`);
    setTimeout(() => setOk(null), 2500);
  }

  return (
    <div className="animate-fade-up">
      <SectionHeader eyebrow="For police & bank complaints" title="Digital Evidence Collector" sub="Write down what happened while it's fresh — dates, amounts, UPI IDs, numbers. Never type OTPs, PINs, passwords or full card numbers." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-3xl bg-white p-5 card-shadow">
          <div className="grid gap-3">
            <div>
              <label className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Incident title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Fake SBI KYC call — ₹12,000 UPI debit" className="mt-1.5 w-full rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] px-4 py-3 text-[14px] focus:border-[#174B37]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 w-full rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] px-3 py-3 text-[13.5px] font-semibold focus:border-[#174B37]">
                  {["UPI fraud", "Phishing link", "Fake call", "OTP fraud", "Job / prize scam", "Online purchase", "Other"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Date of incident</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5 w-full rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] px-3 py-3 text-[13.5px] focus:border-[#174B37]" />
              </div>
            </div>
            <div>
              <label className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">What happened? (notes)</label>
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={6} placeholder="Write: date & time, amount, UPI ID / account, phone number, what they said, transaction reference… Do NOT include OTP / PIN / password." className="mt-1.5 w-full rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] p-4 text-[14px] leading-relaxed focus:border-[#174B37]" />
              <p className="mt-1 text-right text-[11.5px] font-semibold text-[#8F9B92]">{desc.length}/4000</p>
            </div>
            {err && <div className="rounded-2xl bg-[#FFF1EC] p-3.5 text-[13px] font-bold text-[#7A2E1F]">⚠️ {err}</div>}
            {ok && <div className="rounded-2xl bg-[#174B37]/10 p-3.5 text-[13px] font-bold text-[#174B37]">✅ {ok}</div>}
            <button onClick={save} disabled={saving} className="rounded-2xl bg-[#174B37] py-3.5 text-[14.5px] font-extrabold text-white transition hover:bg-[#133023] disabled:opacity-60">{saving ? "Saving…" : "🧾 Save Evidence"}</button>
            <PrivacyNote text="Evidence is stored only in this demo database for your complaint reference. Never include OTPs, UPI PINs, ATM PINs, passwords or full card numbers." />
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Saved records ({items.length})</p>
          {items.length === 0 && <div className="rounded-3xl border-2 border-dashed border-[#BB9B78]/50 bg-white/60 p-8 text-center text-[13px] text-[#8F9B92]">No evidence saved yet. Your records will get an FS-reference ID you can quote to police / bank.</div>}
          {items.map((it) => (
            <div key={it.id} className="rounded-3xl bg-white p-4 card-shadow">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#133023] px-3 py-1 text-[11px] font-extrabold tracking-wide text-[#BB9B78]">{it.referenceId}</span>
                <span className="rounded-full bg-[#F6ECDF] px-3 py-1 text-[11px] font-bold text-[#6F4E37]">{it.category}{it.incidentDate ? ` · ${it.incidentDate}` : ""}</span>
              </div>
              <p className="mt-2 text-[14.5px] font-extrabold text-[#133023]">{it.title}</p>
              <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed text-[#5c6f64]">{it.description}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => copyRef(it.referenceId, `${it.title} — ${it.description}`)} className="rounded-xl bg-[#F6ECDF] px-3.5 py-1.5 text-[12px] font-bold text-[#133023] hover:bg-[#BB9B78]/30">Copy for complaint</button>
                <button onClick={() => del(it.id)} className="rounded-xl border border-red-200 px-3.5 py-1.5 text-[12px] font-bold text-[#7A2E1F] hover:bg-[#FFF1EC]">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- LEARNING ----------
export function Learning({ go }: { go: (t: string) => void }) {
  const [open, setOpen] = useState<string>("otp");
  const [checked, setChecked] = useState<string[]>([]);
  const progress = Math.round((checked.length / LESSONS.length) * 100);

  return (
    <div className="animate-fade-up">
      <SectionHeader eyebrow="Learn · 6 expert guides" title="Safety Learning" sub="Short, practical lessons on the frauds hitting Indian users right now — plus exactly how to report them." />
      <div className="rounded-3xl bg-[#133023] p-5 text-white card-shadow">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] font-bold">Your learning progress — {checked.length}/{LESSONS.length} completed ({progress}%)</p>
          <div className="h-2.5 w-48 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#BB9B78] transition-all" style={{ width: `${progress}%` }} /></div>
        </div>
      </div>
      <div className="mt-4 grid gap-3.5 lg:grid-cols-2">
        {LESSONS.map((l) => {
          const isOpen = open === l.id;
          const isDone = checked.includes(l.id);
          return (
            <div key={l.id} className={`overflow-hidden rounded-3xl bg-white card-shadow ${isOpen ? "ring-2 ring-[#174B37]/20" : ""}`}>
              <button onClick={() => setOpen(isOpen ? "" : l.id)} className="flex w-full items-center gap-3.5 p-4 text-left">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#F6ECDF] text-2xl">{l.icon}</span>
                <span className="flex-1">
                  <span className="rounded-full bg-[#174B37]/10 px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#174B37]">{l.tag}</span>
                  <span className="mt-1 block text-[15.5px] font-extrabold text-[#133023]">{l.title}</span>
                </span>
                <span className={`grid h-8 w-8 place-items-center rounded-full text-[13px] font-bold ${isDone ? "bg-[#174B37] text-white" : "bg-[#F6ECDF] text-[#6F4E37]"}`}>{isDone ? "✓" : isOpen ? "–" : "+"}</span>
              </button>
              {isOpen && (
                <div className="border-t border-[#F6ECDF] px-4 py-4">
                  <p className="rounded-2xl bg-[#FDF6EE] p-3 text-[13.5px] font-semibold leading-relaxed text-[#133023]">{l.summary}</p>
                  <ul className="mt-3 space-y-1.5">
                    {l.points.map((p, i) => <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-[#5c6f64]"><span className="font-bold text-[#174B37]">{i + 1}.</span>{p}</li>)}
                  </ul>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-2xl bg-[#174B37]/[.07] p-3"><p className="text-[11px] font-extrabold uppercase tracking-widest text-[#174B37]">✅ Do</p><ul className="mt-1 space-y-1">{l.dos.map((d) => <li key={d} className="text-[12.5px] text-[#133023]">• {d}</li>)}</ul></div>
                    <div className="rounded-2xl bg-[#7A2E1F]/[.06] p-3"><p className="text-[11px] font-extrabold uppercase tracking-widest text-[#7A2E1F]">🚫 Don&apos;t</p><ul className="mt-1 space-y-1">{l.donts.map((d) => <li key={d} className="text-[12.5px] text-[#133023]">• {d}</li>)}</ul></div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => setChecked((p) => (p.includes(l.id) ? p.filter((x) => x !== l.id) : [...p, l.id]))} className={`rounded-xl px-4 py-2 text-[12.5px] font-extrabold ${isDone ? "bg-[#F6ECDF] text-[#6F4E37]" : "bg-[#174B37] text-white"}`}>{isDone ? "✓ Completed — undo" : "Mark as completed"}</button>
                    {l.id === "report" && <button onClick={() => go("evidence")} className="rounded-xl border border-[#174B37] px-4 py-2 text-[12.5px] font-bold text-[#174B37]">Open Evidence Vault →</button>}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 rounded-3xl border-2 border-[#7A2E1F]/20 bg-[#FFF9F0] p-5">
        <p className="font-display text-[18px] font-semibold text-[#7A2E1F]">🚨 If money has already left your account</p>
        <ol className="mt-2 grid gap-2 text-[13.5px] font-medium text-[#133023] sm:grid-cols-3">
          {[["1", "Call 1930 now", "24×7 helpline. Keep txn ID, amount & time ready."], ["2", "File on cybercrime.gov.in", "Report → Financial Fraud. Save acknowledgement no."], ["3", "Alert your bank + save proof", "Ask for lien/reversal. Store details in Evidence Vault."]].map(([n, h, s]) => (
            <li key={n} className="rounded-2xl bg-white p-3.5 card-shadow"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#7A2E1F] text-[14px] font-extrabold text-white">{n}</span><p className="mt-2 font-extrabold">{h}</p><p className="text-[12.5px] text-[#5c6f64]">{s}</p></li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// ---------- PROFILE ----------
export function Profile({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const [name, setName] = useState("Priya Sharma");
  const [email, setEmail] = useState("priya.sharma@example.in");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [prefs, setPrefs] = useState({ emailAlerts: true, smsAlerts: false, weeklyReport: true, threatAlerts: true });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("fraudshield:profile");
      if (raw) {
        const p = JSON.parse(raw);
        if (p.name) setName(p.name);
        if (p.email) setEmail(p.email);
        if (p.phone) setPhone(p.phone);
        if (p.prefs) setPrefs(p.prefs);
      }
    } catch { /* ignore */ }
  }, []);

  function save() {
    localStorage.setItem("fraudshield:profile", JSON.stringify({ name, email, phone, prefs, lang }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="animate-fade-up">
      <SectionHeader eyebrow="Account · Preferences" title="Profile & Settings" sub="Your profile stays on this device for the demo. Language choice instantly translates navigation and dashboard greetings." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-3xl bg-white p-5 card-shadow">
          <div className="flex items-center gap-4">
            <span className="font-display grid h-16 w-16 place-items-center rounded-3xl bg-[#174B37] text-2xl font-bold text-[#BB9B78]">{name.split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase()}</span>
            <div>
              <p className="font-display text-[19px] font-semibold">{name}</p>
              <p className="text-[12.5px] text-[#8F9B92]">{email}</p>
              <span className="mt-1 inline-block rounded-full bg-[#174B37]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#174B37]">✓ Verified demo account</span>
            </div>
          </div>
          <div className="mt-4 grid gap-3">
            <div>
              <label className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Full name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] px-4 py-3 text-[14px] font-medium focus:border-[#174B37]" />
            </div>
            <div>
              <label className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] px-4 py-3 text-[14px] font-medium focus:border-[#174B37]" />
            </div>
            <div>
              <label className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Phone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5 w-full rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] px-4 py-3 text-[14px] font-medium focus:border-[#174B37]" />
            </div>
            <button onClick={save} className="rounded-2xl bg-[#174B37] py-3 text-[14px] font-extrabold text-white hover:bg-[#133023]">{saved ? "✓ Saved!" : "Save profile"}</button>
          </div>
        </div>
        <div className="space-y-5">
          <div className="rounded-3xl bg-white p-5 card-shadow">
            <p className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">🌐 Language · ಭಾಷೆ · भाषा · భాష</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {LANGUAGES.map((l) => (
                <button key={l.code} onClick={() => setLang(l.code)} className={`rounded-2xl border-2 p-3 text-left transition ${lang === l.code ? "border-[#174B37] bg-[#174B37]/[.06]" : "border-[#F6ECDF] bg-[#FDF6EE] hover:border-[#BB9B78]"}`}>
                  <p className="text-[13.5px] font-extrabold">{l.native}</p>
                  <p className="text-[11.5px] text-[#8F9B92]">{l.label}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-white p-5 card-shadow">
            <p className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">🔔 Notification preferences</p>
            <div className="mt-3 space-y-2">
              {[["emailAlerts", "Email alerts", "High-risk results & weekly tips"], ["smsAlerts", "SMS alerts", "Critical threat warnings"], ["weeklyReport", "Weekly safety report", "Your scan summary every Monday"], ["threatAlerts", "New scam warnings", "Fresh fraud patterns in India"]].map(([key, title, sub]) => (
                <button key={key} onClick={() => setPrefs((p) => ({ ...p, [key]: !p[key as keyof typeof p] }))} className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[#FDF6EE] p-3 text-left">
                  <span><span className="block text-[13.5px] font-bold">{title}</span><span className="block text-[12px] text-[#8F9B92]">{sub}</span></span>
                  <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${prefs[key as keyof typeof prefs] ? "bg-[#174B37]" : "bg-[#8F9B92]/40"}`}>
                    <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${prefs[key as keyof typeof prefs] ? "left-6" : "left-1"}`} />
                  </span>
                </button>
              ))}
            </div>
            <button onClick={save} className="mt-3 w-full rounded-2xl border border-[#174B37] py-2.5 text-[13.5px] font-bold text-[#174B37] hover:bg-[#174B37] hover:text-white">{saved ? "✓ Preferences saved" : "Save preferences"}</button>
          </div>
          <div className="rounded-3xl bg-[#133023] p-5 text-white">
            <p className="text-[13px] font-extrabold">🔒 Security & privacy</p>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed text-white/75">
              <li>• No API keys or secrets are stored in frontend code.</li>
              <li>• We never ask for passwords, OTPs, ATM PINs or UPI PINs.</li>
              <li>• Scan text is sent to the detection API only for analysis.</li>
              <li>• Schema is ready for real user accounts (see Database note).</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
