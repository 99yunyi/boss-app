import { AppLayout } from "@/components/layout/AppLayout"

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted ${className ?? ""}`} />
}

export default function SettingsLoading() {
  return (
    <AppLayout>
      <div className="space-y-4">
        <Skeleton className="h-7 w-16" />
        <div className="rounded-xl bg-card ring-1 ring-foreground/10 p-4 space-y-3">
          <Skeleton className="h-5 w-24" />
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex justify-between items-center">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
        <div className="rounded-xl bg-card ring-1 ring-foreground/10 p-4 space-y-3">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </div>
    </AppLayout>
  )
}
