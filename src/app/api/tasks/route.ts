import { prisma } from "@/lib/prisma"
import { createTaskSchema } from "@/lib/validations"
import { ok, fromZodError, serverError } from "@/lib/api"
import { ZodError } from "zod"

// GET /api/tasks?active=true|false
// 不帶 active 參數時預設只回傳 isActive=true 的任務
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const activeParam = searchParams.get("active")

    const where =
      activeParam === "false" ? {} : { isActive: true }

    const tasks = await prisma.task.findMany({
      where,
      orderBy: { createdAt: "asc" },
    })

    return ok(tasks)
  } catch (e) {
    return serverError(e)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const input = createTaskSchema.parse(body)

    const task = await prisma.task.create({ data: input })
    return ok(task, 201)
  } catch (e) {
    if (e instanceof ZodError) return fromZodError(e)
    return serverError(e)
  }
}
