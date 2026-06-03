import Link from "next/link"
import { AppLayout } from "@/components/layout/AppLayout"
import { HistoryTabs } from "./_components/HistoryTabs"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ArrowLeft } from "lucide-react"

export default function HistoryPage() {
  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "-ml-1"
            )}
            aria-label="返回首頁"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <h1 className="text-xl font-bold">歷史紀錄</h1>
        </div>
        <HistoryTabs />
      </div>
    </AppLayout>
  )
}
