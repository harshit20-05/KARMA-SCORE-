import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';

const ReviewForm = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rating, setRating] = useState(3);
  const [comment, setComment] = useState('');
  const [reviewType, setReviewType] = useState(user.role === 'manager' ? 'manager' : 'peer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await axiosClient.post('/reviews', {
        employeeId: Number(id),
        rating: Number(rating),
        comment,
        reviewType
      });
      navigate(`/employees/${id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Submit a Review</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        {error && <div className="bg-red-50 text-red-600 text-sm p-2 rounded mb-4">{error}</div>}

        <label className="block text-sm font-medium text-gray-700 mb-1">Review Type</label>
        <select value={reviewType} onChange={(e) => setReviewType(e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-4">
          <option value="peer">Peer</option>
          {user.role === 'manager' && <option value="manager">Manager</option>}
        </select>

        <label className="block text-sm font-medium text-gray-700 mb-1">Rating (1-5)</label>
        <input type="number" min={1} max={5} step={0.5} value={rating} onChange={(e) => setRating(e.target.value)}
          required className="w-full border border-gray-300 rounded px-3 py-2 mb-4" />

        <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-6" />

        <button type="submit" disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded font-medium disabled:opacity-50">
          {loading ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;
