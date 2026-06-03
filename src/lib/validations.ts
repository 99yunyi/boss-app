import { z } from "zod"

export const patchUserSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  hourlyRate: z.number().gt(0, "時薪必須大於 0").optional(),
  currency: z.string().length(3).optional(),
  roundPoints: z.boolean().optional(),
})

export const createTaskSchema = z.object({
  name: z.string().min(1, "任務名稱不可為空").max(100),
  description: z.string().max(500).optional(),
  weight: z
    .number()
    .min(0.1, "權重最小為 0.1")
    .max(5.0, "權重最大為 5.0")
    .default(1.0),
})

export const patchTaskSchema = z.object({
  name: z.string().min(1, "任務名稱不可為空").max(100).optional(),
  description: z.string().max(500).nullable().optional(),
  weight: z
    .number()
    .min(0.1, "權重最小為 0.1")
    .max(5.0, "權重最大為 5.0")
    .optional(),
  isActive: z.boolean().optional(),
})

export const createTaskLogSchema = z.object({
  taskId: z.string().min(1, "請選擇任務"),
  durationMinutes: z
    .number()
    .int("時間必須為整數分鐘")
    .gt(0, "花費時間必須大於 0"),
  note: z.string().max(500).optional(),
  completedAt: z.string().date("日期格式不正確"),
})

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

const urlField = z.union([z.url("請輸入合法的 URL"), z.literal("")])

export const createRewardSchema = z.object({
  name: z.string().min(1, "商品名稱不可為空").max(100),
  price: z.number().min(0, "售價不可為負數").optional(),
  requiredPoints: z.number().gt(0, "所需點數必須大於 0"),
  url: urlField.optional(),
  note: z.string().max(500).optional(),
})

export const patchRewardSchema = z.object({
  name: z.string().min(1, "商品名稱不可為空").max(100).optional(),
  price: z.number().min(0, "售價不可為負數").nullable().optional(),
  requiredPoints: z.number().gt(0, "所需點數必須大於 0").optional(),
  url: urlField.nullable().optional(),
  note: z.string().max(500).nullable().optional(),
})

export const adjustPointSchema = z.object({
  amount: z.number().refine((v) => v !== 0, "調整點數不可為 0"),
  note: z
    .string({ error: "請填寫調整原因" })
    .min(1, "請填寫調整原因")
    .max(500),
})

export const pointTransactionFilterSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(["EARN", "SPEND", "ADJUST"]).optional(),
})

export type AdjustPointInput = z.infer<typeof adjustPointSchema>
export type PatchUserInput = z.infer<typeof patchUserSchema>
export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type PatchTaskInput = z.infer<typeof patchTaskSchema>
export type CreateTaskLogInput = z.infer<typeof createTaskLogSchema>
export type CreateRewardInput = z.infer<typeof createRewardSchema>
export type PatchRewardInput = z.infer<typeof patchRewardSchema>
