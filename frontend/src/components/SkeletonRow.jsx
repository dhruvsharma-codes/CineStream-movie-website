export default function SkeletonRow() {
  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="shimmer mb-4 h-7 w-44 rounded" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="shimmer h-72 w-48 shrink-0 rounded" />
        ))}
      </div>
    </div>
  );
}
