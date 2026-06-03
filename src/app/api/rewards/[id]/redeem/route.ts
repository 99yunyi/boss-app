import { prisma } from "@/lib/prisma"
import { ok, fail, serverError } from "@/lib/api"

const USER_ID = "default-user"

export async function POST(
  _request: Request,
  ctx: RouteContext<"/api/rewards/[id]/redeem">
) {
  try {
    const { id } = await ctx.params

    const [user, reward] = await Promise.all([
      prisma.user.findUnique({ where: { id: USER_ID } }),
      prisma.reward.findUnique({ where: { id } }),
    ])

    if (!user) return fail("找不到使用者", 404)
    if (!reward) return fail("找不到商品", 404)
    if (reward.status === "REDEEMED") return fail("此商品已兌換", 400)

    const deficit = reward.requiredPoints - user.pointsBalance
    if (deficit > 0) {
      return fail(`點數不足，還差 ${deficit} 點`, 400)
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: USER_ID },
        data: {
          pointsBalance: { decrement: reward.requiredPoints },
          totalPointsSpent: { increment: reward.requiredPoints },
        },
      })

      // 確保餘額不會低於 0（雙重保護）
      if (updatedUser.pointsBalance < 0) {
        throw new Error("點數不足，交易失敗")
      }

      const updatedReward = await tx.reward.update({
        where: { id },
        data: { status: "REDEEMED" },
      })

      const pointTransaction = await tx.pointTransaction.create({
        data: {
          userId: USER_ID,
          type: "SPEND",
          amount: -reward.requiredPoints,
          source: reward.name,
          rewardId: reward.id,
        },
      })

      return { user: updatedUser, reward: updatedReward, pointTransaction }
    })

    return ok(result)
  } catch (e) {
    if (e instanceof Error && e.message === "點數不足，交易失敗") {
      return fail("點數不足，交易失敗", 400)
    }
    return serverError(e)
  }
}
