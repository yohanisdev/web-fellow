import { prisma } from "@/lib/prisma";
import LogoAnima from "@/components/Logo-Anima";
import WelcomeSection from "@/components/WelcomeSection";
import BelongSection from "@/components/BelongSection";
import ProgramSection from "@/components/ProgramSection";
import AnnouncementFeed from "@/components/AnnouncementFeed";
import type { ProgramCardData } from "@/components/ProgramSection";
import BsStudySection, { type BsStudyCardData } from "@/components/bstady";

export const revalidate = 0;

export default async function HomePage() {
  const posts = await prisma.post.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { likes: true, comments: true } } },
  });

  let programs: ProgramCardData[] = [];
  let bsStudyCards: BsStudyCardData[] = [];
  try {
    programs = await prisma.program.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: { id: true, title: true, day: true, time: true, icon: true },
    });
  } catch (error) {
    // Keep the rest of the home page available until the programs migration is applied.
    console.error("Program schedule retrieval failed:", error);
  }

  try {
    bsStudyCards = await prisma.bsStudyCard.findMany({
      where: { isPublished: true },
      orderBy: { updatedAt: "desc" },
    });
  } catch (error) {
    // Keep the home page available before the BS Study migration has been applied.
    console.error("BS Study card retrieval failed:", error);
  }

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col justify-between">

      {/* Dedicated interactive logo showcase section */}
      <LogoAnima />

      {/* 100% Full-width interactive intro zone */}
      <WelcomeSection />

      <AnnouncementFeed posts={posts} />

      <BsStudySection cards={bsStudyCards} />

      <ProgramSection programs={programs} />

      {/* Infinite Photo Stream Banner mounted right beneath the Feed */}
      <BelongSection />

    </div>
  );
}
