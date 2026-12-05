import { NextResponse } from "next/server";
import { db } from "@/db";
import { scans } from "@/db/schema";
import { sql } from "drizzle-orm";

export async function GET() {
  try {
    const totalRes = await db.execute(sql`SELECT COUNT(*)::int AS c FROM scans`);
    const highRes = await db.execute(sql`SELECT COUNT(*)::int AS c FROM scans WHERE risk='high'`);
    const lowRes = await db.execute(sql`SELECT COUNT(*)::int AS c FROM scans WHERE risk='low'`);
    const byType = await db.execute(sql`SELECT scan_type AS type, COUNT(*)::int AS c FROM scans GROUP BY scan_type`);

    const getCount = (r: unknown): number => {
      const rows = (r as { rows?: { c?: number }[] })?.rows;
      return rows?.[0]?.c ?? 0;
    };

    return NextResponse.json({
      total: getCount(totalRes),
      threats: getCount(highRes),
      safe: getCount(lowRes),
      byType: ((byType as { rows?: { type?: string; c?: number }[] })?.rows ?? []).map((x) => ({
        type: x.type ?? "unknown",
        count: x.c ?? 0,
      })),
      note: "Counts reflect checks run on this device database — not live security measurements.",
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ total: 0, threats: 0, safe: 0, byType: [] });
  }
}
