"use client"

import { useState, type FormEvent } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  Pencil,
  PowerOff,
  AlertCircle,
  X,
  Check,
  ListTodo,
} from "lucide-react"

type Task = {
  id: string
  name: string
  description: string | null
  weight: number
  isActive: boolean
}

type TaskForm = {
  name: string
  description: string
  weight: string
}

const emptyForm: TaskForm = { name: "", description: "", weight: "1.0" }

type Props = { initialTasks: Task[] }

export function TaskManager({ initialTasks }: Props) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [fetching, setFetching] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [addForm, setAddForm] = useState<TaskForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<TaskForm>(emptyForm)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function refresh() {
    setFetching(true)
    try {
      const res = await fetch("/api/tasks?active=false")
      const data = await res.json()
      if (data.success) {
        setTasks(
          [...data.data].sort((a: Task, b: Task) =>
            a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1
          )
        )
      }
    } finally {
      setFetching(false)
    }
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setActionError(null)
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: addForm.name.trim(),
          description: addForm.description.trim() || undefined,
          weight: parseFloat(addForm.weight),
        }),
      })
      const data = await res.json()
      if (data.success) {
        setIsAdding(false)
        setAddForm(emptyForm)
        await refresh()
      } else {
        setActionError(data.error)
      }
    } catch {
      setActionError("網路錯誤，請再試一次")
    } finally {
      setSubmitting(false)
    }
  }

  function startEdit(task: Task) {
    setEditingId(task.id)
    setEditForm({
      name: task.name,
      description: task.description ?? "",
      weight: String(task.weight),
    })
    setConfirmId(null)
    setActionError(null)
  }

  async function handleEdit(e: FormEvent, taskId: string) {
    e.preventDefault()
    setSubmitting(true)
    setActionError(null)
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editForm.name.trim(),
          description: editForm.description.trim() || null,
          weight: parseFloat(editForm.weight),
        }),
      })
      const data = await res.json()
      if (data.success) {
        setEditingId(null)
        await refresh()
      } else {
        setActionError(data.error)
      }
    } catch {
      setActionError("網路錯誤，請再試一次")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeactivate(taskId: string) {
    setSubmitting(true)
    setActionError(null)
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" })
      const data = await res.json()
      if (data.success) {
        setConfirmId(null)
        await refresh()
      } else {
        setActionError(data.error)
      }
    } catch {
      setActionError("網路錯誤，請再試一次")
    } finally {
      setSubmitting(false)
    }
  }

  const activeTasks = tasks.filter((t) => t.isActive)
  const inactiveTasks = tasks.filter((t) => !t.isActive)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">任務管理</h1>
          <p className="text-sm text-muted-foreground">
            新增、編輯、停用任務
          </p>
        </div>
        {!isAdding && (
          <Button
            size="sm"
            onClick={() => {
              setIsAdding(true)
              setEditingId(null)
              setConfirmId(null)
              setActionError(null)
            }}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            新增
          </Button>
        )}
      </div>

      {/* 全域錯誤 */}
      {actionError && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          {actionError}
          <button
            className="ml-auto"
            onClick={() => setActionError(null)}
            aria-label="關閉"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* 新增任務表單 */}
      {isAdding && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              新增任務
              <button
                onClick={() => {
                  setIsAdding(false)
                  setAddForm(emptyForm)
                  setActionError(null)
                }}
                aria-label="關閉"
              >
                <X className="size-4 text-muted-foreground" />
              </button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <TaskFormFields
                form={addForm}
                onChange={(f) => setAddForm(f)}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setIsAdding(false)
                    setAddForm(emptyForm)
                  }}
                >
                  取消
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={submitting || !addForm.name.trim()}
                >
                  {submitting ? "新增中…" : "新增任務"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* 載入遮罩 */}
      {fetching && (
        <p className="text-center text-sm text-muted-foreground">更新中…</p>
      )}

      {/* 啟用中的任務 */}
      {activeTasks.length === 0 && !isAdding && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
              <ListTodo className="size-6 text-muted-foreground" />
            </div>
            <p className="font-medium">尚無任務</p>
            <p className="text-sm text-muted-foreground">
              點擊右上角「新增」建立第一個任務
            </p>
          </CardContent>
        </Card>
      )}

      {activeTasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          isEditing={editingId === task.id}
          editForm={editForm}
          isConfirming={confirmId === task.id}
          submitting={submitting}
          onEditStart={() => startEdit(task)}
          onEditChange={setEditForm}
          onEditSubmit={(e) => handleEdit(e, task.id)}
          onEditCancel={() => {
            setEditingId(null)
            setActionError(null)
          }}
          onDeactivateRequest={() => {
            setConfirmId(task.id)
            setEditingId(null)
          }}
          onDeactivateConfirm={() => handleDeactivate(task.id)}
          onDeactivateCancel={() => setConfirmId(null)}
        />
      ))}

      {/* 已停用的任務 */}
      {inactiveTasks.length > 0 && (
        <>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            已停用
          </p>
          {inactiveTasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </>
      )}
    </div>
  )
}

