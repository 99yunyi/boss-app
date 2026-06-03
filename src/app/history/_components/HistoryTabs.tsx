"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { History, Coins, AlertCircle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

// ── Types ──────────────────────────────────────────────
type TaskLog = {
  id: string
  taskName: string
  taskWeight: number
  durationMinutes: number
  pointsEarned: number
  note: string | null
  completedAt: string
}

type PointTransaction = {
  id: string
  type: "EARN" | "SPEND" | "ADJUST"
  amount: number
  source: string
  note: string | null
  createdAt: string
}

type Tab = "tasks" | "points"
const PAGE_SIZE = 20

// ── Helpers ────────────────────────────────────────────
function formatDate(iso: string) {
  const d = new Date(iso)
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`
}

function formatDuration(mins: number) {
  if (mins < 60) return `${mins} 分鐘`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m === 0 ? `${h} 小時` : `${h} 小時 ${m} 分`
}

function pts(n: number) {
  return Math.abs(n).toLocaleString("zh-TW")
}

// ── Main Component ─────────────────────────────────────
export function HistoryTabs() {
  const [activeTab, setActiveTab] = useState<Tab>("tasks")

  const [taskLogs, setTaskLogs] = useState<TaskLog[]>([])
  const [taskTotal, setTaskTotal] = useState(0)
  const [taskPage, setTaskPage] = useState(1)
  const [taskLoading, setTaskLoading] = useState(false)
  const [taskError, setTaskError] = useState<string | null>(null)

  const [pointTxs, setPointTxs] = useState<PointTransaction[]>([])
  const [pointTotal, setPointTotal] = useState(0)
  const [pointPage, setPointPage] = useState(1)
  const [pointLoading, setPointLoading] = useState(false)
  const [pointError, setPointError] = useState<string | null>(null)

  // 載入任務紀錄
  const loadTaskLogs = useCallback(async (page: number, append = false) => {
    setTaskLoading(true)
    setTaskError(null)
    try {
      const res = await fetch(`/api/task-logs?page=${page}&pageSize=${PAGE_SIZE}`)
      const data = await res.json()
      if (data.success) {
        setTaskLogs((prev) => append ? [...prev, ...data.data.logs] : data.data.logs)
        setTaskTotal(data.data.total)
        setTaskPage(page)
      } else {
        setTaskError(data.error ?? "載入失敗")
      }
    } catch {
      setTaskError("網路錯誤")
    } finally {
      setTaskLoading(false)
    }
  }, [])

  // 載入點數紀錄
  const loadPointTxs = useCallback(async (page: number, append = false) => {
    setPointLoading(true)
    setPointError(null)
    try {
      const res = await fetch(`/api/point-transactions?page=${page}&pageSize=${PAGE_SIZE}`)
      const data = await res.json()
      if (data.success) {
        setPointTxs((prev) => append ? [...prev, ...data.data.transactions] : data.data.transactions)
        setPointTotal(data.data.total)
        setPointPage(page)
      } else {
        setPointError(data.error ?? "載入失敗")
      }
    } catch {
      setPointError("網路錯誤")
    } finally {
      setPointLoading(false)
    }
  }, [])

  // 初始載入
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadTaskLogs(1) }, [loadTaskLogs])

  // 切換 tab 時懶載入點數紀錄
  useEffect(() => {
    if (activeTab === "points" && pointTxs.length === 0 && !pointLoading) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadPointTxs(1)
    }
  }, [activeTab, pointTxs.length, pointLoading, loadPointTxs])

  const tabs: { key: Tab; label: string }[] = [
    { key: "tasks", label: "任務紀錄" },
    { key: "points", label: "點數紀錄" },
  ]

  return (
    <>
      {/* Tab 列 */}
      <div className="flex border-b border-border">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={cn(
              "flex-1 pb-2 text-sm font-medium transition-colors",
              activeTab === key
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 任務紀錄 Tab */}
      {activeTab === "tasks" && (
        <TaskLogList
          logs={taskLogs}
          total={taskTotal}
          loading={taskLoading}
          error={taskError}
          onLoadMore={() => loadTaskLogs(taskPage + 1, true)}
        />
      )}

      {/* 點數紀錄 Tab */}
      {activeTab === "points" && (
        <PointTxList
          transactions={pointTxs}
          total={pointTotal}
          loading={pointLoading}
          error={pointError}
          onLoadMore={() => loadPointTxs(pointPage + 1, true)}
        />
      )}
    </>
  )
}

// ── Task Log List ──────────────────────────────────────
function TaskLogList({
  logs, total, loading, error, onLoadMore,
}: {
  logs: TaskLog[]
  total: number
  loading: boolean
  error: string | null
  onLoadMore: () => void
}) {
  const hasMore = logs.length < total

  if (loading && logs.length === 0) return <LoadingSpinner />
  if (error) return <ErrorCard message={error} />
  if (logs.length === 0) {
    return (
      <EmptyCard
        icon={<History className="size-6 text-muted-foreground" />}
        message="尚無任務紀錄"
        hint="去記錄頁完成第一個任務吧！"
      />
    )
  }

  return (
    <div className="space-y-3">
      {logs.map((log) => (
        <Card key={log.id} size="sm">
          <CardContent className="space-y-1.5 pt-3">
            <div className="flex items-start justify-between gap-2">
              <span className="font-medium leading-snug">{log.taskName}</span>
              <span className="shrink-0 text-sm font-semibold text-green-600 dark:text-green-400">
                +{pts(log.pointsEarned)} pts
              </span>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span>{formatDate(log.completedAt)}</span>
              <span>{formatDuration(log.durationMinutes)}</span>
              <span>權重 ×{log.taskWeight}</span>
            </div>
            {log.note && (
              <p className="text-xs text-muted-foreground italic">「{log.note}」</p>
            )}
          </CardContent>
        </Card>
      ))}

      {hasMore && (
        <Button
          variant="outline"
          className="w-full"
          onClick={onLoadMore}
          disabled={loading}
        >
          {loading ? (
            <><Loader2 className="size-4 animate-spin" /> 載入中…</>
          ) : (
            `載入更多（還有 ${total - logs.length} 筆）`
          )}
        </Button>
      )}

      <p className="text-center text-xs text-muted-foreground">
        共 {total} 筆任務紀錄
      </p>
    </div>
  )
}

// ── Point Transaction List ─────────────────────────────
const TX_META: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
  EARN:   { label: "獲得", variant: "default" },
  SPEND:  { label: "兌換", variant: "secondary" },
  ADJUST: { label: "調整", variant: "outline" },
}

function PointTxList({
  transactions, total, loading, error, onLoadMore,
}: {
  transactions: PointTransaction[]
  total: number
  loading: boolean
  error: string | null
  onLoadMore: () => void
}) {
  const hasMore = transactions.length < total

  if (loading && transactions.length === 0) return <LoadingSpinner />
  if (error) return <ErrorCard message={error} />
  if (transactions.length === 0) {
    return (
      <EmptyCard
        icon={<Coins className="size-6 text-muted-foreground" />}
        message="尚無點數紀錄"
        hint="完成任務或兌換商品後會顯示紀錄"
      />
    )
  }

  return (
    <div className="space-y-3">
      {transactions.map((tx) => {
        const isPositive = tx.amount > 0
        const meta = TX_META[tx.type] ?? { label: tx.type, variant: "outline" as const }
        return (
          <Card key={tx.id} size="sm">
            <CardContent className="space-y-1.5 pt-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant={meta.variant} className="text-xs">
                    {meta.label}
                  </Badge>
                  <span className="text-sm font-medium leading-snug">{tx.source}</span>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-sm font-semibold",
                    isPositive
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-500 dark:text-red-400"
                  )}
                >
                  {isPositive ? "+" : "−"}{pts(tx.amount)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{formatDate(tx.createdAt)}</p>
              {tx.note && (
                <p className="text-xs text-muted-foreground italic">「{tx.note}」</p>
              )}
            </CardContent>
          </Card>
        )
      })}

      {hasMore && (
        <Button
          variant="outline"
          className="w-full"
          onClick={onLoadMore}
          disabled={loading}
        >
          {loading ? (
            <><Loader2 className="size-4 animate-spin" /> 載入中…</>
          ) : (
            `載入更多（還有 ${total - transactions.length} 筆）`
          )}
        </Button>
      )}

      <p className="text-center text-xs text-muted-foreground">
        共 {total} 筆點數紀錄
      </p>
    </div>
  )
}

// ── Shared UI ──────────────────────────────────────────
function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  )
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
      <AlertCircle className="size-4 shrink-0" />
      {message}
    </div>
  )
}

function EmptyCard({
  icon, message, hint,
}: {
  icon: React.ReactNode
  message: string
  hint: string
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          {icon}
        </div>
        <p className="font-medium">{message}</p>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  )
}
