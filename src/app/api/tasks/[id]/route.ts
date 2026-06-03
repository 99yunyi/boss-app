import { prisma } from "@/lib/prisma"
import { patchTaskSchema } from "@/lib/validations"
import { ok, fail, fromZodError, serverError } from "@/lib/api"
import { ZodError } from "zod"

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/tasks/[id]">
) {
  try {
    const { id } = await ctx.params

    const existing = await prisma.task.findUnique({ where: { id } })
    if (!existing) return fail("找不到任務", 404)

    const body = await request.json()
    const input = patchTaskSchema.parse(body)

    const task = await prisma.task.update({ where: { id }, data: input })
    return ok(task)
  } catch (e) {
    if (e instanceof ZodError) return fromZodError(e)
    return serverError(e)
  }
}

// Soft delete：只把 isActive 改為 false
export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/tasks/[id]">
) {
  try {
    const { id } = await ctx.params

    const existing = await prisma.task.findUnique({ where: { id } })
    if (!existing) return fail("找不到任務", 404)

    const task = await prisma.task.update({
      where: { id },
      data: { isActive: false },
    })
    return ok(task)
  } catch (e) {
    return serverError(e)
  }
}
