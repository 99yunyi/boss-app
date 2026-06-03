export const dynamic = "force-dynamic"

import { AppLayout } from "@/components/layout/AppLayout"
import { RewardManager } from "./_components/RewardManager"
import { prisma } from "@/lib/prisma"
import { USER_ID } from "@/lib/data"

export default async function RewardsPage() {
  const [rawRewards, user] = await Promise.all([
    prisma.reward.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.user.findUnique({ where: { id: USER_ID } }),
  ])

  const balance = user?.pointsBalance ?? 0

  const rewards = rawRewards.map((r) => ({
    ...r,
    canRedeem: r.status === "ACTIVE" && balance >= r.requiredPoints,
    remainingPoints: Math.max(r.requiredPoints - balance, 0),
  }))

  return (
    <AppLayout>
      <RewardManager initialRewards={rewards} initialBalance={balance} />
    </AppLayout>
  )
}
