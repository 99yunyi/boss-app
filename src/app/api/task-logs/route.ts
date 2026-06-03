import { prisma } from "@/lib/prisma"
import { createTaskLogSchema, paginationSchema } from "@/lib/validations"
import { calculatePoints } from "@/lib/points"
import { ok, fail, fromZodError, serverError } from "@/lib/api"
import { ZodError } from "zod"

const USER_ID = "default-user"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const { page, pageSize } = paginationSchema.parse({
      page: searchParams.get("page") ?? 1,
      pageSize: searchParams.get("pageSize") ?? 20,
    })

    const [total, logs] = await Promise.all([
      prisma.taskLog.count({ where: { userId: USER_ID } }),
      prisma.taskLog.findMany({
        where: { userId: USER_ID },
        orderBy: { completedAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ])

    return ok({ logs, total, page, pageSize })
  } catch (e) {
    if (e instanceof ZodError) return fromZodError(e)
    return serverError(e)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const input = createTaskLogSchema.parse(body)

    const [user, task] = await Promise.all([
      prisma.user.findUnique({ where: { id: USER_ID } }),
      prisma.task.findUnique({ where: { id: input.taskId } }),
    ])

    if (!user) return fail("找不到使用者", 404)
    if (!task) return fail("找不到任務", 404)
    if (!task.isActive) return fail("此任務已停用，無法記錄", 400)

    const pointsEarned = calculatePoints(
      input.durationMinutes,
      user.hourlyRate,
      task.weight,
      user.roundPoints
    )

    const result = await prisma.$transaction(async (tx) => {
      const taskLog = await tx.taskLog.create({
        data: {
          userId: USER_ID,
          taskId: task.id,
          taskName: task.name,
          taskWeight: task.weight,
          durationMinutes: input.durationMinutes,
          pointsEarned,
          note: input.note ?? null,
          completedAt: new Date(input.completedAt),
        },
      })

      const pointTransaction = await tx.pointTransaction.create({
        data: {
          userId: USER_ID,
          type: "EARN",
          amount: pointsEarned,
          source: task.name,
          taskLogId: taskLog.id,
        },
      })

      const updatedUser = await tx.user.update({
        where: { id: USER_ID },
        data: {
          pointsBalance: { increment: pointsEarned },
          totalPointsEarned: { increment: pointsEarned },
        },
      })

      return { taskLog, pointTransaction, user: updatedUser }
    })

    return ok(result, 201)
  } catch (e) {
    if (e instanceof ZodError) return fromZodError(e)
    return serverError(e)
  }
}
