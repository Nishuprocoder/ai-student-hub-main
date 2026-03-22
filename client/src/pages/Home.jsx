/**
 * Landing page - links to Resume and Notes tools
 */
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="text-center py-12">
      <h1 className="text-3xl font-bold text-slate-800 mb-2">AI Student Hub</h1>
      <p className="text-slate-600 mb-10">Generate resumes, notes, and code in one place.</p>

      <div className="grid gap-6 sm:grid-cols-2">
        <Link
          to="/resume"
          className="block p-6 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md transition"
        >
          <span className="text-2xl">📄</span>
          <h2 className="text-xl font-semibold text-slate-800 mt-2">Resume Generator</h2>
          <p className="text-slate-600 text-sm mt-1">Build a clean resume from your details.</p>
        </Link>
        <Link
          to="/notes"
          className="block p-6 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md transition"
        >
          <span className="text-2xl">📝</span>
          <h2 className="text-xl font-semibold text-slate-800 mt-2">Notes Generator</h2>
          <p className="text-slate-600 text-sm mt-1">Create structured notes from a topic or text.</p>
        </Link>
        <Link
          to="/code"
          className="block p-6 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md transition"
        >
          <span className="text-2xl">💻</span>
          <h2 className="text-xl font-semibold text-slate-800 mt-2">Code Generator</h2>
          <p className="text-slate-600 text-sm mt-1">Generate beginner-friendly code in multiple languages.</p>
        </Link>
      </div>
    </div>
  );
}

export default Home;
