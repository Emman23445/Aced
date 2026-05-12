'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../utils/api';

export default function Results() {
  const router = useRouter();
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [tab, setTab] = useState('latest');

  useEffect(() => {
    const stored = localStorage.getItem('lastResult');
    if (stored) setResult(JSON.parse(stored));
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/tests/my-tests');
      setHistory(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const getGrade = (percentage) => {
    if (percentage >= 70) return { label: 'Excellent!', emoji: '🎉', color: 'text-green-600', bg: 'bg-green-50' };
    if (percentage >= 50) return { label: 'Good effort!', emoji: '💪', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    return { label: 'Keep practising!', emoji: '📚', color: 'text-red-500', bg: 'bg-red-50' };
  };

  const formatDate = (date) => new Date(date).toLocaleDateString('en-NG', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  const percentage = result?.percentage || 0;
  const grade = getGrade(percentage);

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-green-700 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Aced 🎓</h1>
        <Link href="/dashboard">
          <button className="bg-white text-green-700 font-bold px-4 py-2 rounded-full text-sm hover:bg-green-100 transition">
            🏠 Dashboard
          </button>
        </Link>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-8">

        {/* Score Card */}
        {result && (
          <div className={`${grade.bg} rounded-3xl p-8 text-center mb-6 border border-gray-100 shadow-sm`}>
            <p className="text-gray-500 mb-3 capitalize font-medium">
              {result.mockTest?.subject} — {result.mockTest?.examType?.toUpperCase()}
            </p>

            {/* Circular Score */}
            <div className="relative inline-flex items-center justify-center mb-4">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke={percentage >= 70 ? '#16a34a' : percentage >= 50 ? '#ca8a04' : '#ef4444'}
                  strokeWidth="8"
                  strokeDasharray={`${percentage * 2.51} 251`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute text-center">
                <p className="text-3xl font-black text-gray-800">{percentage}%</p>
              </div>
            </div>

            <p className={`text-2xl font-black ${grade.color} mb-1`}>
              {grade.emoji} {grade.label}
            </p>
            <p className="text-gray-500">
              You scored <strong>{result.score}</strong> out of <strong>{result.total}</strong>
            </p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex bg-gray-200 rounded-2xl p-1 mb-6">
          <button
            onClick={() => setTab('latest')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition ${
              tab === 'latest' ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500'
            }`}
          >
            Answer Breakdown
          </button>
          <button
            onClick={() => setTab('history')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition ${
              tab === 'history' ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500'
            }`}
          >
            Test History ({history.length})
          </button>
        </div>

        {/* Answer Breakdown */}
        {tab === 'latest' && result && (
          <div className="flex flex-col gap-3 mb-8">
            {result.mockTest?.answers?.map((ans, index) => (
              <div
                key={index}
                className={`bg-white rounded-2xl px-5 py-4 shadow-sm flex justify-between items-center border-l-4 ${
                  ans.isCorrect ? 'border-green-500' : 'border-red-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    ans.isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'
                  }`}>
                    {index + 1}
                  </span>
                  <span className="text-gray-700 font-medium">Question {index + 1}</span>
                </div>
                <div className="flex gap-4 text-sm items-center">
                  <span className="text-gray-400">
                    Yours: <strong className="uppercase text-gray-700">{ans.selectedAnswer || '—'}</strong>
                  </span>
                  <span className="text-gray-400">
                    Correct: <strong className="uppercase text-green-600">{ans.correctAnswer}</strong>
                  </span>
                  <span className="text-lg">{ans.isCorrect ? '✅' : '❌'}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* History */}
        {tab === 'history' && (
          <div className="flex flex-col gap-3 mb-8">
            {loadingHistory ? (
              <p className="text-center text-gray-400 py-8">Loading...</p>
            ) : history.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center">
                <p className="text-4xl mb-2">📭</p>
                <p className="text-gray-400">No tests yet. Go practice!</p>
              </div>
            ) : history.map((test, index) => {
              const pct = Math.round((test.score / test.total) * 100);
              const g = getGrade(pct);
              return (
                <div key={index} className="bg-white rounded-2xl px-6 py-4 shadow-sm flex justify-between items-center">
                  <div>
                    <p className="font-bold text-gray-700 capitalize">
                      {test.subject} — {test.examType?.toUpperCase()}
                    </p>
                    <p className="text-sm text-gray-400">{formatDate(test.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-black ${g.color}`}>{pct}%</p>
                    <p className="text-sm text-gray-400">{test.score}/{test.total}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Link href="/dashboard">
          <button className="w-full bg-green-700 text-white font-black py-4 rounded-2xl hover:bg-green-800 transition">
            🎯 Practice Again
          </button>
        </Link>
      </div>
    </main>
  );
}