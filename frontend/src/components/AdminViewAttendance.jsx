import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';

const AdminViewAttendance = ({ user, navigate }) => {
  const [viewDate, setViewDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewClassFilter, setViewClassFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [attendanceData, setAttendanceData] = useState([]);
  const [classCodes, setClassCodes] = useState([]);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchClassCodes();
  }, [user, navigate]);

  const fetchClassCodes = async () => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/admin/students`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch students');
      const data = await res.json();
      const codes = [...new Set(data.students.map(student => student.class))]
        .filter(code => code && code.trim() !== '');
      console.log('Fetched class codes:', codes);
      setClassCodes(codes);
    } catch (err) {
      console.error('Error fetching class codes:', err);
      alert('Failed to fetch class codes');
    }
  };

  const fetchAttendance = async () => {
    if (!viewDate) {
      alert('Please select a date');
      return;
    }
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const url = `${apiBase}/api/admin/attendance?date=${viewDate}${viewClassFilter ? `&class=${viewClassFilter}` : ''}`;
      console.log('Fetching attendance from:', url);
      const res = await apiFetch(url, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch attendance');
      const data = await res.json();
      console.log('Attendance response:', data);
      setAttendanceData(data.data || []);
    } catch (err) {
      console.error('Error fetching attendance:', err);
      alert('Failed to fetch attendance');
    }
  };

  const filteredAttendance = attendanceData.filter(a => {
    const matchesSearch = searchQuery
      ? a.student_name.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesSearch;
  });

  return (
    <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">View Attendance (School: {user.school_code})</h3>
        <button
          onClick={() => navigate('/')}
          className="bg-gray-200 text-gray-800 px-3 py-1 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
      <div className="flex gap-4 mb-4">
        <input
          type="date"
          value={viewDate}
          onChange={e => setViewDate(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <select
          value={viewClassFilter}
          onChange={e => setViewClassFilter(e.target.value)}
          className="border rounded-lg px-3 py-2"
        >
          <option value="">Select Class</option>
          {classCodes.map(code => (
            <option key={code} value={code}>{code}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search by student name..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="border rounded-lg px-3 py-2 w-full md:w-1/3"
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          onClick={fetchAttendance}
        >
          View
        </button>
      </div>
      {filteredAttendance.length > 0 ? (
        <ul className="space-y-3 max-h-96 overflow-auto">
          {filteredAttendance.map(a => (
            <li key={a.student_id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <div>
                <div className="font-medium">{a.student_name}</div>
                <div className="text-sm text-gray-500">Class: {a.class}</div>
                <div className="text-sm text-gray-500">Section: {a.section || 'N/A'}</div>
                <div className="text-sm text-gray-500">Status: {a.status}</div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-sm text-gray-500">No attendance records found.</div>
      )}
    </div>
  );
};

export default AdminViewAttendance;