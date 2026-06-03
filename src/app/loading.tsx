import { AppLayout } from "@/components/layout/AppLayout"

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-muted ${className ?? ""}`}
    />
  )
}

export default function DashboardLoading() {
  return (
    <AppLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="space-y-1">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-4 w-24" />
        </div>

        {/* Balance card */}
        <div className="rounded-xl bg-card ring-1 ring-foreground/10 p-4 space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-28" />
          <div className="flex gap-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-card ring-1 ring-foreground/10 p-3 space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-8 w-20" />
          </div>
          <div className="rounded-xl bg-card ring-1 ring-foreground/10 p-3 space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-8 w-20" />
          </div>
        </div>

        {/* Info cards */}
        <div className="rounded-xl bg-card ring-1 ring-foreground/10 p-3 space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-5 w-32" />
        </div>
        <div className="rounded-xl bg-card ring-1 ring-foreground/10 p-3 space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-5 w-20" />
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <Skeleton className="h-9 flex-1 rounded-lg" />
          <Skeleton className="h-9 flex-1 rounded-lg" />
        </div>
      </div>
    </AppLayout>
  )
}
