"use client"

import { AppLayout } from "@/components/layout/AppLayout"
import { Button } from "@/components/ui/button"
import { AlertCircle } from "lucide-react"

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <AppLayout>
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-destructive/10">
          <AlertCircle className="size-7 text-destructive" />
        </div>
        <div>
          <p className="font-semibold">載入失敗</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {error.message || "無法取得資料，請稍後再試"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={reset}>
          重新載入
        </Button>
      </div>
    </AppLayout>
  )
}
