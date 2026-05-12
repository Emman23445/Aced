'use client';
import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '../utils/api';

function Calculator() {
  const [display, setDisplay] = useState('0');
  const [prev, setPrev] = useState(null);
  const [operator, setOperator] = useState(null);
  const [reset, setReset] = useState(false);

  const handleNumber = (num) => {
    if (display === '0' || reset) {
      setDisplay(String(num));
      setReset(false);
    } else {
      setDisplay(display + num);
    }
  };

  const handleOperator = (op) => {
    setPrev(parseFloat(display));
    setOperator(op);
    setReset(true);
  };

  const handleEquals = () => {
    if (!operator || prev === null) return;
    const curr = parseFloat(display);
    let result;
    switch (operator) {
      case '+': result = prev + curr; break;
      case '-': result = prev - curr; break;
      case '×': result = prev * curr; break;
      case '÷': result = curr !== 0 ? prev / curr : 'Error'; break;
      case '%': result = prev % curr; break;
      default: return;
    }
    setDisplay(String(parseFloat(result.toFixed(8))));
    setPrev(null);
    setOperator(null);
    setReset(true);
  };

  const handleClear = () => {
    setDisplay('0');
    setPrev(null);
    setOperator(null);
    setReset(false);
  };

  const handleDecimal = () => {
    if (!display.includes('.')) setDisplay(display + '.');
  };

  const handleToggleSign = () => {
    setDisplay(String(parseFloat(display) * -1));
  };

  const handleSqrt = () => {
    const val = parseFloat(display);
    setDisplay(String(parseFloat(Math.sqrt(val).toFixed(8))));
  };

  const buttons = [
    { label: 'C', action: handleClear, style: 'bg-red-100 text-red-600 font-black' },
    { label: '+/-', action: handleToggleSign, style: 'bg-gray-100 text-gray-700' },
    { label: '%', action: () => handleOperator('%'), style: 'bg-gray-100 text-gray-700' },
    { label: '÷', action: () => handleOperator('÷'), style: 'bg-green-600 text-white font-black' },
    { label: '7', action: () => handleNumber('7'), style: 'bg-white text-gray-800' },
    { label: '8', action: () => handleNumber('8'), style: 'bg-white text-gray-800' },
    { label: '9', action: () => handleNumber('9'), style: 'bg-white text-gray-800' },
    { label: '×', action: () => handleOperator('×'), style: 'bg-green-600 text-white font-black' },
    { label: '4', action: () => handleNumber('4'), style: 'bg-white text-gray-800' },
    { label: '5', action: () => handleNumber('5'), style: 'bg-white text-gray-800' },
    { label: '6', action: () => handleNumber('6'), style: 'bg-white text-gray-800' },
    { label: '-', action: () => handleOperator('-'), style: 'bg-green-600 text-white font-black' },
    { label: '1', action: () => handleNumber('1'), style: 'bg-white text-gray-800' },
    { label: '2', action: () => handleNumber('2'), style: 'bg-white text-gray-800' },
    { label: '3', action: () => handleNumber('3'), style: 'bg-white text-gray-800' },
    { label: '+', action: () => handleOperator('+'), style: 'bg-green-600 text-white font-black' },
    { label: '√', action: handleSqrt, style: 'bg-white text-gray-800' },
    { label: '0', action: () => handleNumber('0'), style: 'bg-white text-gray-800' },
    { label: '.', action: handleDecimal, style: 'bg-white text-gray-800' },
    { label: '=', action: handleEquals, style: 'bg-green-700 text-white font-black' },
  ];

  return (
    <div className="bg-gray-50 rounded-3xl p-4 shadow-xl border border-gray-200 w-72">
      <p className="text-xs text-gray-400 font-bold uppercase mb-2 px-1">Calculator 🧮</p>

      {/* Display */}
      <div className="bg-green-700 rounded-2xl px-4 py-3 mb-3 text-right">
        {operator && (
          <p className="text-green-300 text-xs">{prev} {operator}</p>
        )}
        <p className="text-white text-3xl font-black truncate">{display}</p>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-4 gap-2">
        {buttons.map((btn, i) => (
          <button
            key={i}
            onClick={btn.action}
            className={`${btn.style} rounded-xl py-3 text-lg font-bold shadow-sm hover:opacity-80 transition active:scale-95`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ExamContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const subject = searchParams.get('subject');
  const examType = searchParams.get('examType');

  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  const [showCalc, setShowCalc] = useState(false);

  const calcSubjects = ['mathematics', 'physics', 'chemistry'];
  const needsCalc = calcSubjects.includes(subject?.toLowerCase());

  useEffect(() => { fetchQuestions(); }, []);

  useEffect(() => {
    if (questions.length === 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timer); handleSubmit(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [questions]);

  const fetchQuestions = async () => {
    try {
      const res = await api.get(`/questions?subject=${subject}&examType=${examType}&limit=10`);
      setQuestions(res.data.questions);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const formatted = questions.map(q => ({
        questionId: q._id,
        selectedAnswer: answers[q._id] || '',
      }));
      const res = await api.post('/tests/submit', {
        subject, examType,
        answers: formatted,
        timeTaken: 600 - timeLeft,
      });
      localStorage.setItem('lastResult', JSON.stringify(res.data));
      router.push('/results');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const timerColor = timeLeft < 60 ? 'bg-red-500' : timeLeft < 180 ? 'bg-yellow-500' : 'bg-green-600';

  if (loading) return (
    <main className="min-h-screen bg-green-700 flex flex-col items-center justify-center text-white gap-4">
      <div className="text-5xl animate-bounce">📚</div>
      <p className="text-2xl font-bold">Loading questions...</p>
      <p className="text-green-200">Get ready to ace it!</p>
    </main>
  );

  const question = questions[current];
  const answered = Object.keys(answers).length;
  const progress = ((current + 1) / questions.length) * 100;

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-green-700 text-white px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-md">
        <div>
          <h1 className="text-lg font-black capitalize">{subject} 📝</h1>
          <p className="text-green-200 text-xs">{examType?.toUpperCase()} • {questions.length} Questions</p>
        </div>
        <div className="flex items-center gap-3">
          {needsCalc && (
            <button
              onClick={() => setShowCalc(!showCalc)}
              className={`font-bold text-sm px-3 py-2 rounded-full transition ${
                showCalc ? 'bg-yellow-400 text-green-900' : 'bg-white/20 text-white'
              }`}
            >
              🧮 Calc
            </button>
          )}
          <div className={`${timerColor} font-black text-lg px-5 py-2 rounded-full transition-colors`}>
            ⏱ {formatTime(timeLeft)}
          </div>
        </div>
      </nav>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 h-1.5">
        <div
          className="bg-green-500 h-1.5 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Calculator */}
        {needsCalc && showCalc && (
          <div className="mb-6 flex justify-center">
            <Calculator />
          </div>
        )}

        {/* Question counter */}
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm font-bold text-gray-500">
            Question {current + 1} <span className="text-gray-300">/ {questions.length}</span>
          </span>
          <span className="text-sm font-bold text-green-600">
            {answered} answered ✓
          </span>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm mb-5 border border-gray-100">
          <div className="flex items-start gap-3">
            <span className="bg-green-700 text-white font-black text-sm px-3 py-1 rounded-full shrink-0">
              Q{current + 1}
            </span>
            <p
              className="text-gray-800 font-medium text-lg leading-relaxed"
              dangerouslySetInnerHTML={{ __html: question?.question }}
            />
          </div>
        </div>

        {/* Options */}
        <div className="flex flex-col gap-3 mb-8">
          {question && Object.entries(question.options).map(([key, value]) => {
            if (!value) return null;
            const selected = answers[question._id] === key;
            return (
              <button
                key={key}
                onClick={() => handleAnswer(question._id, key)}
                className={`w-full text-left px-5 py-4 rounded-2xl font-medium transition-all border-2 flex items-center gap-4 ${
                  selected
                    ? 'bg-green-700 text-white border-green-700 shadow-md scale-[1.01]'
                    : 'bg-white text-gray-700 border-gray-100 hover:border-green-400 hover:shadow-sm'
                }`}
              >
                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
                  selected ? 'bg-white text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  {key.toUpperCase()}
                </span>
                {value}
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="flex gap-3">
          <button
            onClick={() => setCurrent(prev => Math.max(0, prev - 1))}
            disabled={current === 0}
            className="flex-1 bg-white border-2 border-gray-200 text-gray-600 font-bold py-3 rounded-2xl hover:border-green-500 transition disabled:opacity-30"
          >
            ← Prev
          </button>
          {current < questions.length - 1 ? (
            <button
              onClick={() => setCurrent(prev => prev + 1)}
              className="flex-1 bg-green-700 text-white font-bold py-3 rounded-2xl hover:bg-green-800 transition"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-yellow-400 text-green-900 font-black py-3 rounded-2xl hover:bg-yellow-300 transition disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : '✅ Submit Test'}
            </button>
          )}
        </div>

        {/* Question dots */}
        <div className="flex flex-wrap gap-2 mt-6 justify-center">
          {questions.map((q, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-8 h-8 rounded-full text-xs font-bold transition ${
                i === current
                  ? 'bg-green-700 text-white'
                  : answers[q._id]
                  ? 'bg-green-200 text-green-800'
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function Exam() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-green-700 flex items-center justify-center text-white text-2xl font-bold">
        Loading... 📚
      </main>
    }>
      <ExamContent />
    </Suspense>
  );
}