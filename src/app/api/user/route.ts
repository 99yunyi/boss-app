import { prisma } from "@/lib/prisma"
import { patchUserSchema } from "@/lib/validations"
import { ok, fail, fromZodError, serverError } from "@/lib/api"
import { ZodError } from "zod"

const USER_ID = "default-user"

export async function GET() {
  try {
    const user = await prisma.user.findUnique({ where: { id: USER_ID } })
    if (!user) return fail("找不到使用者", 404)
    return ok(user)
  } catch (e) {
    return serverError(e)
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const input = patchUserSchema.parse(body)

    const user = await prisma.user.update({
      where: { id: USER_ID },
      data: input,
    })

    return ok(user)
  } catch (e) {
    if (e instanceof ZodError) return fromZodError(e)
    return serverError(e)
  }
}
