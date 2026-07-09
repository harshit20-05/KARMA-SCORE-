import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';

const DisputePage = () => {
  const { user } = useAuth();
  const [myDisputes, setMyDisputes] = useState([]);
  const [allDisputes, setAllDisputes] = useState([]);
  const [reviewId, setReviewId] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = () => {
    axiosClient.get('/disputes/me').then((res) => setMyDisputes(res.data.disputes)).catch(() => {});
    if (user.role === 'hr') {
      axiosClient.get('/disputes').then((res) => setAllDisputes(res.data.disputes)).catch(() => {});
    }
  };

  useEffect(loadData, [user.role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await axiosClient.post('/disputes', { reviewId: Number(reviewId), reason });
      setSuccess('Dispute raised successfully');
      setReviewId('');
      setReason('');
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to raise dispute');
    }
  };

  const resolve = async (id, status) => {
    try {
      await axiosClient.patch(`/disputes/${id}/resolve`, { status });
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resolve dispute');
    }
  };

  const statusColor = (status) => ({
    pending: 'text-amber-600 bg-amber-50',
    approved: 'text-green-700 bg-green-50',
    rejected: 'text-red-700 bg-red-50'
  }[status] || 'text-gray-600 bg-gray-50');

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Disputes</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="font-semibold mb-3">Raise a New Dispute</h2>
        {error && <div className="bg-red-50 text-red-600 text-sm p-2 rounded mb-3">{error}</div>}
        {success && <div className="bg-green-50 text-green-600 text-sm p-2 rounded mb-3">{success}</div>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="number"
            placeholder="Review ID you want to dispute (see it on your profile page)"
            value={reviewId}
            onChange={(e) => setReviewId(e.target.value)}
            required
            className="border border-gray-300 rounded px-3 py-2 text-sm"
          />
          <textarea
            placeholder="Why do you believe this review is unfair?"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
            rows={3}
            className="border border-gray-300 rounded px-3 py-2 text-sm"
          />
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded font-medium">
            Raise Dispute
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="font-semibold mb-3">My Disputes</h2>
        {myDisputes.length === 0 && <p className="text-gray-500 text-sm">No disputes raised yet.</p>}
        <div className="space-y-2">
          {myDisputes.map((d) => (
            <div key={d.id} className="flex justify-between items-center text-sm border-b pb-2 last:border-0">
              <span>Review #{d.review_id}: {d.reason}</span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor(d.status)}`}>{d.status}</span>
            </div>
          ))}
        </div>
      </div>

      {user.role === 'hr' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="font-semibold mb-3">All Pending Disputes (HR)</h2>
          {allDisputes.length === 0 && <p className="text-gray-500 text-sm">No disputes to review.</p>}
          <div className="space-y-3">
            {allDisputes.map((d) => (
              <div key={d.id} className="border-b pb-3 last:border-0">
                <p className="text-sm"><span className="font-medium">{d.employee_name}</span> disputes a {d.rating}/5 review</p>
                <p className="text-sm text-gray-600 mt-1">Reason: {d.reason}</p>
                <p className="text-xs text-gray-400 mt-1">Original comment: {d.review_comment || '—'}</p>
                {d.status === 'pending' && (
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => resolve(d.id, 'approved')} className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded">Approve (invalidate review)</button>
                    <button onClick={() => resolve(d.id, 'rejected')} className="text-xs bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded">Reject</button>
                  </div>
                )}
                {d.status !== 'pending' && (
                  <span className={`inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium ${statusColor(d.status)}`}>{d.status}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DisputePage;
