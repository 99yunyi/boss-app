export const dynamic = "force-dynamic"

import { AppLayout } from "@/components/layout/AppLayout"
import { LogTaskForm } from "./_components/LogTaskForm"
import { prisma } from "@/lib/prisma"
import { USER_ID } from "@/lib/data"

export default async function LogPage() {
  const [tasks, user] = await Promise.all([
    prisma.task.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.user.findUnique({ where: { id: USER_ID } }),
  ])

  return (
    <AppLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold">記錄完成任務</h1>
          <p className="text-sm text-muted-foreground">
            完成任務後記錄時間，獲得點數
          </p>
        </div>
        <LogTaskForm
          tasks={tasks}
          hourlyRate={user?.hourlyRate ?? 300}
          roundPoints={user?.roundPoints ?? true}
        />
      </div>
    </AppLayout>
  )
}
