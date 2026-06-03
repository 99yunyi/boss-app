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
  Trash2,
  Gift,
  ExternalLink,
  AlertCircle,
  X,
  Check,
  Coins,
  Lock,
} from "lucide-react"

type Reward = {
  id: string
  name: string
  price: number | null
  requiredPoints: number
  url: string | null
  status: "ACTIVE" | "REDEEMED"
  note: string | null
  canRedeem: boolean
  remainingPoints: number
}

type RewardForm = {
  name: string
  price: string
  requiredPoints: string
  url: string
  note: string
}

const emptyForm: RewardForm = {
  name: "",
  price: "",
  requiredPoints: "",
  url: "",
  note: "",
}

type Props = {
  initialRewards: Reward[]
  initialBalance: number
}

function pts(n: number) {
  return n.toLocaleString("zh-TW")
}

export function RewardManager({ initialRewards, initialBalance }: Props) {
  const [rewards, setRewards] = useState<Reward[]>(initialRewards)
  const [balance, setBalance] = useState(initialBalance)
  const [fetching, setFetching] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [addForm, setAddForm] = useState<RewardForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<RewardForm>(emptyForm)
  const [confirmRedeemId, setConfirmRedeemId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function refresh() {
    setFetching(true)
    try {
      const res = await fetch("/api/rewards")
      const data = await res.json()
      if (data.success) {
        setRewards(data.data)
        // 重新抓使用者餘額更新 balance
        const userRes = await fetch("/api/user")
        const userData = await userRes.json()
        if (userData.success) setBalance(userData.data.pointsBalance)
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
      const res = await fetch("/api/rewards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: addForm.name.trim(),
          requiredPoints: parseFloat(addForm.requiredPoints),
          price: addForm.price ? parseFloat(addForm.price) : undefined,
          url: addForm.url.trim() || undefined,
          note: addForm.note.trim() || undefined,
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

  function startEdit(r: Reward) {
    setEditingId(r.id)
    setEditForm({
      name: r.name,
      price: r.price != null ? String(r.price) : "",
      requiredPoints: String(r.requiredPoints),
      url: r.url ?? "",
      note: r.note ?? "",
    })
    setConfirmRedeemId(null)
    setConfirmDeleteId(null)
    setActionError(null)
  }

  async function handleEdit(e: FormEvent, id: string) {
    e.preventDefault()
    setSubmitting(true)
    setActionError(null)
    try {
      const res = await fetch(`/api/rewards/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editForm.name.trim(),
          requiredPoints: parseFloat(editForm.requiredPoints),
          price: editForm.price ? parseFloat(editForm.price) : null,
          url: editForm.url.trim() || null,
          note: editForm.note.trim() || null,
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

  async function handleDelete(id: string) {
    setSubmitting(true)
    setActionError(null)
    try {
      const res = await fetch(`/api/rewards/${id}`, { method: "DELETE" })
      const data = await res.json()
      if (data.success) {
        setConfirmDeleteId(null)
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

  async function handleRedeem(id: string) {
    setSubmitting(true)
    setActionError(null)
    try {
      const res = await fetch(`/api/rewards/${id}/redeem`, { method: "POST" })
      const data = await res.json()
      if (data.success) {
        setConfirmRedeemId(null)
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

  const active = rewards.filter((r) => r.status === "ACTIVE")
  const redeemed = rewards.filter((r) => r.status === "REDEEMED")

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">商品清單</h1>
          <p className="text-sm text-muted-foreground">
            目前餘額：
            <span className="font-semibold text-foreground">
              {pts(balance)} pts
            </span>
          </p>
        </div>
        {!isAdding && (
          <Button
            size="sm"
            onClick={() => {
              setIsAdding(true)
              setEditingId(null)
              setConfirmRedeemId(null)
              setConfirmDeleteId(null)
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
          <button className="ml-auto" onClick={() => setActionError(null)}>
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* 新增表單 */}
      {isAdding && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              新增商品
              <button
                onClick={() => { setIsAdding(false); setAddForm(emptyForm); setActionError(null) }}
                aria-label="關閉"
              >
                <X className="size-4 text-muted-foreground" />
              </button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <RewardFormFields form={addForm} onChange={setAddForm} />
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => { setIsAdding(false); setAddForm(emptyForm) }}>
                  取消
                </Button>
                <Button type="submit" className="flex-1" disabled={submitting || !addForm.name.trim() || !addForm.requiredPoints}>
                  {submitting ? "新增中…" : "新增商品"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {fetching && (
        <p className="text-center text-sm text-muted-foreground">更新中…</p>
      )}

      {/* 空狀態 */}
      {active.length === 0 && redeemed.length === 0 && !isAdding && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
              <Gift className="size-6 text-muted-foreground" />
            </div>
            <p className="font-medium">尚無商品</p>
            <p className="text-sm text-muted-foreground">點擊右上角「新增」加入願望商品</p>
          </CardContent>
        </Card>
      )}

      {/* Active 商品 */}
      {active.map((reward) =>
        editingId === reward.id ? (
          <Card key={reward.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                編輯商品
                <button onClick={() => { setEditingId(null); setActionError(null) }} aria-label="取消">
                  <X className="size-4 text-muted-foreground" />
                </button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => handleEdit(e, reward.id)} className="space-y-4">
                <RewardFormFields form={editForm} onChange={setEditForm} />
                <div className="flex gap-2">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setEditingId(null)}>取消</Button>
                  <Button type="submit" className="flex-1" disabled={submitting || !editForm.name.trim() || !editForm.requiredPoints}>
                    {submitting ? "儲存中…" : "儲存"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <RewardCard
            key={reward.id}
            reward={reward}
            isConfirmingRedeem={confirmRedeemId === reward.id}
            isConfirmingDelete={confirmDeleteId === reward.id}
            submitting={submitting}
            onEdit={() => startEdit(reward)}
            onDeleteRequest={() => { setConfirmDeleteId(reward.id); setConfirmRedeemId(null) }}
            onDeleteConfirm={() => handleDelete(reward.id)}
            onDeleteCancel={() => setConfirmDeleteId(null)}
            onRedeemRequest={() => { setConfirmRedeemId(reward.id); setConfirmDeleteId(null) }}
            onRedeemConfirm={() => handleRedeem(reward.id)}
            onRedeemCancel={() => setConfirmRedeemId(null)}
          />
        )
      )}

      {/* Redeemed 商品 */}
      {redeemed.length > 0 && (
        <>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            已兌換
          </p>
          {redeemed.map((r) => (
            <RewardCard key={r.id} reward={r} />
          ))}
        </>
      )}
    </div>
  )
}

/* ── 商品卡片 ── */
type RewardCardProps = {
  reward: Reward
  isConfirmingRedeem?: boolean
  isConfirmingDelete?: boolean
  submitting?: boolean
  onEdit?: () => void
  onDeleteRequest?: () => void
  onDeleteConfirm?: () => void
  onDeleteCancel?: () => void
  onRedeemRequest?: () => void
  onRedeemConfirm?: () => void
  onRedeemCancel?: () => void
}

function RewardCard({
  reward,
  isConfirmingRedeem = false,
  isConfirmingDelete = false,
  submitting = false,
  onEdit,
  onDeleteRequest,
  onDeleteConfirm,
  onDeleteCancel,
  onRedeemRequest,
  onRedeemConfirm,
  onRedeemCancel,
}: RewardCardProps) {
  const isRedeemed = reward.status === "REDEEMED"

  return (
    <Card className={isRedeemed ? "opacity-60" : undefined}>
      <CardContent className="space-y-2.5 pt-4">
        {/* 名稱 + 狀態 */}
        <div className="flex items-start justify-between gap-2">
          <span className="font-medium leading-snug">{reward.name}</span>
          <StatusBadge reward={reward} />
        </div>

        {/* 所需點數 */}
        <div className="flex items-center gap-1.5 text-sm">
          <Coins className="size-3.5 text-muted-foreground" />
          <span className="font-semibold">{pts(reward.requiredPoints)}</span>
          <span className="text-muted-foreground">pts</span>
          {reward.price != null && (
            <span className="ml-2 text-xs text-muted-foreground">
              · 售價 NT${pts(reward.price)}
            </span>
          )}
        </div>

        {/* 還差多少點 */}
        {!isRedeemed && !reward.canRedeem && reward.remainingPoints > 0 && (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Lock className="size-3" />
            還差 {pts(reward.remainingPoints)} 點可兌換
          </p>
        )}

        {/* 備註 */}
        {reward.note && (
          <p className="text-sm text-muted-foreground">{reward.note}</p>
        )}

        {/* 外部連結 */}
        {reward.url && (
          <a
            href={reward.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline"
          >
            <ExternalLink className="size-3" />
            開啟連結
          </a>
        )}

        {/* 兌換確認 */}
        {isConfirmingRedeem && (
          <div className="space-y-2 rounded-lg bg-primary/10 p-3">
            <p className="text-sm font-medium">確定要標記為已兌換嗎？</p>
            <p className="text-xs text-muted-foreground">
              將扣除 {pts(reward.requiredPoints)} 點，此操作無法還原。
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="flex-1" onClick={onRedeemCancel}>取消</Button>
              <Button size="sm" className="flex-1 gap-1" disabled={submitting} onClick={onRedeemConfirm}>
                <Check className="size-3.5" />
                {submitting ? "兌換中…" : "確定兌換"}
              </Button>
            </div>
          </div>
        )}

        {/* 刪除確認 */}
        {isConfirmingDelete && (
          <div className="space-y-2 rounded-lg bg-destructive/10 p-3">
            <p className="text-sm font-medium text-destructive">確定要刪除此商品嗎？</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="flex-1" onClick={onDeleteCancel}>取消</Button>
              <Button size="sm" variant="destructive" className="flex-1" disabled={submitting} onClick={onDeleteConfirm}>
                {submitting ? "刪除中…" : "確定刪除"}
              </Button>
            </div>
          </div>
        )}

        {/* 操作按鈕（ACTIVE 且未在確認中） */}
        {!isRedeemed && !isConfirmingRedeem && !isConfirmingDelete && (
          <div className="flex flex-wrap gap-2 pt-0.5">
            {reward.canRedeem && (
              <Button size="sm" className="gap-1.5" onClick={onRedeemRequest}>
                <Gift className="size-3.5" />
                標記為已兌換
              </Button>
            )}
            <Button size="sm" variant="outline" className="gap-1.5" onClick={onEdit}>
              <Pencil className="size-3.5" />
              編輯
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="gap-1.5 text-muted-foreground hover:text-destructive"
              onClick={onDeleteRequest}
            >
              <Trash2 className="size-3.5" />
              刪除
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/* ── 狀態 Badge ── */
function StatusBadge({ reward }: { reward: Reward }) {
  if (reward.status === "REDEEMED")
    return <Badge variant="secondary" className="shrink-0 text-xs">已兌換</Badge>
  if (reward.canRedeem)
    return <Badge className="shrink-0 text-xs bg-green-600 dark:bg-green-700">可兌換</Badge>
  return (
    <Badge variant="outline" className="shrink-0 text-xs text-muted-foreground">
      差 {reward.remainingPoints.toLocaleString("zh-TW")} pts
    </Badge>
  )
}

/* ── 表單欄位 ── */
type RewardFormFieldsProps = {
  form: RewardForm
  onChange: (f: RewardForm) => void
}

function RewardFormFields({ form, onChange }: RewardFormFieldsProps) {
  return (
    <>
      <div className="space-y-1.5">
        <Label>商品名稱</Label>
        <Input placeholder="例：AirPods" value={form.name}
          onChange={(e) => onChange({ ...form, name: e.target.value })} required />
      </div>
      <div className="space-y-1.5">
        <Label>
          所需點數{" "}
          <span className="text-xs text-muted-foreground">（必填）</span>
        </Label>
        <Input type="number" min={1} placeholder="例：3000" value={form.requiredPoints}
          onChange={(e) => onChange({ ...form, requiredPoints: e.target.value })} required />
      </div>
      <div className="space-y-1.5">
        <Label>
          售價{" "}
          <span className="text-xs text-muted-foreground">（選填，NT$）</span>
        </Label>
        <Input type="number" min={0} placeholder="例：7990" value={form.price}
          onChange={(e) => onChange({ ...form, price: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label>
          商品連結{" "}
          <span className="text-xs text-muted-foreground">（選填）</span>
        </Label>
        <Input type="url" placeholder="https://…" value={form.url}
          onChange={(e) => onChange({ ...form, url: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label>
          備註{" "}
          <span className="text-xs text-muted-foreground">（選填）</span>
        </Label>
        <Textarea rows={2} placeholder="購買條件或說明…" value={form.note}
          onChange={(e) => onChange({ ...form, note: e.target.value })} />
      </div>
    </>
  )
}
