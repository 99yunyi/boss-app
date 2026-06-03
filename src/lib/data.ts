import { prisma } from "@/lib/prisma"

export const USER_ID = "default-user"

function weekStart(): Date {
  const now = new Date()
  const day = now.getDay()
  const diff = now.getDate() - day + (day === 0 ? -6 : 1)
  const d = new Date(now)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function monthStart(): Date {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), 1)
}

export async function getDashboardData() {
  const ws = weekStart()
  const ms = monthStart()

  const [user, weeklyLogs, monthlyLogs, taskGroups, redeemedCount] =
    await Promise.all([
      prisma.user.findUnique({ where: { id: USER_ID } }),
      prisma.taskLog.findMany({
        where: { userId: USER_ID, completedAt: { gte: ws } },
        select: { pointsEarned: true },
      }),
      prisma.taskLog.findMany({
        where: { userId: USER_ID, completedAt: { gte: ms } },
        select: { pointsEarned: true },
      }),
      // count desc → 最近完成 desc → 名稱 asc（穩定排序）
      prisma.taskLog.groupBy({
        by: ["taskName"],
        where: { userId: USER_ID },
        _count: { id: true },
        _max: { completedAt: true },
        orderBy: [
          { _count: { id: "desc" } },
          { _max: { completedAt: "desc" } },
          { taskName: "asc" },
        ],
        take: 1,
      }),
      prisma.reward.count({ where: { status: "REDEEMED" } }),
    ])

  return {
    user,
    weeklyEarned: weeklyLogs.reduce((s, l) => s + l.pointsEarned, 0),
    monthlyEarned: monthlyLogs.reduce((s, l) => s + l.pointsEarned, 0),
    topTask: taskGroups[0]
      ? { name: taskGroups[0].taskName, count: taskGroups[0]._count.id }
      : null,
    redeemedCount,
  }
}
