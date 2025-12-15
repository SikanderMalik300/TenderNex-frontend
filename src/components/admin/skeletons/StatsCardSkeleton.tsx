export function StatsCardSkeleton() {
  return (
    <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-4 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-purple-200 rounded-lg"></div>
        <div className="flex-1">
          <div className="h-3 bg-purple-200 rounded w-20 mb-2"></div>
          <div className="h-7 bg-purple-200 rounded w-12"></div>
        </div>
      </div>
    </div>
  );
}