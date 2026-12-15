import { Link } from 'react-router-dom';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/50">
      {Icon && (
        <div className="h-14 w-14 rounded-full bg-[#FFD600]/15 text-amber-700 dark:text-[#FFD600] flex items-center justify-center mb-4">
          <Icon size={26} strokeWidth={1.75} />
        </div>
      )}
      <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 max-w-md">
          {description}
        </p>
      )}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center px-5 py-2.5 rounded-lg bg-[#FFD600] hover:bg-[#E6C000] text-black text-sm font-semibold transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          onClick={onAction}
          className="mt-5 inline-flex items-center px-5 py-2.5 rounded-lg bg-[#FFD600] hover:bg-[#E6C000] text-black text-sm font-semibold transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
