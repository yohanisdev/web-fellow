CREATE TABLE "BsStudyCard" (
    "id" TEXT NOT NULL,
    "header" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "subtopics" JSONB NOT NULL DEFAULT '[]',
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "BsStudyCard_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "BsStudyCard_isPublished_updatedAt_idx" ON "BsStudyCard"("isPublished", "updatedAt");
