import { BottomNav } from "./BottomNav"

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-lg pb-20 px-4 pt-4">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
