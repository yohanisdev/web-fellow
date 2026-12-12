import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hasAdminSession } from "@/lib/auth";
import { validateBsStudyInput } from "@/lib/bs-study";
import { Prisma } from "@prisma/client";

interface Params { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: Params) {
  if (!(await hasAdminSession(request))) return NextResponse.json({ error: "Administrator sign-in required." }, { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json();
    const current = await prisma.bsStudyCard.findUnique({ where: { id } });
    if (!current) return NextResponse.json({ error: "BS Study card not found." }, { status: 404 });
    if (typeof body.isPublished === "boolean" && Object.keys(body).length === 1) {
      const card = await prisma.bsStudyCard.update({ where: { id }, data: { isPublished: body.isPublished } });
      return NextResponse.json(card);
    }
    const result = validateBsStudyInput({ ...body, imageUrl: body.imageUrl || current.imageUrl });
    if (!result.data) return NextResponse.json({ error: result.error }, { status: 400 });
    const card = await prisma.bsStudyCard.update({ where: { id }, data: { ...result.data, subtopics: result.data.subtopics as unknown as Prisma.InputJsonValue, ...(typeof body.isPublished === "boolean" ? { isPublished: body.isPublished } : {}) } });
    return NextResponse.json(card);
  } catch (error) {
    console.error("BS Study card update failed:", error);
    return NextResponse.json({ error: "Could not update the BS Study card." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  if (!(await hasAdminSession(request))) return NextResponse.json({ error: "Administrator sign-in required." }, { status: 401 });
  try {
    const { id } = await params;
    await prisma.bsStudyCard.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("BS Study card deletion failed:", error);
    return NextResponse.json({ error: "Could not delete the BS Study card." }, { status: 500 });
  }
}
