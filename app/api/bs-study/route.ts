import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hasAdminSession } from "@/lib/auth";
import { validateBsStudyInput } from "@/lib/bs-study";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  const all = new URL(request.url).searchParams.get("all") === "true";
  if (all && !(await hasAdminSession(request))) {
    return NextResponse.json({ error: "Administrator sign-in required." }, { status: 401 });
  }
  try {
    const cards = await prisma.bsStudyCard.findMany({
      where: all ? undefined : { isPublished: true },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json(cards);
  } catch (error) {
    console.error("BS Study retrieval failed:", error);
    return NextResponse.json({ error: "Could not load BS Study cards. Check that the BS Study database migration has been applied." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await hasAdminSession(request))) return NextResponse.json({ error: "Administrator sign-in required." }, { status: 401 });
  try {
    const result = validateBsStudyInput(await request.json());
    if (!result.data) return NextResponse.json({ error: result.error }, { status: 400 });
    const card = await prisma.bsStudyCard.create({ data: { ...result.data, subtopics: result.data.subtopics as unknown as Prisma.InputJsonValue } });
    return NextResponse.json(card, { status: 201 });
  } catch (error) {
    console.error("BS Study card creation failed:", error);
    return NextResponse.json({ error: "Could not publish the BS Study card." }, { status: 500 });
  }
}
