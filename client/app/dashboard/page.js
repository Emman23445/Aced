'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../utils/api';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [examType, setExamType] = useState('jamb');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/login'); return; }
    setUser(JSON.parse(stored));
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/tests/my-tests');
      const tests = res.data;
      if (tests.length > 0) {
        const avg = Math.round(tests.reduce((acc, t) => acc + Math.round((t.score / t.total) * 100), 0) / tests.length);
        setStats({ total: tests.length, avg });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const subjects = [
    { name: 'English', icon: '📝', bg: 'from-blue-500 to-blue-600' },
    { name: 'Mathematics', icon: '🔢', bg: 'from-purple-500 to-purple-600' },
    { name: 'Physics', icon: '⚡', bg: 'from-yellow-500 to-orange-500' },
    { name: 'Chemistry', icon: '🧪', bg: 'from-red-500 to-red-600' },
    { name: 'Biology', icon: '🌱', bg: 'from-green-500 to-green-600' },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-green-700 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Aced 🎓</h1>
        <div className="flex items-center gap-4">
          <span className="text-green-200 text-sm hidden md:block">Hi, {user?.name} 👋</span>
          <button
            onClick={handleLogout}
            className="bg-white text-green-700 font-bold px-4 py-2 rounded-full text-sm hover:bg-green-100 transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-green-700 to-emerald-600 text-white rounded-3xl p-8 mb-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-40 h-40 bg-white/10 rounded-full translate-x-16 -translate-y-16" />
          <div className="absolute right-8 bottom-0 w-24 h-24 bg-white/10 rounded-full translate-y-10" />
          <h2 className="text-3xl font-black mb-1 relative z-10">
            Welcome, {user?.name?.split(' ')[0]}! 🎯
          </h2>
          <p className="text-green-200 relative z-10">Ready to ace your exams today?</p>

          {stats && (
            <div className="flex gap-6 mt-6 relative z-10">
              <div className="bg-white/20 rounded-2xl px-5 py-3 text-center">
                <p className="text-2xl font-black">{stats.total}</p>
                <p className="text-green-200 text-xs">Tests Taken</p>
              </div>
              <div className="bg-white/20 rounded-2xl px-5 py-3 text-center">
                <p className="text-2xl font-black">{stats.avg}%</p>
                <p className="text-green-200 text-xs">Average Score</p>
              </div>
            </div>
          )}
        </div>

        {/* Exam Type Selector */}
        <div className="flex bg-gray-200 rounded-2xl p-1 mb-6">
          <button
            onClick={() => setExamType('jamb')}
            className={`flex-1 py-3 rounded-xl font-black text-sm transition ${
              examType === 'jamb'
                ? 'bg-green-700 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            🎓 JAMB (UTME)
          </button>
          <button
            onClick={() => setExamType('waec')}
            className={`flex-1 py-3 rounded-xl font-black text-sm transition ${
              examType === 'waec'
                ? 'bg-green-700 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            📚 WAEC (SSCE)
          </button>
        </div>

        {/* Subjects */}
        <h3 className="text-xl font-black text-gray-700 mb-4">
          Pick a Subject — <span className="text-green-700 uppercase">{examType}</span> 📚
        </h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 mb-8">
          {subjects.map((subject) => (
            <Link
              key={subject.name}
              href={`/exam?subject=${subject.name.toLowerCase()}&examType=${examType}`}
            >
              <div className={`bg-gradient-to-br ${subject.bg} text-white rounded-2xl p-6 text-center cursor-pointer hover:scale-105 transition shadow-md`}>
                <p className="text-4xl mb-3">{subject.icon}</p>
                <p className="font-bold text-lg">{subject.name}</p>
                <p className="text-white/70 text-xs mt-1">{examType.toUpperCase()} • 10 Questions</p>
              </div>
            </Link>
          ))}
        </div>

        {/* View Results */}
        <Link href="/results">
          <button className="w-full bg-white border-2 border-green-700 text-green-700 font-bold py-4 rounded-2xl hover:bg-green-50 transition flex items-center justify-center gap-2">
            📊 View My Past Results
          </button>
        </Link>
      </div>
    </main>
  );
}