import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { scans } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 50) || 50));
    const rows = type
      ? await db.select().from(scans).where(eq(scans.scanType, type)).orderBy(desc(scans.createdAt)).limit(limit)
      : await db.select().from(scans).orderBy(desc(scans.createdAt)).limit(limit);
    return NextResponse.json({ scans: rows });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not load scan history." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const scanType = String(body.scanType ?? body.type ?? "risk").slice(0, 20) || "risk";
    const inputText = String(body.inputText ?? body.text ?? "").slice(0, 2000) || "Risk assessment";
    const risk = ["low", "medium", "high"].includes(String(body.risk)) ? String(body.risk) : "medium";
    const score = Math.max(0, Math.min(100, Number(body.score) || 0));
    const indicators = Array.isArray(body.indicators) ? body.indicators.map(String).slice(0, 20) : [];
    const advice = String(body.advice ?? body.message ?? "").slice(0, 2000) || null;
    const inserted = await db.insert(scans).values({ scanType, inputText, risk, score, indicators, advice }).returning();
    return NextResponse.json({ ok: true, scan: inserted[0] });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not save scan." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const clearAll = searchParams.get("clear") === "all";
    if (clearAll) {
      await db.execute(sql`DELETE FROM scans`);
      return NextResponse.json({ ok: true });
    }
    if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
    await db.delete(scans).where(eq(scans.id, Number(id)));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not delete scan." }, { status: 500 });
  }
}
