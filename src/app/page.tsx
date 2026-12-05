"use client";

import { useCallback, useEffect, useState } from "react";
import { Dashboard, History, Evidence, Learning, Profile, RiskAssessment, type ScanRow } from "@/components/sections";
import { MessageScanner, UrlScanner, UpiChecker, VoiceAnalyzer } from "@/components/scanners";
import { t, type Lang } from "@/lib/translations";
import { FLASK_API_URL } from "@/lib/fraud-api";

type Tab = "dashboard" | "message" | "url" | "upi" | "voice" | "risk" | "history" | "evidence" | "learn" | "profile";

const NAV: { id: Tab; icon: string; labelKey: string }[] = [
  { id: "dashboard", icon: "🏠", labelKey: "dashboard" },
  { id: "message", icon: "💬", labelKey: "messageDetector" },
  { id: "url", icon: "🔗", labelKey: "urlScanner" },
  { id: "upi", icon: "💳", labelKey: "upiChecker" },
  { id: "voice", icon: "🎧", labelKey: "voiceAnalyzer" },
  { id: "risk", icon: "📋", labelKey: "riskAssessment" },
  { id: "history", icon: "🕘", labelKey: "history" },
  { id: "evidence", icon: "🧾", labelKey: "evidence" },
  { id: "learn", icon: "📚", labelKey: "learning" },
  { id: "profile", icon: "👤", labelKey: "profile" },
];

