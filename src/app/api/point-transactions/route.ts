import { prisma } from "@/lib/prisma"
import { adjustPointSchema, pointTransactionFilterSchema } from "@/lib/validations"
import { ok, fail, fromZodError, serverError } from "@/lib/api"
import { ZodError } from "zod"

const USER_ID = "default-user"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const { page, pageSize, type } = pointTransactionFilterSchema.parse({
      page: searchParams.get("page") ?? 1,
      pageSize: searchParams.get("pageSize") ?? 20,
      type: searchParams.get("type") ?? undefined,
    })

    const where = { userId: USER_ID, ...(type ? { type } : {}) }

    const [total, transactions] = await Promise.all([
      prisma.pointTransaction.count({ where }),
      prisma.pointTransaction.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ])

    return ok({ transactions, total, page, pageSize })
  } catch (e) {
    if (e instanceof ZodError) return fromZodError(e)
    return serverError(e)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const input = adjustPointSchema.parse(body)

    const user = await prisma.user.findUnique({ where: { id: USER_ID } })
    if (!user) return fail("找不到使用者", 404)

    if (input.amount < 0) {
      const newBalance = user.pointsBalance + input.amount
      if (newBalance < 0) {
        return fail(`點數不足，最多只能減少 ${user.pointsBalance} 點`, 400)
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const transaction = await tx.pointTransaction.create({
        data: {
          userId: USER_ID,
          type: "ADJUST",
          amount: input.amount,
          source: "手動調整",
          note: input.note,
        },
      })

      const userUpdate: Record<string, unknown> = {
        pointsBalance: { increment: input.amount },
      }
      if (input.amount > 0) {
        userUpdate.totalPointsEarned = { increment: input.amount }
      } else {
        userUpdate.totalPointsSpent = { increment: -input.amount }
      }

      const updatedUser = await tx.user.update({
        where: { id: USER_ID },
        data: userUpdate,
      })

      return { transaction, user: updatedUser }
    })

    return ok(result, 201)
  } catch (e) {
    if (e instanceof ZodError) return fromZodError(e)
    return serverError(e)
  }
}
