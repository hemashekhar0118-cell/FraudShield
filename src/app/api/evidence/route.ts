import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { evidenceItems } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

function makeRef() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `FS-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export async function GET() {
  try {
    const rows = await db.select().from(evidenceItems).orderBy(desc(evidenceItems.createdAt)).limit(100);
    return NextResponse.json({ evidence: rows });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not load evidence." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const category = String(body.category ?? "general").trim() || "general";
    const incidentDate = String(body.incidentDate ?? "").trim();

    if (!title || !description) {
      return NextResponse.json({ error: "Title and incident description are required." }, { status: 400 });
    }
    if (title.length > 120) return NextResponse.json({ error: "Title is too long (max 120 characters)." }, { status: 400 });
    if (description.length > 4000) return NextResponse.json({ error: "Description is too long (max 4000 characters)." }, { status: 400 });

    // Safety: refuse sensitive-looking content
    const combined = `${title} ${description}`;
    if (/(upi\s*pin|atm\s*pin|\botp\b.{0,12}\d{4,8}|\b\d{4,8}\b.{0,12}\botp\b)/i.test(combined)) {
      return NextResponse.json({ error: "Do not store OTPs or PINs as evidence. Remove them and save again." }, { status: 400 });
    }
    if (/(password|passwd).{0,8}[:=]/i.test(combined)) {
      return NextResponse.json({ error: "Do not store passwords as evidence. Remove them and save again." }, { status: 400 });
    }

    const ref = makeRef();
    const inserted = await db
      .insert(evidenceItems)
      .values({ title: title.slice(0, 120), category, incidentDate, description, referenceId: ref })
      .returning();
    return NextResponse.json({ ok: true, item: inserted[0] });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not save evidence." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
    await db.delete(evidenceItems).where(eq(evidenceItems.id, Number(id)));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not delete evidence." }, { status: 500 });
  }
}
