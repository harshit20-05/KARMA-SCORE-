import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const EmployeeProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [score, setScore] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient.get(`/employees/${id}`).then((res) => setEmployee(res.data.employee)).catch((err) => setError(err.response?.data?.error || 'Failed to load'));
    axiosClient.get(`/karma-scores/${id}`).then((res) => setScore(res.data.score)).catch(() => {});
    axiosClient.get(`/reviews/employee/${id}`).then((res) => setReviews(res.data.reviews)).catch(() => {});
  }, [id]);

  const canReview = user && String(user.id) !== String(id);

  if (error) return <div className="max-w-3xl mx-auto p-6 text-red-600">{error}</div>;
  if (!employee) return <div className="max-w-3xl mx-auto p-6 text-gray-500">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h1 className="text-2xl font-bold">{employee.name}</h1>
        <p className="text-gray-500">{employee.email}</p>
        <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
          <p><span className="text-gray-500">Department:</span> {employee.department || '—'}</p>
          <p><span className="text-gray-500">Designation:</span> {employee.profile?.designation || '—'}</p>
          <p><span className="text-gray-500">Experience:</span> {employee.profile?.experience ?? 0} yrs</p>
          <p><span className="text-gray-500">Attendance:</span> {employee.profile?.attendance_percentage ?? 100}%</p>
        </div>
        {score && (
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-gray-500">Karma Score</p>
            <p className="text-3xl font-bold text-indigo-600">{Number(score.final_score).toFixed(1)}</p>
          </div>
        )}
        {canReview && (
          <Link
            to={`/review/${id}`}
            className="inline-block mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded text-sm"
          >
            Submit a Review
          </Link>
        )}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="font-semibold mb-3">Reviews ({reviews.length})</h2>
        {reviews.length === 0 && <p className="text-gray-500 text-sm">No reviews yet.</p>}
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="border-b pb-3 last:border-0">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{r.reviewer_name}</span>
                <span className="text-gray-500">{r.review_type} · {r.rating}/5 {r.verified ? '✓ verified' : ''}</span>
              </div>
              {r.comment && <p className="text-sm text-gray-600 mt-1">{r.comment}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmployeeProfile;
