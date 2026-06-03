export const dynamic = "force-dynamic"

import { AppLayout } from "@/components/layout/AppLayout"
import { SettingsPanel } from "./_components/SettingsPanel"
import { prisma } from "@/lib/prisma"
import { USER_ID } from "@/lib/data"

export default async function SettingsPage() {
  const user = await prisma.user.findUnique({ where: { id: USER_ID } })

  if (!user) throw new Error("找不到使用者資料")

  return (
    <AppLayout>
      <SettingsPanel initialUser={user} />
    </AppLayout>
  )
}
