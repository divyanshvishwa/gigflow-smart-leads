import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-5xl font-bold text-slate-900 dark:text-slate-100">404</h1>
      <p className="mt-2 text-slate-500">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/dashboard" className="mt-6 text-brand-600 hover:underline">
        Go to dashboard
      </Link>
    </div>
  );
}
