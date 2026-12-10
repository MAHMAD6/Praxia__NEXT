/** Skeleton for a project tab while it loads (the project header stays in place). */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-card shimmer block-28" />
        ))}
      </div>
      <div className="rounded-card shimmer block-80" />
    </div>
  );
}
