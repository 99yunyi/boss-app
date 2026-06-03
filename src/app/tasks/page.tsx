export const dynamic = "force-dynamic"

import { AppLayout } from "@/components/layout/AppLayout"
import { TaskManager } from "./_components/TaskManager"
import { prisma } from "@/lib/prisma"

export default async function TasksPage() {
  const tasks = await prisma.task.findMany({
    orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
  })

  return (
    <AppLayout>
      <TaskManager initialTasks={tasks} />
    </AppLayout>
  )
}
