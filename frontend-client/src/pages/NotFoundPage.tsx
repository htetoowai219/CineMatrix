import { Link } from "react-router";
import { Film, ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-[75vh] bg-slate-950 text-white flex items-center justify-center px-4 pt-24 pb-16">
      <div className="max-w-md w-full text-center bg-slate-900/70 border border-slate-800 rounded-2xl p-8 sm:p-10 shadow-xl">
        <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-red-600/15 border border-red-600/40 flex items-center justify-center">
          <Film className="w-7 h-7 text-red-500" />
        </div>
        <p className="text-red-500 text-xs font-bold uppercase tracking-widest mb-2">
          Error 404
        </p>
        <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-wide text-white mb-3">
          Page Not Found
        </h1>
        <p className="text-slate-400 text-sm mb-7 leading-relaxed">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs uppercase tracking-wider px-6 py-3 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
