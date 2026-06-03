import { AppLayout } from "@/components/layout/AppLayout"

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted ${className ?? ""}`} />
}

export default function HistoryLoading() {
  return (
    <AppLayout>
      <div className="space-y-4">
        <Skeleton className="h-7 w-24" />
        <div className="flex gap-2 border-b border-border pb-px">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
        </div>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-xl bg-card ring-1 ring-foreground/10 p-4 space-y-2">
            <div className="flex justify-between">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-5 w-14" />
            </div>
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    </AppLayout>
  )
}
