import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, BookOpen, Clock, BarChart3, PlusCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import apiClient from './api/client';
import PomodoroTimer from './components/PomodoroTimer';

// Mock Auth wrapper
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

// --- PAGES ---

function Login({ setAuth }) {
  const [form, setForm] = useState({ email: 'student@example.com', password: 'password123' });
  
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // In production, real login call:
      // const res = await apiClient.post('/auth/login', form);
      // localStorage.setItem('token', res.data.token);
      localStorage.setItem('token', 'dummy-token');
      localStorage.setItem('userName', 'Alex Smith');
      window.location.href = '/';
    } catch (err) { alert('Login failed'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded-xl shadow-lg w-96 border border-gray-100">
        <h2 className="text-2xl font-bold text-center mb-6 text-indigo-600">Smart Study Planner</h2>
        <div className="space-y-4">
          <input 
            type="email" placeholder="Email" 
            className="w-full p-3 border rounded-lg" 
            value={form.email}
            onChange={e => setForm({...form, email: e.target.value})}
          />
          <input 
            type="password" placeholder="Password" 
            className="w-full p-3 border rounded-lg"
            value={form.password}
            onChange={e => setForm({...form, password: e.target.value})}
          />
          <button className="w-full bg-primary text-white p-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
            Login
          </button>
        </div>
      </form>
    </div>
  );
}

function Dashboard() {
  const [subjects, setSubjects] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // For demo purposes, we define dummy subjects if DB is empty
      const res = await apiClient.get('/subjects');
      if (res.data.length === 0) {
        setSubjects([
          { name: 'Quantum Physics', difficulty: 9, confidence: 3, deadline: '2023-12-25' },
          { name: 'Linear Algebra', difficulty: 7, confidence: 6, deadline: '2023-12-28' },
          { name: 'Modern History', difficulty: 4, confidence: 8, deadline: '2023-12-30' }
        ]);
      } else {
        setSubjects(res.data);
      }
    } catch (e) { console.error(e); }
  };

  const generateAI = async () => {
    setLoading(true);
    try {
      // We'll mock the AI call with static data for local survival if Flask is not running
      // const res = await apiClient.get('/schedule/generate');
      // setSchedule(res.data.schedule);
      
      // Artificial delay
      setTimeout(() => {
        setSchedule([
            { date: 'Monday', tasks: [{ time: '9:00 AM', subject: 'Quantum Physics' }, { time: '11:00 AM', subject: 'Linear Algebra' }] },
            { date: 'Tuesday', tasks: [{ time: '9:00 AM', subject: 'Modern History' }, { time: '11:00 AM', subject: 'Quantum Physics' }] }
        ]);
        setLoading(false);
      }, 1500);
    } catch (e) { setLoading(false); alert("Ensure Python AI service is running"); }
  };

  const chartData = subjects.map(s => ({ name: s.name, level: s.confidence }));

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Welcome, Alex! 👋</h1>
          <p className="text-gray-500">Your AI-generated roadmap is ready.</p>
        </div>
        <button 
          onClick={generateAI}
          disabled={loading}
          className="bg-primary text-white px-6 py-3 rounded-xl font-medium shadow-md flex items-center gap-2 hover:bg-indigo-700 transition"
        >
          {loading ? 'Thinking...' : <><Clock size={20}/> Generate AI Plan</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Subjects & Stats */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <BookOpen className="text-primary" /> My Subjects
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjects.map((sub, i) => (
                <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-gray-700">{sub.name}</h4>
                    <span className={`px-2 py-1 text-xs rounded ${sub.difficulty > 7 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                      Diff: {sub.difficulty}/10
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div className="bg-primary h-2 rounded-full" style={{width: `${sub.confidence * 10}%`}}></div>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">Confidence Level: {sub.confidence * 10}%</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <BarChart3 className="text-primary" /> Progress Over Time
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="level" stroke="#6366f1" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column: Timer & Schedule */}
        <div className="space-y-8">
          <PomodoroTimer />
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Calendar className="text-primary" /> Weekly Plan
            </h3>
            <div className="space-y-4">
              {schedule.length > 0 ? schedule.map((day, i) => (
                <div key={i} className="border-l-4 border-primary pl-4 py-2">
                  <p className="text-sm font-bold text-gray-500 uppercase">{day.date}</p>
                  {day.tasks.map((t, j) => (
                    <div key={j} className="mt-2 text-sm text-gray-700">
                      <span className="font-semibold">{t.time}:</span> {t.subject}
                    </div>
                  ))}
                </div>
              )) : (
                <p className="text-gray-400 text-sm italic">Generate a plan to see your schedule...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 font-sans">
        <nav className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 font-black text-2xl text-primary">
              <div className="bg-primary text-white p-1 rounded-lg"><LayoutDashboard size={24}/></div>
              <span>STRIVE AI</span>
            </div>
            <div className="flex gap-6 text-gray-600 font-medium">
              <Link to="/" className="hover:text-primary transition">Dashboard</Link>
              <Link to="/planner" className="hover:text-primary transition">Planner</Link>
              <button onClick={() => { localStorage.clear(); window.location.href = '/login'; }} className="text-red-500">Logout</button>
            </div>
          </div>
        </nav>

        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/planner" element={<PrivateRoute><div className="p-20 text-center">Planner Configuration Coming Soon...</div></PrivateRoute>} />
        </Routes>
      </div>
    </Router>
  );
}
