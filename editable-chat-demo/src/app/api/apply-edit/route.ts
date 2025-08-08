import { NextRequest, NextResponse } from "next/server";
import { applyEdit } from "@/server/actions";

export async function POST(req: NextRequest) {
  const body = await req.json();
  await applyEdit(body);
  return NextResponse.json({ ok: true });
}
