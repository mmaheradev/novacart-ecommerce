import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container-page py-24 text-center space-y-4">
      <p className="text-6xl font-extrabold text-amber-700 dark:text-[#FFD600]">404</p>
      <h1 className="text-2xl font-bold">Page Not Found</h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-block mt-4 px-6 py-2.5 rounded-xl bg-[#FFD600] hover:bg-[#E6C000] text-black font-semibold text-sm font-semibold"
      >
        Back to Home
      </Link>
    </div>
  );
}
