export const dynamic = "force-dynamic"

import Link from "next/link"
import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getDashboardData } from "@/lib/data"
import {
  Coins,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  Trophy,
  ShoppingBag,
  Plus,
  Gift,
  History,
} from "lucide-react"

function pts(n: number) {
  return n.toLocaleString("zh-TW")
}

export default async function DashboardPage() {
  const { user, weeklyEarned, monthlyEarned, topTask, redeemedCount } =
    await getDashboardData()

  if (!user) {
    throw new Error("找不到使用者資料，請確認資料庫是否正確初始化。")
  }

  const { pointsBalance, totalPointsEarned, totalPointsSpent } = user

  return (
    <AppLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold">做自己的老闆</h1>
            <p className="text-sm text-muted-foreground">嗨，{user.name}！</p>
          </div>
          <Badge variant="secondary" className="text-xs">
            {user.currency}
          </Badge>
        </div>

        {/* 點數餘額 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <Coins className="size-4" />
              目前點數餘額
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-end gap-2">
              <span className="text-5xl font-bold tabular-nums">
                {pts(pointsBalance)}
              </span>
              <span className="mb-1 text-sm text-muted-foreground">pts</span>
            </div>
            <div className="flex gap-4 text-xs">
              <span className="flex items-center gap-1 text-muted-foreground">
                <TrendingUp className="size-3 text-green-600" />
                累積獲得&nbsp;
                <span className="font-medium text-foreground">
                  {pts(totalPointsEarned)}
                </span>
              </span>
              <span className="flex items-center gap-1 text-muted-foreground">
                <TrendingDown className="size-3 text-red-500" />
                累積花費&nbsp;
                <span className="font-medium text-foreground">
                  {pts(totalPointsSpent)}
                </span>
              </span>
            </div>
          </CardContent>
        </Card>

        {/* 本週 / 本月 */}
        <div className="grid grid-cols-2 gap-3">
          <Card size="sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarDays className="size-3" />
                本週獲得
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold tabular-nums">
                {pts(weeklyEarned)}
              </p>
              <p className="text-xs text-muted-foreground">pts</p>
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-1 text-xs text-muted-foreground">
                <TrendingUp className="size-3" />
                本月獲得
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold tabular-nums">
                {pts(monthlyEarned)}
              </p>
              <p className="text-xs text-muted-foreground">pts</p>
            </CardContent>
          </Card>
        </div>

        {/* 最常完成任務 */}
        <Card size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <Trophy className="size-4" />
              最常完成任務
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topTask ? (
              <div className="flex items-center justify-between">
                <span className="font-medium">{topTask.name}</span>
                <Badge variant="secondary">{topTask.count} 次</Badge>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">尚無紀錄，快去完成第一個任務！</p>
            )}
          </CardContent>
        </Card>

        {/* 已兌換商品 */}
        <Card size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <ShoppingBag className="size-4" />
              已兌換商品
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-semibold">{redeemedCount}</span>
              <span className="text-sm text-muted-foreground">件</span>
            </div>
          </CardContent>
        </Card>

        {/* 快速操作 */}
        <div className="flex gap-3 pt-1">
          <Link
            href="/log"
            className={cn(buttonVariants({ variant: "default" }), "flex-1 gap-2")}
          >
            <Plus className="size-4" />
            記錄任務
          </Link>
          <Link
            href="/rewards"
            className={cn(buttonVariants({ variant: "outline" }), "flex-1 gap-2")}
          >
            <Gift className="size-4" />
            查看商品
          </Link>
        </div>

        {/* 次要操作 */}
        <Link
          href="/history"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "w-full gap-2 text-muted-foreground"
          )}
        >
          <History className="size-4" />
          查看歷史紀錄
        </Link>
      </div>
    </AppLayout>
  )
}
