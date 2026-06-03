"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { calculatePoints } from "@/lib/points"
import { cn } from "@/lib/utils"
import { CheckCircle2, AlertCircle, Coins, Home } from "lucide-react"

type Task = {
  id: string
  name: string
  description: string | null
  weight: number
}

type Props = {
  tasks: Task[]
  hourlyRate: number
  roundPoints: boolean
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export function LogTaskForm({ tasks, hourlyRate, roundPoints }: Props) {
  const [taskId, setTaskId] = useState("")
  const [duration, setDuration] = useState("")
  const [note, setNote] = useState("")
  const [date, setDate] = useState(todayStr())
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedTask = tasks.find((t) => t.id === taskId)
  const durationNum = parseInt(duration, 10)

  const previewPoints =
    selectedTask && durationNum > 0
      ? calculatePoints(durationNum, hourlyRate, selectedTask.weight, roundPoints)
      : null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!taskId || !duration || durationNum <= 0) return

    setSubmitting(true)
    setError(null)

    try {
      const res = await fetch("/api/task-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId,
          durationMinutes: durationNum,
          note: note.trim() || undefined,
          completedAt: date,
        }),
      })
      const data = await res.json()

      if (data.success) {
        setSuccess(true)
        setTaskId("")
        setDuration("")
        setNote("")
        setDate(todayStr())
      } else {
        setError(data.error ?? "送出失敗，請再試一次")
      }
    } catch {
      setError("網路錯誤，請再試一次")
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircle2 className="size-8 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="text-lg font-semibold">記錄成功！</p>
            <p className="mt-1 text-sm text-muted-foreground">
              點數已累積到你的帳戶
            </p>
          </div>
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setSuccess(false)}
            >
              繼續記錄
            </Button>
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "default" }), "gap-2")}
            >
              <Home className="size-4" />
              回首頁
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">填寫任務紀錄</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* 任務選擇 */}
          <div className="space-y-1.5">
            <Label htmlFor="task">任務</Label>
            <Select value={taskId} onValueChange={(v) => setTaskId(v ?? "")}>
              <SelectTrigger id="task" className="w-full">
                <SelectValue placeholder="選擇任務…" />
              </SelectTrigger>
              <SelectContent>
                {tasks.length === 0 ? (
                  <div className="px-2 py-3 text-center text-sm text-muted-foreground">
                    尚無任務，請先新增
                  </div>
                ) : (
                  tasks.map((task) => (
                    <SelectItem key={task.id} value={task.id}>
                      <span>{task.name}</span>
                      <Badge variant="secondary" className="ml-auto text-xs">
                        ×{task.weight}
                      </Badge>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* 花費時間 */}
          <div className="space-y-1.5">
            <Label htmlFor="duration">花費時間（分鐘）</Label>
            <Input
              id="duration"
              type="number"
              min={1}
              placeholder="例：60"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>

          {/* 完成日期 */}
          <div className="space-y-1.5">
            <Label htmlFor="date">完成日期</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          {/* 備註（可選） */}
          <div className="space-y-1.5">
            <Label htmlFor="note">
              備註{" "}
              <span className="text-xs text-muted-foreground">（可選）</span>
            </Label>
            <Textarea
              id="note"
              placeholder="今天的感想或進度…"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {/* 點數預覽 */}
          {previewPoints !== null && (
            <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-3">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <Coins className="size-4" />
                預計獲得
              </span>
              <span className="text-xl font-bold">
                +{previewPoints.toLocaleString("zh-TW")} pts
              </span>
            </div>
          )}

          {/* 錯誤訊息 */}
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              {error}
            </div>
          )}

          {/* 送出 */}
          <Button
            type="submit"
            className="w-full"
            disabled={submitting || !taskId || !duration || durationNum <= 0}
          >
            {submitting ? "送出中…" : "確認記錄"}
          </Button>
        </CardContent>
      </Card>
    </form>
  )
}