export default function FraudShieldApp() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [lang, setLang] = useState<Lang>("en");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scans, setScans] = useState<ScanRow[]>([]);
  const [stats, setStats] = useState({ total: 0, threats: 0, safe: 0, byType: [] as { type: string; count: number }[] });
  const [apiStatus, setApiStatus] = useState<"checking" | "live" | "down">("checking");

  const loadData = useCallback(async () => {
    try {
      const [sRes, hRes] = await Promise.all([
        fetch("/api/stats").then((r) => r.json()).catch(() => null),
        fetch("/api/scans?limit=50").then((r) => r.json()).catch(() => null),
      ]);
      if (sRes) setStats({ total: sRes.total ?? 0, threats: sRes.threats ?? 0, safe: sRes.safe ?? 0, byType: sRes.byType ?? [] });
      if (hRes?.scans) setScans(hRes.scans);
    } catch { /* ignore */ }
  }, []);

  const checkApi = useCallback(async () => {
    setApiStatus("checking");
    try {
      const ctrl = new AbortController();
      const to = setTimeout(() => ctrl.abort(), 12000);
      // A GET to the analyze endpoint returns 405 on Flask if alive — any HTTP response means the host is up.
      // We try the root first, then fall back to our proxy health.
      let live = false;
      try {
        const r = await fetch(FLASK_API_URL, { method: "GET", signal: ctrl.signal });
        live = r.status < 600; // any HTTP status = host reachable
      } catch {
        try {
          const r2 = await fetch("/api/analyze", { signal: ctrl.signal });
          live = r2.ok;
        } catch {
          live = false;
        }
      }
      clearTimeout(to);
      setApiStatus(live ? "live" : "down");
    } catch {
      setApiStatus("down");
    }
  }, []);

  useEffect(() => {
    const savedLang = localStorage.getItem("fraudshield:lang") as Lang | null;
    if (savedLang && ["en", "kn", "hi", "te"].includes(savedLang)) setLang(savedLang);
    loadData();
    checkApi();
    const onSaved = () => {
      loadData();
    };
    window.addEventListener("fraudshield:scan-saved", onSaved);
    return () => window.removeEventListener("fraudshield:scan-saved", onSaved);
  }, [loadData, checkApi]);

  function changeLang(l: Lang) {
    setLang(l);
    localStorage.setItem("fraudshield:lang", l);
  }

  function go(id: string) {
    setTab(id as Tab);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const activeLabel = NAV.find((n) => n.id === tab);

  return (
    <div className="min-h-screen bg-[#FDF6EE]">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-[#BB9B78]/25 bg-[#FDF6EE]/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-3 sm:px-6">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="grid h-10 w-10 place-items-center rounded-2xl bg-white text-lg card-shadow lg:hidden" aria-label="Menu">
            {mobileOpen ? "✕" : "☰"}
          </button>
          <button onClick={() => go("dashboard")} className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#174B37] text-xl text-white">🛡️</span>
            <span className="text-left">
              <span className="font-display block text-[18px] font-bold leading-none text-[#133023]">FraudShield</span>
              <span className="block text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#8F9B92]">Banking Security</span>
            </span>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <span className={`hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-extrabold sm:inline-flex ${apiStatus === "live" ? "bg-[#174B37]/10 text-[#174B37]" : apiStatus === "down" ? "bg-[#7A2E1F]/10 text-[#7A2E1F]" : "bg-[#BB9B78]/20 text-[#6F4E37]"}`}>
              <span className={`h-2 w-2 rounded-full ${apiStatus === "live" ? "bg-emerald-500" : apiStatus === "down" ? "bg-red-500" : "bg-[#BB9B78]"} animate-pulse-soft`} />
              {apiStatus === "live" ? "API LIVE" : apiStatus === "down" ? "API WAKING…" : "CHECKING…"}
            </span>
            <button onClick={checkApi} title="Recheck detection service" className="grid h-9 w-9 place-items-center rounded-full bg-white text-[15px] card-shadow hover:bg-[#F6ECDF]">↻</button>
            <button onClick={() => go("profile")} className="font-display grid h-10 w-10 place-items-center rounded-2xl bg-[#133023] text-[14px] font-bold text-[#BB9B78]">PS</button>
          </div>
        </div>
        {/* mobile nav drawer */}
        {mobileOpen && (
          <nav className="border-t border-[#BB9B78]/20 bg-[#FDF6EE] px-4 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-2">
              {NAV.map((n) => (
                <button key={n.id} onClick={() => go(n.id)} className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 text-left text-[13px] font-bold ${tab === n.id ? "bg-[#174B37] text-white" : "bg-white text-[#133023] card-shadow"}`}>
                  <span>{n.icon}</span> {t(lang, n.labelKey)}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>

      <div className="mx-auto flex max-w-[1280px] gap-6 px-4 py-6 sm:px-6">
        {/* Sidebar desktop */}
        <aside className="sticky top-[76px] hidden h-fit w-[248px] shrink-0 overflow-hidden rounded-3xl bg-[#133023] p-3.5 text-white card-shadow-lg lg:block">
          <p className="px-2.5 pb-2 pt-1 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-[#BB9B78]">Protect & Learn</p>
          <nav className="space-y-1">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-[13.5px] font-bold transition ${tab === n.id ? "bg-[#BB9B78] text-[#133023]" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
              >
                <span className="text-[17px]">{n.icon}</span>
                {t(lang, n.labelKey)}
                {n.id === "history" && scans.length > 0 && (
                  <span className="ml-auto rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-extrabold">{scans.length}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="mt-3 rounded-2xl bg-white/[0.07] p-3.5">
            <p className="text-[12.5px] font-extrabold text-[#BB9B78]">🚨 Suspect fraud?</p>
            <p className="mt-1 text-[12px] leading-relaxed text-white/70">Call <strong className="text-white">1930</strong> immediately, then file at <strong className="text-white">cybercrime.gov.in</strong></p>
            <button onClick={() => go("evidence")} className="mt-2.5 w-full rounded-xl bg-white/10 py-2 text-[12px] font-bold text-white hover:bg-white/20">Save evidence →</button>
          </div>
          <p className="px-2.5 pb-1 pt-3 text-[10.5px] leading-relaxed text-white/40">Flask API: fraudshield-api-vruc.onrender.com · v1.0 hackathon build</p>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1">
          <div className="mb-4 flex items-center gap-2 text-[12px] font-semibold text-[#8F9B92]">
            <button onClick={() => go("dashboard")} className="hover:text-[#174B37]">Home</button>
            <span>/</span>
            <span className="text-[#133023]">{activeLabel ? t(lang, activeLabel.labelKey) : ""}</span>
          </div>

          {tab === "dashboard" && <Dashboard go={go} lang={lang} stats={stats} scans={scans} apiStatus={apiStatus} />}
          {tab === "message" && <MessageScanner />}
          {tab === "url" && <UrlScanner />}
          {tab === "upi" && <UpiChecker />}
          {tab === "voice" && <VoiceAnalyzer />}
          {tab === "risk" && <RiskAssessment onSaved={loadData} />}
          {tab === "history" && <History scans={scans} reload={loadData} />}
          {tab === "evidence" && <Evidence />}
          {tab === "learn" && <Learning go={go} />}
          {tab === "profile" && <Profile lang={lang} setLang={changeLang} />}

          {/* Footer */}
          <footer className="mt-8 overflow-hidden rounded-3xl bg-white card-shadow">
            <div className="grid gap-4 p-5 sm:grid-cols-3">
              <div>
                <p className="flex items-center gap-2 font-display text-[16px] font-bold"><span className="grid h-8 w-8 place-items-center rounded-xl bg-[#174B37] text-[16px]">🛡️</span> FraudShield</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-[#8F9B92]">AI-powered banking fraud awareness & detection. Built for a college hackathon — educational guidance, not a bank or legal advice.</p>
              </div>
              <div className="text-[12.5px]">
                <p className="font-extrabold text-[#133023]">Report fraud in India</p>
                <p className="mt-1 text-[#5c6f64]">📞 Helpline: <strong>1930</strong> (24×7)<br />🌐 <strong>cybercrime.gov.in</strong><br />🏦 Also call your bank&apos;s fraud cell</p>
              </div>
              <div className="text-[12.5px]">
                <p className="font-extrabold text-[#133023]">Safety first</p>
                <p className="mt-1 leading-relaxed text-[#5c6f64]">Never share OTP · UPI PIN · ATM PIN · CVV · passwords. Detection API: <span className="font-mono text-[11px]">fraudshield-api-vruc.onrender.com</span></p>
              </div>
            </div>
            <div className="bg-[#133023] px-5 py-3 text-center text-[11.5px] font-semibold text-white/60">© 2026 FraudShield · Stay alert, stay safe · Cream / Forest / Gold identity</div>
          </footer>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="sticky bottom-0 z-40 border-t border-[#BB9B78]/25 bg-[#FDF6EE]/95 px-2 py-2 backdrop-blur lg:hidden">
        <div className="custom-scroll flex gap-1.5 overflow-x-auto">
          {NAV.slice(0, 6).map((n) => (
            <button key={n.id} onClick={() => go(n.id)} className={`flex shrink-0 flex-col items-center gap-0.5 rounded-2xl px-3.5 py-1.5 text-[10.5px] font-extrabold ${tab === n.id ? "bg-[#174B37] text-white" : "text-[#6F4E37]"}`}>
              <span className="text-[17px]">{n.icon}</span>{t(lang, n.labelKey).split(" ")[0]}
            </button>
          ))}
          <button onClick={() => go("learn")} className={`flex shrink-0 flex-col items-center gap-0.5 rounded-2xl px-3.5 py-1.5 text-[10.5px] font-extrabold ${tab === "learn" ? "bg-[#174B37] text-white" : "text-[#6F4E37]"}`}><span className="text-[17px]">📚</span>Learn</button>
          <button onClick={() => go("profile")} className={`flex shrink-0 flex-col items-center gap-0.5 rounded-2xl px-3.5 py-1.5 text-[10.5px] font-extrabold ${tab === "profile" ? "bg-[#174B37] text-white" : "text-[#6F4E37]"}`}><span className="text-[17px]">👤</span>Profile</button>
        </div>
      </nav>
    </div>
  );
}
