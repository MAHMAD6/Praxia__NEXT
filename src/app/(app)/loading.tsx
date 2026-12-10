/** Skeleton while an app page loads: title, four stat tiles and two cards, shimmering. */
export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading"
      className="mx-auto flex flex-col gap-6 px-4 py-6 inline-full max-inline-page md:px-6 md:py-8"
    >
      <div className="rounded-control shimmer block-10 inline-56" />
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-card shimmer block-28" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-card shimmer block-64" />
        <div className="rounded-card shimmer block-64" />
      </div>
    </main>
  );
}
