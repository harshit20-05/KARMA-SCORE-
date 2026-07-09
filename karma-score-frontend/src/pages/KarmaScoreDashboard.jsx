import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import ScoreHistoryChart from '../components/ScoreHistoryChart';

// Breaks down the employee's own score into its weighted components so the
// scoring system feels transparent rather than a black box.
const WEIGHT_LABELS = [
  { key: 'manager_score', label: 'Manager Rating', weight: '50%' },
  { key: 'peer_score', label: 'Peer Rating', weight: '20%' },
  { key: 'attendance_score', label: 'Attendance', weight: '15%' },
  { key: 'tenure_score', label: 'Experience', weight: '10%' }
];

const KarmaScoreDashboard = () => {
  const [score, setScore] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient.get('/karma-scores/me').then((res) => setScore(res.data.score)).catch((err) => setError(err.response?.data?.error || 'Failed to load score'));
    axiosClient.get('/karma-scores/me/history').then((res) => setHistory(res.data.history)).catch(() => {});
  }, []);

  if (error) return <div className="max-w-3xl mx-auto p-6 text-red-600">{error}</div>;
  if (!score) return <div className="max-w-3xl mx-auto p-6 text-gray-500">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">My Karma Score</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-6 text-center">
        <p className="text-sm text-gray-500 mb-1">Final Score</p>
        <p className="text-5xl font-bold text-indigo-600">{Number(score.final_score).toFixed(1)}</p>
        <p className="text-xs text-gray-400 mt-1">out of 100 · last updated {new Date(score.updated_at).toLocaleDateString()}</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="font-semibold mb-3">Score Breakdown</h2>
        <div className="space-y-3">
          {WEIGHT_LABELS.map(({ key, label, weight }) => (
            <div key={key}>
              <div className="flex justify-between text-sm mb-1">
                <span>{label} <span className="text-gray-400">({weight} weight)</span></span>
                <span className="font-medium">{Number(score[key]).toFixed(1)}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="bg-indigo-500 h-2 rounded-full"
                  style={{ width: `${Math.min(Number(score[key]), 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="font-semibold mb-3">Score History</h2>
        <ScoreHistoryChart history={history} />
      </div>
    </div>
  );
};

export default KarmaScoreDashboard;
