import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FolderTree } from 'lucide-react';
import { categoryService } from '../services/categoryService';
import EmptyState from '../components/common/EmptyState';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryService
      .getCategories()
      .then((res) => setCategories(res.categories || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Categories
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
          Explore products organized by department and subcategory
        </p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-xl bg-zinc-200 dark:bg-zinc-800 animate-pulse"
            />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No categories found"
          description="Categories added by the store administrator will appear here."
          actionLabel="Go to Shop"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] hover:border-zinc-300 dark:hover:border-[#FFD600]/60 transition-colors overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/9] bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                {cat.image && (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-semibold text-zinc-950 dark:text-white">
                    {cat.name}
                  </h2>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 tabular-nums shrink-0">
                    {cat.productCount || 0} items
                  </span>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                  {cat.description}
                </p>

                {cat.subcategories?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {cat.subcategories.map((sub) => (
                      <Link
                        key={sub.slug}
                        to={`/shop?category=${cat.slug}&subcategory=${encodeURIComponent(
                          sub.name
                        )}`}
                        className="text-xs font-medium px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:border-[#FFD600] hover:text-zinc-950 dark:hover:text-[#FFD600] transition-colors"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}

                <Link
                  to={`/shop?category=${cat.slug}`}
                  className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 dark:text-[#FFD600] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] rounded w-fit"
                >
                  Browse {cat.name} <ArrowRight size={15} strokeWidth={1.75} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
