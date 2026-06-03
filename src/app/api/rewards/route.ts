import { prisma } from "@/lib/prisma"
import { createRewardSchema } from "@/lib/validations"
import { ok, fromZodError, serverError } from "@/lib/api"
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

export async function GET() {
  try {
    const [user, rewards] = await Promise.all([
      prisma.user.findUnique({
        where: { id: USER_ID },
        select: { pointsBalance: true },
      }),
      prisma.reward.findMany({
        orderBy: { createdAt: "desc" },
      }),
    ])

    const pointsBalance = user?.pointsBalance ?? 0
    const data = rewards.map((r) => withComputedFields(r, pointsBalance))

    return ok(data)
  } catch (e) {
    return serverError(e)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const input = createRewardSchema.parse(body)

    const reward = await prisma.reward.create({
      data: {
        name: input.name,
        price: input.price ?? null,
        requiredPoints: input.requiredPoints,
        url: input.url || null,
        note: input.note ?? null,
        status: "ACTIVE",
      },
    })

    const user = await prisma.user.findUnique({
      where: { id: USER_ID },
      select: { pointsBalance: true },
    })

    return ok(withComputedFields(reward, user?.pointsBalance ?? 0), 201)
  } catch (e) {
    if (e instanceof ZodError) return fromZodError(e)
    return serverError(e)
  }
}
