"use client";

import { useState } from "react";
import { analyzeViaProxy, preliminaryUrlChecks, validateUrlFormat, type ScanType } from "@/lib/fraud-api";
import { LoadingDots, PrivacyNote, ResultPanel, SampleChips, SectionHeader } from "./ui";

interface ScanResult {
  risk: string;
  score: number;
  indicators: string[];
  message: string;
}

function useAnalyzer(type: ScanType) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);

  async function analyze(customText?: string) {
    const text = (customText ?? input).trim();
    if (!text) {
      setError("Please paste the suspicious content first.");
      return null;
    }
    if (text.length > 5000) {
      setError("Input is too long — please keep it under 5000 characters.");
      return null;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const r = await analyzeViaProxy(text, type);
      const out = { risk: r.risk, score: r.score, indicators: r.indicators, message: r.message };
      setResult(out);
      window.dispatchEvent(new CustomEvent("fraudshield:scan-saved"));
      return out;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed. Please try again.");
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { input, setInput, loading, error, result, analyze, setError };
}

// ---------------- MESSAGE ----------------
export function MessageScanner() {
  const a = useAnalyzer("message");
  return (
    <div className="animate-fade-up">
      <SectionHeader
        eyebrow="Tool 01 · Text analysis"
        title="Message Scam Detector"
        sub="Paste any suspicious SMS, WhatsApp message or email. The live FraudShield detection service returns a risk level, score, warning indicators and safety advice."
      />
      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <div className="rounded-3xl bg-white p-5 card-shadow">
          <label className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Suspicious message</label>
          <textarea
            value={a.input}
            onChange={(e) => a.setInput(e.target.value)}
            rows={8}
            placeholder={"Example:\nDear customer, your SBI account will be BLOCKED today. Update KYC immediately: http://sbi-kyc-verify.xyz — share OTP 482910 to confirm."}
            className="mt-2 w-full resize-y rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] p-4 text-[14px] leading-relaxed placeholder:text-[#8F9B92]/80 focus:border-[#174B37] focus:ring-2 focus:ring-[#174B37]/15"
          />
          <div className="mt-2 flex items-center justify-between text-[11.5px] font-semibold text-[#8F9B92]">
            <span>{a.input.length}/5000 characters</span>
            <span>Supports SMS · WhatsApp · Email</span>
          </div>
          <div className="mt-3">
            <SampleChips
              onPick={(s) => a.setInput(s)}
              samples={[
                "Your account will be blocked! Verify KYC now at http://sbi-kyc-update.xyz and share OTP 774120",
                "Congratulations! You won ₹50,000 lottery. Pay ₹499 processing fee on this UPI ID to claim: prize@okhdfc",
                "Hi, this is SBI customer care. Your card is blocked. Please share the OTP you just received to unblock.",
              ]}
            />
          </div>
          <button
            onClick={() => a.analyze()}
            disabled={a.loading}
            className="mt-4 w-full rounded-2xl bg-[#174B37] py-3.5 text-[15px] font-extrabold text-white transition hover:bg-[#133023] disabled:cursor-wait disabled:opacity-70"
          >
            {a.loading ? "Analyzing with detection service…" : "🔍 Analyze Message"}
          </button>
          <div className="mt-3">
            <PrivacyNote />
          </div>
        </div>
        <div className="space-y-4">
          {a.loading && <LoadingDots label="Scanning message for scam patterns…" />}
          {a.error && (
            <div className="rounded-2xl border border-red-200 bg-[#FFF1EC] p-4 text-[13.5px] font-semibold text-[#7A2E1F]">
              ⚠️ {a.error}
              <button onClick={() => a.analyze()} className="ml-2 underline">Retry</button>
            </div>
          )}
          {a.result && (
            <ResultPanel risk={a.result.risk} score={a.result.score} indicators={a.result.indicators} advice={a.result.message}
              extra={
                <div className="mt-3 rounded-2xl bg-[#133023] p-3.5 text-[12.5px] leading-relaxed text-white/90">
                  <strong>What to do next:</strong> Do not reply or click. Block the sender, report to <strong>1930</strong> or{" "}
                  <strong>cybercrime.gov.in</strong>, and warn family members who may get the same message.
                </div>
              }
            />
          )}
          {!a.result && !a.loading && !a.error && (
            <div className="grid place-items-center rounded-3xl border-2 border-dashed border-[#BB9B78]/50 bg-white/60 p-10 text-center">
              <div className="text-4xl">🛡️</div>
              <p className="mt-2 font-display text-lg font-semibold">Ready to protect you</p>
              <p className="mt-1 max-w-xs text-[13px] text-[#8F9B92]">Paste a message on the left and press Analyze. Real results come from the live Flask detection API — never hardcoded.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------- URL ----------------
export function UrlScanner() {
  const a = useAnalyzer("url");
  const [formatError, setFormatError] = useState<string | null>(null);
  const localChecks = a.input.trim() ? preliminaryUrlChecks(a.input.trim()) : [];

  async function handle() {
    const v = validateUrlFormat(a.input);
    if (!v.valid) {
      setFormatError(v.error!);
      a.setError(null);
      return;
    }
    setFormatError(null);
    await a.analyze();
  }

  return (
    <div className="animate-fade-up">
      <SectionHeader
        eyebrow="Tool 02 · Link safety"
        title="URL Scanner"
        sub="Validate link format, see instant rule-based warning signs, and get an AI-assisted risk assessment from the live detection service."
      />
      <div className="rounded-3xl border border-[#BB9B78]/40 bg-[#FFF9F0] p-4 text-[13px] leading-relaxed text-[#6F4E37]">
        <strong>⚠️ Important limitation:</strong> The instant checks below are basic pattern checks only — they{" "}
        <u>do not verify live website reputation</u>, blacklists or the actual content of the site. Always verify the sender
        through an independent channel before logging in or paying.
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <div className="rounded-3xl bg-white p-5 card-shadow">
          <label className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Suspicious URL</label>
          <input
            value={a.input}
            onChange={(e) => a.setInput(e.target.value)}
            placeholder="https://example-bank-secure-login.xyz/verify"
            className="mt-2 w-full rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] p-4 text-[14px] font-medium placeholder:text-[#8F9B92]/80 focus:border-[#174B37] focus:ring-2 focus:ring-[#174B37]/15"
          />
          {formatError && <p className="mt-2 rounded-xl bg-[#FFF1EC] px-3 py-2 text-[12.5px] font-bold text-[#7A2E1F]">⚠️ {formatError}</p>}
          <div className="mt-3">
            <SampleChips
              onPick={(s) => { a.setInput(s); setFormatError(null); }}
              samples={[
                "http://sbi-kyc-verify.xyz/login?session=88312",
                "https://bit.ly/3xRefundClaim",
                "https://www.onlinesbi.sbi",
              ]}
            />
          </div>
          <button
            onClick={handle}
            disabled={a.loading}
            className="mt-4 w-full rounded-2xl bg-[#174B37] py-3.5 text-[15px] font-extrabold text-white transition hover:bg-[#133023] disabled:opacity-70"
          >
            {a.loading ? "Scanning URL…" : "🔗 Scan URL"}
          </button>
          <div className="mt-3"><PrivacyNote text="Only the link text is analyzed — we never ask you to log in, and never enter banking passwords on scanned pages." /></div>

          {localChecks.length > 0 && (
            <div className="mt-4 rounded-2xl border border-[#F6ECDF] bg-[#FDF6EE] p-4">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#6F4E37]">
                Instant basic checks (rule-based · not AI predictions)
              </p>
              <ul className="mt-2 space-y-2">
                {localChecks.map((c, i) => (
                  <li key={i} className="flex gap-2.5 rounded-xl bg-white p-2.5 text-[12.5px] leading-snug card-shadow">
                    <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[13px] ${c.level === "pass" ? "bg-[#174B37]/10" : c.level === "warn" ? "bg-[#FFE9B8]" : "bg-[#FFD9C9]"}`}>
                      {c.level === "pass" ? "✓" : c.level === "warn" ? "!" : "✕"}
                    </span>
                    <span><strong className="font-bold">{c.label}.</strong> <span className="text-[#5c6f64]">{c.detail}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="space-y-4">
          {a.loading && <LoadingDots label="Requesting URL risk assessment…" />}
          {a.error && (
            <div className="rounded-2xl border border-red-200 bg-[#FFF1EC] p-4 text-[13.5px] font-semibold text-[#7A2E1F]">
              ⚠️ {a.error} <button onClick={handle} className="ml-1 underline">Retry</button>
            </div>
          )}
          {a.result && (
            <ResultPanel risk={a.result.risk} score={a.result.score} indicators={a.result.indicators} advice={a.result.message}
              extra={<p className="mt-3 text-[11.5px] leading-relaxed text-[#8F9B92]">Reminder: this assessment combines basic checks + the detection service. It does not browse the site or check live blacklists. When in doubt, type your bank&apos;s address manually.</p>}
            />
          )}
          {!a.result && !a.loading && !a.error && (
            <div className="grid place-items-center rounded-3xl border-2 border-dashed border-[#BB9B78]/50 bg-white/60 p-10 text-center">
              <div className="text-4xl">🔗</div>
              <p className="mt-2 font-display text-lg font-semibold">Paste a link to begin</p>
              <p className="mt-1 max-w-xs text-[13px] text-[#8F9B92]">We&apos;ll validate its format, flag obvious tricks, and fetch a live risk assessment.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------- UPI ----------------
export function UpiChecker() {
  const a = useAnalyzer("upi");
  return (
    <div className="animate-fade-up">
      <SectionHeader
        eyebrow="Tool 03 · Payments"
        title="UPI Safety Checker"
        sub="Paste any UPI collect request, QR-payment message or cashback offer. We flag requests for PINs, OTPs and urgent transfers."
      />
      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <div className="rounded-3xl bg-white p-5 card-shadow">
          <div className="rounded-2xl bg-[#133023] p-4 text-white">
            <p className="text-[12px] font-bold uppercase tracking-widest text-[#BB9B78]">Golden rule of UPI</p>
            <p className="font-display mt-1 text-[17px] font-semibold leading-snug">You need a PIN only to SEND money — never to RECEIVE it.</p>
          </div>
          <label className="mt-4 block text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">UPI message / request</label>
          <textarea
            value={a.input}
            onChange={(e) => a.setInput(e.target.value)}
            rows={7}
            placeholder={"Example:\nPhonePe: You have received ₹4,999 cashback! Approve collect request from cashback@okhdfc and enter UPI PIN within 10 mins or it expires."}
            className="mt-2 w-full rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] p-4 text-[14px] leading-relaxed placeholder:text-[#8F9B92]/80 focus:border-[#174B37] focus:ring-2 focus:ring-[#174B37]/15"
          />
          <div className="mt-3">
            <SampleChips
              onPick={(s) => a.setInput(s)}
              samples={[
                "GPay collect request ₹9,999 from refund@okaxis. Enter UPI PIN to receive your refund urgently!",
                "Scan this QR to receive ₹2,000 lottery prize. Share OTP 551122 to verify your account.",
                "Hi, I'm from the Army, I want to buy your sofa. I'll send advance — just approve my ₹1 collect request first.",
              ]}
            />
          </div>
          <button onClick={() => a.analyze()} disabled={a.loading} className="mt-4 w-full rounded-2xl bg-[#6F4E37] py-3.5 text-[15px] font-extrabold text-white transition hover:bg-[#133023] disabled:opacity-70">
            {a.loading ? "Checking UPI request…" : "💳 Check UPI Safety"}
          </button>
          <div className="mt-3"><PrivacyNote text="Never enter your real UPI PIN, OTP or CVV here. This checker only reads the message text — it never moves money." /></div>
        </div>
        <div className="space-y-4">
          {a.loading && <LoadingDots label="Analyzing UPI warning signs…" />}
          {a.error && <div className="rounded-2xl bg-[#FFF1EC] p-4 text-[13.5px] font-semibold text-[#7A2E1F]">⚠️ {a.error} <button onClick={() => a.analyze()} className="underline">Retry</button></div>}
          {a.result && (
            <ResultPanel risk={a.result.risk} score={a.result.score} indicators={a.result.indicators} advice={a.result.message}
              extra={
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {[
                    ["🚫", "Decline unknown collects"],
                    ["📵", "Never share UPI PIN/OTP"],
                    ["☎️", "Verify on a fresh call"],
                  ].map(([icon, label]) => (
                    <div key={label} className="rounded-2xl bg-[#F6ECDF]/80 p-3 text-center text-[12px] font-bold text-[#133023]">
                      <div className="text-xl">{icon}</div>{label}
                    </div>
                  ))}
                </div>
              }
            />
          )}
          {!a.result && !a.loading && !a.error && (
            <div className="grid place-items-center rounded-3xl border-2 border-dashed border-[#BB9B78]/50 bg-white/60 p-10 text-center">
              <div className="text-4xl">💳</div>
              <p className="mt-2 font-display text-lg font-semibold">Verify before you approve</p>
              <p className="mt-1 max-w-xs text-[13px] text-[#8F9B92]">Any message asking for a PIN to &quot;receive&quot; money is fraud — paste it here to confirm.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------- VOICE ----------------
export function VoiceAnalyzer() {
  const a = useAnalyzer("voice");
  return (
    <div className="animate-fade-up">
      <SectionHeader
        eyebrow="Tool 04 · Call awareness"
        title="Voice Scam Analyzer"
        sub="Paste a transcript or summary of a suspicious call. We analyze the words for impersonation, urgency and OTP-theft tactics."
      />
      <div className="rounded-3xl border border-[#BB9B78]/40 bg-[#FFF9F0] p-4 text-[13px] leading-relaxed text-[#6F4E37]">
        <strong>🎙️ Honest scope:</strong> This tool analyzes <u>call transcripts you type or paste</u> — it does{" "}
        <u>not</u> process audio recordings or live calls, and does not claim to. For best results, write down what the caller
        said as accurately as you can.
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <div className="rounded-3xl bg-white p-5 card-shadow">
          <label className="text-[12px] font-extrabold uppercase tracking-widest text-[#6F4E37]">Call transcript</label>
          <textarea
            value={a.input}
            onChange={(e) => a.setInput(e.target.value)}
            rows={8}
            placeholder={"Example transcript:\nCaller: Hello, I'm calling from SBI head office. Your account will be frozen today. Please install AnyDesk so I can verify, and read the OTP you receive..."}
            className="mt-2 w-full rounded-2xl border border-[#BB9B78]/40 bg-[#FDF6EE] p-4 text-[14px] leading-relaxed placeholder:text-[#8F9B92]/80 focus:border-[#174B37] focus:ring-2 focus:ring-[#174B37]/15"
          />
          <div className="mt-3">
            <SampleChips
              onPick={(s) => a.setInput(s)}
              samples={[
                "Caller said he's from SBI head office, account will be frozen, asked to install AnyDesk and share OTP for verification.",
                "Caller said my son is in an accident and I must transfer ₹25,000 immediately to a UPI ID and not tell anyone.",
                "Caller offered a work-from-home job, asked me to pay ₹1,999 registration and share Aadhaar photo on WhatsApp.",
              ]}
            />
          </div>
          <button onClick={() => a.analyze()} disabled={a.loading} className="mt-4 w-full rounded-2xl bg-[#133023] py-3.5 text-[15px] font-extrabold text-white transition hover:bg-[#174B37] disabled:opacity-70">
            {a.loading ? "Analyzing transcript…" : "🎧 Analyze Transcript"}
          </button>
          <div className="mt-3"><PrivacyNote text="Type only what was said — never include your OTPs, PINs or passwords, even if the caller asked for them." /></div>
          <div className="mt-3 rounded-2xl bg-[#F6ECDF]/70 p-3.5 text-[12.5px] leading-relaxed text-[#133023]">
            <strong>💡 Tip for hackathon demo:</strong> pretend you just got the call, jot 3–4 lines of what they said, and run the analysis live — the audience loves seeing urgency + OTP-request flags fire.
          </div>
        </div>
        <div className="space-y-4">
          {a.loading && <LoadingDots label="Reading transcript for scam tactics…" />}
          {a.error && <div className="rounded-2xl bg-[#FFF1EC] p-4 text-[13.5px] font-semibold text-[#7A2E1F]">⚠️ {a.error} <button onClick={() => a.analyze()} className="underline">Retry</button></div>}
          {a.result && (
            <ResultPanel risk={a.result.risk} score={a.result.score} indicators={a.result.indicators} advice={a.result.message}
              extra={
                <div className="mt-3 rounded-2xl bg-[#133023] p-3.5 text-[12.5px] leading-relaxed text-white/90">
                  <strong>If this was a real call:</strong> hang up, block the number, never call back on the number they gave you — look up the official helpline independently — and report to <strong>1930</strong>.
                </div>
              }
            />
          )}
          {!a.result && !a.loading && !a.error && (
            <div className="grid place-items-center rounded-3xl border-2 border-dashed border-[#BB9B78]/50 bg-white/60 p-10 text-center">
              <div className="text-4xl">🎧</div>
              <p className="mt-2 font-display text-lg font-semibold">Describe the call</p>
              <p className="mt-1 max-w-xs text-[13px] text-[#8F9B92]">We&apos;ll flag impersonation, threats, OTP requests and remote-access tricks in the wording.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
