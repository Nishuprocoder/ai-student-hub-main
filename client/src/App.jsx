/**
 * Main App: routing and layout wrapper
 */
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import ResumeGenerator from './pages/ResumeGenerator';
import NotesGenerator from './pages/NotesGenerator';
import CodeGenerator from './pages/CodeGenerator';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        {/* Simple top nav */}
        <header className="bg-white border-b border-slate-200 px-4 py-3">
          <nav className="max-w-3xl mx-auto flex items-center justify-between">
            <Link to="/" className="text-lg font-semibold text-slate-800 hover:text-indigo-600">
              AI Student Hub
            </Link>
            <div className="flex gap-4">
              <Link to="/resume" className="text-slate-600 hover:text-indigo-600 text-sm font-medium">
                Resume
              </Link>
              <Link to="/notes" className="text-slate-600 hover:text-indigo-600 text-sm font-medium">
                Notes
              </Link>
              <Link to="/code" className="text-slate-600 hover:text-indigo-600 text-sm font-medium">
                Code
              </Link>
            </div>
          </nav>
        </header>

        <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/resume" element={<ResumeGenerator />} />
            <Route path="/notes" element={<NotesGenerator />} />
            <Route path="/code" element={<CodeGenerator />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
