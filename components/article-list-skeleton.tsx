import { Skeleton } from "@/components/ui/skeleton"

interface ArticleListSkeletonProps {
  count?: number
}

function ArticleRowSkeleton() {
  return (
    <div className="flex flex-col gap-1 px-4 py-3 border-b border-border/50">
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Skeleton className="size-2 rounded-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
        <Skeleton className="h-3 w-12" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="size-4 rounded" />
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-1" />
        <Skeleton className="h-3 w-48" />
      </div>
    </div>
  )
}

export function ArticleListSkeleton({ count = 8 }: ArticleListSkeletonProps) {
  return (
    <div className="flex flex-col">
      {Array.from({ length: count }).map((_, i) => (
        <ArticleRowSkeleton key={i} />
      ))}
    </div>
  )
}
