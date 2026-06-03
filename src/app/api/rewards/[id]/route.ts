import { prisma } from "@/lib/prisma"
import { patchRewardSchema } from "@/lib/validations"
import { ok, fail, fromZodError, serverError } from "@/lib/api"
import { ZodError } from "zod"

const USER_ID = "default-user"

function withComputedFields(reward: {
  requiredPoints: number
  status: string
  [key: string]: unknown
}, pointsBalance: number) {
  return {
    ...reward,
    canRedeem:
      reward.status === "ACTIVE" && pointsBalance >= reward.requiredPoints,
    remainingPoints: Math.max(reward.requiredPoints - pointsBalance, 0),
  }
}

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/rewards/[id]">
) {
  try {
    const { id } = await ctx.params

    const existing = await prisma.reward.findUnique({ where: { id } })
    if (!existing) return fail("找不到商品", 404)
    if (existing.status === "REDEEMED") return fail("已兌換的商品無法編輯", 400)

    const body = await request.json()
    const input = patchRewardSchema.parse(body)

    const reward = await prisma.reward.update({
      where: { id },
      data: {
        ...input,
        url: input.url === "" ? null : input.url,
      },
    })

    const user = await prisma.user.findUnique({
      where: { id: USER_ID },
      select: { pointsBalance: true },
    })

    return ok(withComputedFields(reward, user?.pointsBalance ?? 0))
  } catch (e) {
    if (e instanceof ZodError) return fromZodError(e)
    return serverError(e)
  }
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/rewards/[id]">
) {
  try {
    const { id } = await ctx.params

    const existing = await prisma.reward.findUnique({ where: { id } })
    if (!existing) return fail("找不到商品", 404)
    if (existing.status === "REDEEMED") return fail("已兌換的商品無法刪除", 400)

    await prisma.reward.delete({ where: { id } })
    return ok({ id })
  } catch (e) {
    return serverError(e)
  }
}
