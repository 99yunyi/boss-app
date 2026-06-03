"use client"

import { useState, type FormEvent } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import {
  User,
  SlidersHorizontal,
  Pencil,
  X,
  AlertCircle,
  CheckCircle2,
  Coins,
} from "lucide-react"

type UserData = {
  id: string
  name: string
  hourlyRate: number
  currency: string
  roundPoints: boolean
  pointsBalance: number
  totalPointsEarned: number
  totalPointsSpent: number
}

type UserForm = {
  name: string
  hourlyRate: string
  currency: string
  roundPoints: boolean
}

type AdjustForm = {
  amount: string
  note: string
}

function pts(n: number) {
  return n.toLocaleString("zh-TW")
}

export function SettingsPanel({ initialUser }: { initialUser: UserData }) {
  const [user, setUser] = useState<UserData>(initialUser)

  // 使用者設定編輯狀態
  const [isEditing, setIsEditing] = useState(false)
  const [userForm, setUserForm] = useState<UserForm>({
    name: user.name,
    hourlyRate: String(user.hourlyRate),
    currency: user.currency,
    roundPoints: user.roundPoints,
  })
  const [userSubmitting, setUserSubmitting] = useState(false)
  const [userSuccess, setUserSuccess] = useState(false)
  const [userError, setUserError] = useState<string | null>(null)

  // 手動調整點數狀態
  const [adjustForm, setAdjustForm] = useState<AdjustForm>({ amount: "", note: "" })
  const [adjustSubmitting, setAdjustSubmitting] = useState(false)
  const [adjustSuccess, setAdjustSuccess] = useState<string | null>(null)
  const [adjustError, setAdjustError] = useState<string | null>(null)

  async function fetchUser() {
    const res = await fetch("/api/user")
    const data = await res.json()
    if (data.success) setUser(data.data)
  }

  async function handleUserSave(e: FormEvent) {
    e.preventDefault()
    setUserSubmitting(true)
    setUserError(null)
    setUserSuccess(false)

    const hourlyRate = parseFloat(userForm.hourlyRate)
    if (isNaN(hourlyRate) || hourlyRate <= 0) {
      setUserError("時薪必須大於 0")
      setUserSubmitting(false)
      return
    }

    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userForm.name.trim(),
          hourlyRate,
          currency: userForm.currency.trim().toUpperCase(),
          roundPoints: userForm.roundPoints,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setUser(data.data)
        setIsEditing(false)
        setUserSuccess(true)
        setTimeout(() => setUserSuccess(false), 3000)
      } else {
        setUserError(data.error)
      }
    } catch {
      setUserError("網路錯誤，請再試一次")
    } finally {
      setUserSubmitting(false)
    }
  }

  async function handleAdjust(e: FormEvent) {
    e.preventDefault()
    setAdjustSubmitting(true)
    setAdjustError(null)
    setAdjustSuccess(null)

    const amount = parseFloat(adjustForm.amount)
    if (isNaN(amount) || amount === 0) {
      setAdjustError("調整點數不可為 0")
      setAdjustSubmitting(false)
      return
    }

    try {
      const res = await fetch("/api/point-transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, note: adjustForm.note.trim() }),
      })
      const data = await res.json()
      if (data.success) {
        setAdjustForm({ amount: "", note: "" })
        setAdjustSuccess(
          amount > 0
            ? `成功增加 ${pts(amount)} 點`
            : `成功減少 ${pts(Math.abs(amount))} 點`
        )
        await fetchUser()
        setTimeout(() => setAdjustSuccess(null), 4000)
      } else {
        setAdjustError(data.error)
      }
    } catch {
      setAdjustError("網路錯誤，請再試一次")
    } finally {
      setAdjustSubmitting(false)
    }
  }

  const amountNum = parseFloat(adjustForm.amount)
  const adjustDisabled =
    adjustSubmitting ||
    !adjustForm.amount ||
    isNaN(amountNum) ||
    amountNum === 0 ||
    !adjustForm.note.trim()

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">設定</h1>

      {/* ── 使用者設定 ── */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-base">
            <span className="flex items-center gap-2">
              <User className="size-4" />
              使用者設定
            </span>
            {!isEditing && (
              <Button
                size="sm"
                variant="ghost"
                className="gap-1.5"
                onClick={() => {
                  setIsEditing(true)
                  setUserForm({
                    name: user.name,
                    hourlyRate: String(user.hourlyRate),
                    currency: user.currency,
                    roundPoints: user.roundPoints,
                  })
                  setUserError(null)
                }}
              >
                <Pencil className="size-3.5" />
                編輯
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <form onSubmit={handleUserSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="s-name">名稱</Label>
                <Input
                  id="s-name"
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="s-rate">
                  時薪{" "}
                  <span className="text-xs text-muted-foreground">
                    （每小時價值，單位：點）
                  </span>
                </Label>
                <Input
                  id="s-rate"
                  type="number"
                  min={1}
                  step={1}
                  value={userForm.hourlyRate}
                  onChange={(e) => setUserForm({ ...userForm, hourlyRate: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="s-currency">幣別</Label>
                <select
                  id="s-currency"
                  value={userForm.currency}
                  onChange={(e) => setUserForm({ ...userForm, currency: e.target.value })}
                  className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="TWD">TWD（新台幣）</option>
                  <option value="USD">USD（美元）</option>
                  <option value="JPY">JPY（日圓）</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <input
                  id="s-round"
                  type="checkbox"
                  className="size-4 rounded border-input accent-primary"
                  checked={userForm.roundPoints}
                  onChange={(e) => setUserForm({ ...userForm, roundPoints: e.target.checked })}
                />
                <Label htmlFor="s-round" className="cursor-pointer">
                  點數四捨五入
                </Label>
              </div>

              {userError && (
                <p className="flex items-center gap-2 text-sm text-destructive">
                  <AlertCircle className="size-4" />
                  {userError}
                </p>
              )}

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => { setIsEditing(false); setUserError(null) }}
                >
                  <X className="size-4 mr-1" />
                  取消
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={userSubmitting || !userForm.name.trim()}
                >
                  {userSubmitting ? "儲存中…" : "儲存設定"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {userSuccess && (
                <div className="flex items-center gap-2 rounded-lg bg-green-50 dark:bg-green-900/20 px-3 py-2 text-sm text-green-700 dark:text-green-400">
                  <CheckCircle2 className="size-4" />
                  設定已儲存
                </div>
              )}
              <InfoRow label="名稱" value={user.name} />
              <InfoRow
                label="時薪"
                value={`${pts(user.hourlyRate)} pts/hr`}
              />
              <InfoRow
                label="幣別"
                value={<Badge variant="secondary">{user.currency}</Badge>}
              />
              <InfoRow
                label="四捨五入"
                value={
                  <Badge variant={user.roundPoints ? "default" : "outline"}>
                    {user.roundPoints ? "開啟" : "關閉"}
                  </Badge>
                }
              />
              <div className="border-t border-border pt-3 mt-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Coins className="size-4" />
                  <span>目前點數餘額</span>
                  <span className="ml-auto text-xl font-bold text-foreground">
                    {pts(user.pointsBalance)}
                  </span>
                </div>
                <div className="mt-1.5 flex gap-4 text-xs text-muted-foreground">
                  <span>累積獲得 {pts(user.totalPointsEarned)}</span>
                  <span>累積花費 {pts(user.totalPointsSpent)}</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── 手動調整點數 ── */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <SlidersHorizontal className="size-4" />
            手動調整點數
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdjust} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="a-amount">
                調整點數{" "}
                <span className="text-xs text-muted-foreground">
                  （正數增加，負數減少）
                </span>
              </Label>
              <Input
                id="a-amount"
                type="number"
                step={1}
                placeholder="例：100 或 -50"
                value={adjustForm.amount}
                onChange={(e) => setAdjustForm({ ...adjustForm, amount: e.target.value })}
              />
              {adjustForm.amount && !isNaN(amountNum) && amountNum !== 0 && (
                <p className={`text-xs ${amountNum > 0 ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>
                  {amountNum > 0
                    ? `將增加 ${pts(amountNum)} 點`
                    : `將減少 ${pts(Math.abs(amountNum))} 點（目前餘額 ${pts(user.pointsBalance)}）`}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="a-note">調整原因（必填）</Label>
              <Textarea
                id="a-note"
                rows={2}
                placeholder="例：手動補正"
                value={adjustForm.note}
                onChange={(e) => setAdjustForm({ ...adjustForm, note: e.target.value })}
              />
            </div>

            {adjustSuccess && (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 dark:bg-green-900/20 px-3 py-2 text-sm text-green-700 dark:text-green-400">
                <CheckCircle2 className="size-4" />
                {adjustSuccess}
              </div>
            )}
            {adjustError && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="size-4" />
                {adjustError}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={adjustDisabled}>
              {adjustSubmitting ? "送出中…" : "送出調整"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

function InfoRow({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}
