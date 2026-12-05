export const FLASK_API_URL = "https://fraudshield-api-vruc.onrender.com/api/analyze";

export type ScanType = "message" | "url" | "upi" | "voice";

export interface AnalyzeResponse {
  risk: string; // low | medium | high (backend may return Safe/Suspicious/Fraud etc - we normalize)
  score: number; // 0-100
  indicators: string[];
  message: string; // safety advice
  raw?: unknown;
}

export function normalizeRisk(rawRisk: string): "low" | "medium" | "high" {
  const r = (rawRisk || "").toLowerCase().trim();
  if (["high", "fraud", "danger", "critical", "scam", "malicious"].some((k) => r.includes(k))) return "high";
  if (["medium", "suspicious", "moderate", "warning", "caution", "maybe"].some((k) => r.includes(k))) return "medium";
  if (["low", "safe", "legit", "genuine", "clean"].some((k) => r.includes(k))) return "low";
  // fallback by keyword
  return "medium";
}

export function normalizeScore(raw: unknown, risk: string): number {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (Number.isFinite(n)) {
    if (n <= 1 && n >= 0) return Math.round(n * 100);
    return Math.max(0, Math.min(100, Math.round(n)));
  }
  if (risk === "high") return 85;
  if (risk === "medium") return 55;
  return 15;
}

export async function analyzeViaProxy(text: string, type: ScanType): Promise<AnalyzeResponse> {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, type }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Analysis failed (${res.status}). Please try again.`);
  }
  const risk = normalizeRisk(String(data.risk ?? "medium"));
  return {
    risk,
    score: normalizeScore(data.score, risk),
    indicators: Array.isArray(data.indicators) ? data.indicators.map(String) : [],
    message: String(data.message ?? data.advice ?? "Review the indicators below and stay cautious."),
    raw: data.raw ?? data,
  };
}

// ---------- Local preliminary URL checks (NOT AI, NOT live reputation) ----------
export interface UrlCheck {
  label: string;
  detail: string;
  level: "pass" | "warn" | "fail";
}

export function validateUrlFormat(value: string): { valid: boolean; error?: string } {
  const v = value.trim();
  if (!v) return { valid: false, error: "Please enter a URL to scan." };
  if (v.length > 2048) return { valid: false, error: "URL is too long. Please paste a shorter link." };
  if (/\s/.test(v)) return { valid: false, error: "URL should not contain spaces. Copy the link exactly." };
  try {
    const withProto = /^https?:\/\//i.test(v) ? v : `https://${v}`;
    const u = new URL(withProto);
    if (!u.hostname.includes(".")) return { valid: false, error: "That doesn't look like a valid domain (missing .com / .in etc.)." };
    return { valid: true };
  } catch {
    return { valid: false, error: "Invalid URL format. Example: https://example-bank.in/login" };
  }
}

export function preliminaryUrlChecks(rawUrl: string): UrlCheck[] {
  const v = rawUrl.trim();
  const withProto = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  let u: URL | null = null;
  try {
    u = new URL(withProto);
  } catch {
    return [];
  }
  const checks: UrlCheck[] = [];
  const host = u.hostname.toLowerCase();
  const full = withProto.toLowerCase();

  // HTTPS
  if (u.protocol === "https:") {
    checks.push({ label: "Uses HTTPS encryption", detail: "Connection is encrypted, but this alone does NOT mean the site is genuine. Scam sites also use HTTPS.", level: "pass" });
  } else {
    checks.push({ label: "Not using HTTPS", detail: "Site uses plain HTTP. Never enter banking details on a non-HTTPS page.", level: "fail" });
  }
  // IP address host
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes("[") || /^[0-9a-f:]+$/i.test(host.replace(/:/g, "")) && host.includes(":")) {
    checks.push({ label: "IP address instead of domain name", detail: "Legitimate banks use named domains, not raw IP addresses. Very suspicious.", level: "fail" });
  }
  // URL shortener
  if (/(bit\.ly|tinyurl|t\.co|goo\.gl|is\.gd|cutt\.ly|shorturl|surl|rebrand\.ly|adf\.ly)/.test(host)) {
    checks.push({ label: "Link shortener detected", detail: "Shortened links hide the real destination. Expand it before clicking.", level: "warn" });
  }
  // @ symbol
  if (withProto.includes("@")) {
    checks.push({ label: "Contains '@' symbol", detail: "Everything before @ is ignored by browsers — a classic phishing trick.", level: "fail" });
  }
  // Suspicious keywords
  const kw = ["verify", "suspend", "blocked", "kyc", "urgent", "lottery", "prize", "refund", "cashback", "free", "login-secure", "bank-secure", "update-now"];
  const hit = kw.filter((k) => full.includes(k));
  if (hit.length > 0) {
    checks.push({ label: `Urgency / lure words: ${hit.slice(0, 3).join(", ")}`, detail: "Scam links pressure you with KYC, prize or account-blocked language.", level: "warn" });
  }
  // Lookalike / punycode
  if (/xn--/.test(host) || /(bank|paytm|phonepe|gpay|sbi|hdfc|icici|axis|kotak).{0,4}(login|secure|verify|support|care)/.test(host) || host.split(".").length > 4) {
    checks.push({ label: "Possible lookalike domain", detail: "Extra words or subdomains around a bank name often indicate impersonation. Type the bank address manually.", level: "warn" });
  } else {
    checks.push({ label: "Domain structure looks standard", detail: "No obvious lookalike pattern found in this basic check. Still verify the sender independently.", level: "pass" });
  }
  // Length
  if (withProto.length > 120) {
    checks.push({ label: "Unusually long URL", detail: "Very long links can hide malicious paths. Copy it carefully and avoid clicking directly.", level: "warn" });
  }
  // Hyphens
  const hyphenCount = (host.match(/-/g) || []).length;
  if (hyphenCount >= 2) {
    checks.push({ label: "Multiple hyphens in domain", detail: "Domains like sbi-secure-login-support.com are often fake. Real banks use simple domains.", level: "warn" });
  }
  return checks;
}

export function containsSensitiveData(text: string): string | null {
  const t = text;
  // UPI PIN (4 or 6 digit) mentioned with PIN context
  if (/(upi\s*pin|atm\s*pin|\bpin\b.{0,10}\d{4,6}|\botp\b.{0,10}\d{4,6}|\b\d{4,6}\b.{0,10}\botp\b)/i.test(t)) {
    return "Your note appears to contain an OTP or PIN. Never store or share OTPs, UPI PINs or ATM PINs — please remove them before saving.";
  }
  if (/(password|passwd|pwd).{0,10}[:=].{1,20}/i.test(t)) {
    return "Your note appears to contain a password. Never store banking passwords here — please remove it before saving.";
  }
  if (/\b\d{12}\b/.test(t) && /aadhaar/i.test(t)) {
    return "Your note appears to contain an Aadhaar number. Avoid storing full identity numbers here.";
  }
  if (/\b\d{16}\b/.test(t) && /(card|debit|credit)/i.test(t)) {
    return "Your note appears to contain a card number. Never store full card numbers — please remove it.";
  }
  return null;
}
