export function SourcesTableSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden animate-pulse">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left py-3.5 px-4">
                <div className="h-3 bg-gray-200 rounded w-24"></div>
              </th>
              <th className="text-left py-3.5 px-4">
                <div className="h-3 bg-gray-200 rounded w-16"></div>
              </th>
              <th className="text-center py-3.5 px-4 w-40">
                <div className="h-3 bg-gray-200 rounded w-24 mx-auto"></div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center justify-center gap-3">
                    <div className="h-3 bg-gray-200 rounded w-12"></div>
                    <div className="h-6 bg-gray-200 rounded-full w-11"></div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}