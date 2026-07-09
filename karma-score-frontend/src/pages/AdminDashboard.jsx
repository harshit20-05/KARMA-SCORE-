import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

// HR/Admin-only: create new employees and force-recalculate a score on demand
// (useful after manually correcting attendance/experience data).
const AdminDashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'employee',
    department: '', joiningDate: '', designation: '', experience: 0
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadEmployees = () => {
    axiosClient.get('/employees').then((res) => setEmployees(res.data.employees)).catch(() => {});
  };

  useEffect(loadEmployees, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await axiosClient.post('/employees', form);
      setSuccess(`Employee "${form.name}" created`);
      setForm({ name: '', email: '', password: '', role: 'employee', department: '', joiningDate: '', designation: '', experience: 0 });
      loadEmployees();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create employee');
    }
  };

  const handleRecalculate = async (id) => {
    try {
      await axiosClient.post(`/karma-scores/${id}/recalculate`);
      setSuccess(`Score recalculated for employee #${id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to recalculate');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee permanently? This cannot be undone.')) return;
    try {
      await axiosClient.delete(`/employees/${id}`);
      loadEmployees();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete');
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Admin</h1>
      {error && <div className="bg-red-50 text-red-600 text-sm p-2 rounded mb-4">{error}</div>}
      {success && <div className="bg-green-50 text-green-600 text-sm p-2 rounded mb-4">{success}</div>}

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="font-semibold mb-3">Create Employee</h2>
        <form onSubmit={handleCreate} className="grid md:grid-cols-3 gap-3">
          <input name="name" placeholder="Full name" value={form.name} onChange={handleChange} required className="border border-gray-300 rounded px-3 py-2 text-sm" />
          <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required className="border border-gray-300 rounded px-3 py-2 text-sm" />
          <input type="password" name="password" placeholder="Temporary password" value={form.password} onChange={handleChange} required minLength={8} className="border border-gray-300 rounded px-3 py-2 text-sm" />
          <select name="role" value={form.role} onChange={handleChange} className="border border-gray-300 rounded px-3 py-2 text-sm">
            <option value="employee">Employee</option>
            <option value="manager">Manager</option>
            <option value="hr">HR</option>
          </select>
          <input name="department" placeholder="Department" value={form.department} onChange={handleChange} className="border border-gray-300 rounded px-3 py-2 text-sm" />
          <input name="designation" placeholder="Designation" value={form.designation} onChange={handleChange} className="border border-gray-300 rounded px-3 py-2 text-sm" />
          <input type="number" name="experience" placeholder="Experience (yrs)" value={form.experience} onChange={handleChange} min={0} className="border border-gray-300 rounded px-3 py-2 text-sm" />
          <input type="date" name="joiningDate" value={form.joiningDate} onChange={handleChange} required className="border border-gray-300 rounded px-3 py-2 text-sm" />
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded font-medium text-sm">Create Employee</button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left text-gray-500">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id} className="border-t">
                <td className="p-3">{emp.name}</td>
                <td className="p-3 text-gray-500">{emp.email}</td>
                <td className="p-3 capitalize">{emp.role}</td>
                <td className="p-3 text-right space-x-2">
                  <button onClick={() => handleRecalculate(emp.id)} className="text-xs text-indigo-600 hover:underline">Recalculate score</button>
                  <button onClick={() => handleDelete(emp.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
