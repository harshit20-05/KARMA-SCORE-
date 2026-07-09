import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';

// Landing page after login. Content adapts based on role — this is the
// simplest form of role-based UI, separate from route-level protection.
const Dashboard = () => {
  const { user } = useAuth();
  const [score, setScore] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);

  useEffect(() => {
    axiosClient.get('/karma-scores/me').then((res) => setScore(res.data.score)).catch(() => {});
    if (user.role === 'hr' || user.role === 'manager') {
      axiosClient.get('/karma-scores/leaderboard').then((res) => setLeaderboard(res.data.leaderboard)).catch(() => {});
    }
  }, [user.role]);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-1">Welcome back, {user.name.split(' ')[0]}</h1>
      <p className="text-gray-500 mb-6 capitalize">Role: {user.role}</p>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-sm text-gray-500">Your Karma Score</p>
          <p className="text-3xl font-bold text-indigo-600">{score ? Number(score.final_score).toFixed(1) : '—'}</p>
          <Link to="/karma-score" className="text-sm text-indigo-600 hover:underline">View breakdown →</Link>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-sm text-gray-500">Raise a Concern</p>
          <p className="text-lg font-medium">Disagree with a review?</p>
          <Link to="/disputes" className="text-sm text-indigo-600 hover:underline">Go to disputes →</Link>
        </div>
        {(user.role === 'hr' || user.role === 'manager') && (
          <div className="bg-white rounded-lg shadow p-5">
            <p className="text-sm text-gray-500">Team</p>
            <p className="text-lg font-medium">Review employees</p>
            <Link to="/employees" className="text-sm text-indigo-600 hover:underline">View employees →</Link>
          </div>
        )}
      </div>

      {leaderboard && (
        <div className="bg-white rounded-lg shadow p-5">
          <h2 className="font-semibold mb-3">Organization Leaderboard</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-2">Rank</th>
                <th className="pb-2">Name</th>
                <th className="pb-2">Department</th>
                <th className="pb-2 text-right">Score</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.slice(0, 5).map((row, i) => (
                <tr key={row.id} className="border-b last:border-0">
                  <td className="py-2">{i + 1}</td>
                  <td className="py-2">{row.name}</td>
                  <td className="py-2 text-gray-500">{row.department || '—'}</td>
                  <td className="py-2 text-right font-medium">{Number(row.final_score).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
