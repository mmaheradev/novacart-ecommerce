export default function SkeletonCard() {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-zinc-200 dark:bg-zinc-800" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded" />
        <div className="h-4 w-4/5 bg-zinc-200 dark:bg-zinc-800 rounded" />
        <div className="h-3 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-5 w-1/4 bg-zinc-200 dark:bg-zinc-800 rounded" />
          <div className="h-9 w-20 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
