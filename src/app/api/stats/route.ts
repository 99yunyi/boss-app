import { getDashboardData } from "@/lib/data"
import { ok, serverError } from "@/lib/api"

export async function GET() {
  try {
    const { user, weeklyEarned, monthlyEarned, topTask, redeemedCount } =
      await getDashboardData()

    if (!user) return ok(null)

    return ok({
      pointsBalance: user.pointsBalance,
      totalEarned: user.totalPointsEarned,
      totalSpent: user.totalPointsSpent,
      weeklyEarned,
      monthlyEarned,
      topTask,
      redeemedCount,
    })
  } catch (e) {
    return serverError(e)
  }
}