/* ── 單一任務卡片 ── */
type TaskCardProps = {
  task: Task
  isEditing?: boolean
  editForm?: TaskForm
  isConfirming?: boolean
  submitting?: boolean
  onEditStart?: () => void
  onEditChange?: (f: TaskForm) => void
  onEditSubmit?: (e: FormEvent) => void
  onEditCancel?: () => void
  onDeactivateRequest?: () => void
  onDeactivateConfirm?: () => void
  onDeactivateCancel?: () => void
}

function TaskCard({
  task,
  isEditing = false,
  editForm = emptyForm,
  isConfirming = false,
  submitting = false,
  onEditStart,
  onEditChange,
  onEditSubmit,
  onEditCancel,
  onDeactivateRequest,
  onDeactivateConfirm,
  onDeactivateCancel,
}: TaskCardProps) {
  if (isEditing && onEditSubmit) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-base">
            編輯任務
            <button onClick={onEditCancel} aria-label="取消編輯">
              <X className="size-4 text-muted-foreground" />
            </button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onEditSubmit} className="space-y-4">
            <TaskFormFields
              form={editForm}
              onChange={onEditChange!}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={onEditCancel}
              >
                取消
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={submitting || !editForm.name.trim()}
              >
                {submitting ? "儲存中…" : "儲存"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={!task.isActive ? "opacity-60" : undefined}>
      <CardContent className="space-y-2 pt-4">
        <div className="flex items-start justify-between gap-2">
          <span className="font-medium leading-tight">{task.name}</span>
          <div className="flex shrink-0 items-center gap-1.5">
            <Badge variant="secondary" className="text-xs">
              ×{task.weight}
            </Badge>
            <Badge
              variant={task.isActive ? "default" : "secondary"}
              className="text-xs"
            >
              {task.isActive ? "啟用中" : "已停用"}
            </Badge>
          </div>
        </div>

        {task.description && (
          <p className="text-sm text-muted-foreground">{task.description}</p>
        )}

        {/* 確認停用 */}
        {isConfirming ? (
          <div className="space-y-2 rounded-lg bg-destructive/10 p-3">
            <p className="text-sm font-medium text-destructive">
              確定要停用此任務嗎？
            </p>
            <p className="text-xs text-muted-foreground">
              停用後仍保留所有歷史紀錄，不會刪除資料。
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={onDeactivateCancel}
              >
                取消
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="flex-1 gap-1"
                disabled={submitting}
                onClick={onDeactivateConfirm}
              >
                <Check className="size-3.5" />
                {submitting ? "停用中…" : "確定停用"}
              </Button>
            </div>
          </div>
        ) : (
          task.isActive && (
            <div className="flex gap-2 pt-1">
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={onEditStart}
              >
                <Pencil className="size-3.5" />
                編輯
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="gap-1.5 text-muted-foreground hover:text-destructive"
                onClick={onDeactivateRequest}
              >
                <PowerOff className="size-3.5" />
                停用
              </Button>
            </div>
          )
        )}
      </CardContent>
    </Card>
  )
}

/* ── 共用表單欄位 ── */
type TaskFormFieldsProps = {
  form: TaskForm
  onChange: (f: TaskForm) => void
}

function TaskFormFields({ form, onChange }: TaskFormFieldsProps) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor={`name-${form.name}`}>任務名稱</Label>
        <Input
          id="task-name"
          placeholder="例：唸英文"
          value={form.name}
          onChange={(e) => onChange({ ...form, name: e.target.value })}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="task-desc">
          描述{" "}
          <span className="text-xs text-muted-foreground">（可選）</span>
        </Label>
        <Textarea
          id="task-desc"
          placeholder="任務說明…"
          rows={2}
          value={form.description}
          onChange={(e) => onChange({ ...form, description: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="task-weight">
          權重{" "}
          <span className="text-xs text-muted-foreground">（0.1 – 5.0）</span>
        </Label>
        <Input
          id="task-weight"
          type="number"
          min={0.1}
          max={5.0}
          step={0.1}
          value={form.weight}
          onChange={(e) => onChange({ ...form, weight: e.target.value })}
          required
        />
      </div>
    </>
  )
}
