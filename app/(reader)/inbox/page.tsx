export default function InboxPage() {
  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-border h-14 flex items-center px-4">
        <h1 className="text-lg font-semibold">Inbox</h1>
      </header>
      <main className="flex-1 p-4">
        <p className="text-muted-foreground">
          Main content area - articles will be displayed here
        </p>
      </main>
    </div>
  )
}
