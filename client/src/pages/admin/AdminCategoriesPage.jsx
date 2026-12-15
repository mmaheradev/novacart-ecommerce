import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryService } from '../../services/categoryService';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [subcategoriesText, setSubcategoriesText] = useState('');

  const loadCategories = async () => {
    try {
      const res = await categoryService.getCategories(true);
      setCategories(res.categories || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await categoryService.createCategory({
        name,
        description,
        image,
        subcategories: subcategoriesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setName('');
      setDescription('');
      setImage('');
      setSubcategoriesText('');
      toast.success('Category created');
      loadCategories();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await categoryService.deleteCategory(id);
      toast.success('Category deleted');
      loadCategories();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
        <p className="text-sm text-zinc-500">
          Organize store departments and subcategories
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5 grid sm:grid-cols-2 gap-4"
      >
        <input
          required
          placeholder="Category Name (e.g. Accessories)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
        />
        <input
          placeholder="Subcategories (comma-separated)"
          value={subcategoriesText}
          onChange={(e) => setSubcategoriesText(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
        />
        <input
          placeholder="Image URL (optional)"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
        />
        <input
          placeholder="Short description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
        />
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFD600] text-black font-semibold text-sm font-semibold"
          >
            <Plus size={16} /> Add Category
          </button>
        </div>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat._id}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5 flex justify-between items-start gap-3"
          >
            <div>
              <h3 className="font-bold">{cat.name}</h3>
              <p className="text-xs text-zinc-500 mt-1">
                {cat.productCount || 0} products
              </p>
              {cat.subcategories?.length > 0 && (
                <p className="text-xs text-amber-700 dark:text-[#FFD600] mt-2">
                  {cat.subcategories.map((s) => s.name).join(', ')}
                </p>
              )}
            </div>
            <button
              onClick={() => handleDelete(cat._id)}
              className="p-1.5 text-zinc-400 hover:text-rose-600"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
