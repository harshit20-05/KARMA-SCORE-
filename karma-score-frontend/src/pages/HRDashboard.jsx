import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

// HR-only overview: top performers, low performers, and pending disputes —
// the three things HR most needs at a glance per the original requirements.
const HRDashboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient.get('/karma-scores/leaderboard').then((res) => setLeaderboard(res.data.leaderboard)).catch((err) => setError(err.response?.data?.error || 'Failed to load'));
    axiosClient.get('/disputes?status=pending').then((res) => setDisputes(res.data.disputes)).catch(() => {});
  }, []);

  const topPerformers = leaderboard.slice(0, 5);
  const lowPerformers = [...leaderboard].sort((a, b) => a.final_score - b.final_score).slice(0, 5);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">HR Dashboard</h1>
      {error && <div className="bg-red-50 text-red-600 text-sm p-2 rounded mb-4">{error}</div>}

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-sm text-gray-500">Total Employees</p>
          <p className="text-3xl font-bold">{leaderboard.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-sm text-gray-500">Pending Disputes</p>
          <p className="text-3xl font-bold text-amber-600">{disputes.length}</p>
          <Link to="/disputes" className="text-sm text-indigo-600 hover:underline">Review disputes →</Link>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-sm text-gray-500">Org Average Score</p>
          <p className="text-3xl font-bold">
            {leaderboard.length ? (leaderboard.reduce((sum, e) => sum + Number(e.final_score), 0) / leaderboard.length).toFixed(1) : '—'}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow p-5">
          <h2 className="font-semibold mb-3 text-green-700">Top Performers</h2>
          {topPerformers.map((e, i) => (
            <div key={e.id} className="flex justify-between text-sm py-1.5 border-b last:border-0">
              <span>{i + 1}. {e.name}</span>
              <span className="font-medium">{Number(e.final_score).toFixed(1)}</span>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <h2 className="font-semibold mb-3 text-red-700">Needs Attention</h2>
          {lowPerformers.map((e, i) => (
            <div key={e.id} className="flex justify-between text-sm py-1.5 border-b last:border-0">
              <span>{i + 1}. {e.name}</span>
              <span className="font-medium">{Number(e.final_score).toFixed(1)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HRDashboard;
