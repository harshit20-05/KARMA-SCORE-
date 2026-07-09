import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Renders an employee's karma score over time. Expects history as
// [{ final_score, recorded_at }, ...] sorted oldest to newest.
const ScoreHistoryChart = ({ history }) => {
  if (!history || history.length === 0) {
    return <p className="text-gray-500 text-sm">No score history yet — history builds up as reviews come in.</p>;
  }

  const data = history.map((h) => ({
    date: new Date(h.recorded_at).toLocaleDateString(),
    score: Number(h.final_score)
  }));

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" fontSize={12} />
        <YAxis domain={[0, 100]} fontSize={12} />
        <Tooltip />
        <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default ScoreHistoryChart;
