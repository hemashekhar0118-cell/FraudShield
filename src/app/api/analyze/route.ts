import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { scans } from "@/db/schema";

const FLASK_URL = "https://fraudshield-api-vruc.onrender.com/api/analyze";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const text = String(body.text ?? "").trim();
    const type = String(body.type ?? "message").trim().toLowerCase();

    if (!text) {
      return NextResponse.json({ error: "Please paste a message, URL or description to analyze." }, { status: 400 });
    }
    if (text.length > 5000) {
      return NextResponse.json({ error: "Input is too long (max 5000 characters)." }, { status: 400 });
    }
    const allowed = ["message", "url", "upi", "voice"];
    const safeType = allowed.includes(type) ? type : "message";

    // Call the existing Flask backend — do NOT replace this URL
    let flaskData: Record<string, unknown>;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 45000);
      const flaskRes = await fetch(FLASK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, type: safeType }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const rawText = await flaskRes.text();
      try {
        flaskData = JSON.parse(rawText);
      } catch {
        throw new Error("Detection service returned an unreadable response. Please retry.");
      }
      if (!flaskRes.ok) {
        const msg = (flaskData as Record<string, unknown>)?.error ?? (flaskData as Record<string, unknown>)?.message;
        throw new Error(typeof msg === "string" && msg ? msg : `Detection service error (${flaskRes.status}).`);
      }
    } catch (e: unknown) {
      if (e instanceof Error && (e.name === "AbortError" || e.message.includes("aborted"))) {
        return NextResponse.json(
          { error: "Detection service is waking up (cold start can take ~40s on free hosting). Please wait and retry." },
          { status: 504 }
        );
      }
      const msg = e instanceof Error ? e.message : "Could not reach detection service.";
      // Network-level failure
      if (msg.includes("fetch failed") || msg.includes("ECONN") || msg.includes("ENOTFOUND")) {
        return NextResponse.json(
          { error: "Could not reach the detection service. Check your internet and retry in a few seconds." },
          { status: 502 }
        );
      }
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    // Normalize Flask response to { risk, score, indicators, message }
    const rawRisk = String((flaskData as Record<string, unknown>).risk ?? (flaskData as Record<string, unknown>).label ?? "medium");
    const rawScore = (flaskData as Record<string, unknown>).score ?? (flaskData as Record<string, unknown>).risk_score;
    const rawIndicators = (flaskData as Record<string, unknown>).indicators ?? (flaskData as Record<string, unknown>).reasons ?? [];
    const rawMessage =
      (flaskData as Record<string, unknown>).message ??
      (flaskData as Record<string, unknown>).advice ??
      (flaskData as Record<string, unknown>).explanation ??
      "Review the indicators and follow the safety advice.";

    // Persist to history (best-effort — analysis must succeed even if DB write fails)
    try {
      const r = rawRisk.toLowerCase();
      const normRisk = r.includes("high") || r.includes("fraud") || r.includes("danger") || r.includes("scam") || r.includes("malicious")
        ? "high"
        : r.includes("medium") || r.includes("suspicious") || r.includes("moderate") || r.includes("warning")
          ? "medium"
          : r.includes("low") || r.includes("safe") || r.includes("legit") || r.includes("genuine")
            ? "low"
            : "medium";
      let n = typeof rawScore === "number" ? rawScore : Number(rawScore);
      if (!Number.isFinite(n)) n = normRisk === "high" ? 85 : normRisk === "medium" ? 55 : 15;
      if (n >= 0 && n <= 1) n = Math.round(n * 100);
      n = Math.max(0, Math.min(100, Math.round(n)));
      const inds = Array.isArray(rawIndicators) ? rawIndicators.map((x) => String(x)).slice(0, 20) : [];
      await db.insert(scans).values({
        scanType: safeType,
        inputText: text.slice(0, 2000),
        risk: normRisk,
        score: n,
        indicators: inds,
        advice: String(rawMessage).slice(0, 2000),
      });
    } catch {
      // ignore persistence errors
    }

    return NextResponse.json({
      risk: rawRisk,
      score: rawScore,
      indicators: Array.isArray(rawIndicators) ? rawIndicators : [],
      message: String(rawMessage),
      raw: flaskData,
    });
  } catch (err) {
    console.error("analyze proxy error", err);
    return NextResponse.json({ error: "Unexpected server error. Please try again." }, { status: 500 });
  }
}

export async function GET() {
  // Health / info about the upstream service
  return NextResponse.json({ upstream: FLASK_URL, types: ["message", "url", "upi", "voice"] });
}
