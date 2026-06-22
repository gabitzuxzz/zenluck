-- CreateEnum
CREATE TYPE "DeliverableStatus" AS ENUM ('AVAILABLE', 'DELIVERED', 'CLAIMED');

-- CreateTable
CREATE TABLE "Deliverable" (
    "id" TEXT NOT NULL,
    "caseItemId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" "DeliverableStatus" NOT NULL DEFAULT 'AVAILABLE',
    "userId" TEXT,
    "deliveredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Deliverable_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Deliverable" ADD CONSTRAINT "Deliverable_caseItemId_fkey" FOREIGN KEY ("caseItemId") REFERENCES "CaseItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deliverable" ADD CONSTRAINT "Deliverable_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
