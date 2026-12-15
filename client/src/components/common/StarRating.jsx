import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, count, size = 16 }) {
  const rounded = Math.round(rating * 2) / 2;
  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={
              star <= rounded
                ? 'fill-[#FFD600] text-[#FFD600]'
                : 'text-zinc-300 dark:text-zinc-700'
            }
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
          ({count})
        </span>
      )}
    </div>
  );
}
