import { NextResponse } from "next/server"
import { ZodError } from "zod"

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ success: false, error }, { status })
}

export function fromZodError(e: ZodError) {
  const message = e.issues.map((issue) => issue.message).join("、")
  return fail(message, 400)
}

export function serverError(e: unknown) {
  console.error(e)
  return fail("伺服器錯誤", 500)
}
