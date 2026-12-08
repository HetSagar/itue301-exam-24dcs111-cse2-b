export default function SkeletonLoader({ rows = 2 }) {
  return <div className="space-y-3" aria-label="Loading content">{Array.from({ length: rows }, (_, index) => <div key={index} className="h-20 animate-pulse rounded-2xl bg-sage" />)}</div>;
}
