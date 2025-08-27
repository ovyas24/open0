import { ChatInterface } from '@/components/ChatInterface'

export default function Home() {
  return (
    <main className="h-screen flex flex-col">
      <header className="border-b bg-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Open0 V2</h1>
            <p className="text-sm text-muted-foreground">AI UI Generator with BYOK</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xs text-muted-foreground">
              Self-hosted • Local-first
            </div>
          </div>
        </div>
      </header>
      
      <div className="flex-1 flex overflow-hidden">
        <ChatInterface />
      </div>
    </main>
  )
}