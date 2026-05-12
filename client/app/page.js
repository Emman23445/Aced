import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-green-800 via-green-700 to-emerald-600 flex flex-col items-center justify-center text-white px-4 relative overflow-hidden">

      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-white/5 rounded-full -translate-x-32 -translate-y-32" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-32 translate-y-32" />

      {/* Nav */}
      <nav className="absolute top-0 left-0 right-0 flex justify-between items-center px-8 py-6">
        <h1 className="text-2xl font-bold">Aced 🎓</h1>
        <Link href="/login">
          <button className="border-2 border-white text-white font-bold px-6 py-2 rounded-full hover:bg-white hover:text-green-700 transition">
            Login
          </button>
        </Link>
      </nav>

      {/* Hero */}
      <div className="text-center max-w-2xl z-10">
        <div className="inline-block bg-white/20 text-white text-sm font-bold px-4 py-2 rounded-full mb-6 border border-white/30">
           Built for Nigerian Students
        </div>
        <h1 className="text-6xl font-black mb-6 leading-tight">
          Ace Your <span className="text-yellow-300">JAMB</span> &{' '}
          <span className="text-yellow-300">WAEC</span> Exams
        </h1>
        <p className="text-xl text-green-100 mb-10 leading-relaxed">
          Practice with real past questions, get instant feedback, and track your progress — completely free.
        </p>

        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/register">
            <button className="bg-yellow-400 text-green-900 font-black px-10 py-4 rounded-full text-lg hover:bg-yellow-300 transition shadow-lg">
              Start Practising Free 🚀
            </button>
          </Link>
          <Link href="/login">
            <button className="border-2 border-white text-white font-bold px-10 py-4 rounded-full text-lg hover:bg-white hover:text-green-700 transition">
              Login
            </button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-20 grid grid-cols-3 gap-6 text-center z-10 w-full max-w-lg">
        <div className="bg-white/10 p-6 rounded-2xl border border-white/20">
          <p className="text-4xl font-black text-yellow-300">5+</p>
          <p className="text-green-200 text-sm mt-1">Subjects</p>
        </div>
        <div className="bg-white/10 p-6 rounded-2xl border border-white/20">
          <p className="text-4xl font-black text-yellow-300">200+</p>
          <p className="text-green-200 text-sm mt-1">Questions</p>
        </div>
        <div className="bg-white/10 p-6 rounded-2xl border border-white/20">
          <p className="text-4xl font-black text-yellow-300">Free</p>
          <p className="text-green-200 text-sm mt-1">Forever</p>
        </div>
      </div>

      {/* Features */}
      <div className="mt-8 grid grid-cols-3 gap-4 max-w-lg w-full z-10">
        {[
          { icon: '📝', text: 'Real Past Questions' },
          { icon: '⏱', text: 'Timed Mock Tests' },
          { icon: '📊', text: 'Track Progress' },
        ].map((f) => (
          <div key={f.text} className="flex items-center gap-2 bg-white/10 rounded-xl px-4 py-3 border border-white/20">
            <span className="text-xl">{f.icon}</span>
            <span className="text-sm font-medium text-green-100">{f.text}</span>
          </div>
        ))}
      </div>
    </main>
  );
}