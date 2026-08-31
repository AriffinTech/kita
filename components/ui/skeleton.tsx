export function Skeleton({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={`skeleton ${className}`} style={style} aria-hidden="true" />;
}

export function PlaceTileSkeleton() {
  return (
    <div className="place-tile place-tile--skeleton" aria-hidden="true">
      <Skeleton className="skeleton--img" />
      <Skeleton className="skeleton--text" style={{ width: "70%", height: "1rem" }} />
      <Skeleton className="skeleton--text" style={{ width: "50%", height: "0.8rem", marginTop: 4 }} />
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="hero hero--skeleton" aria-hidden="true">
      <Skeleton className="skeleton--hero" />
    </div>
  );
}
