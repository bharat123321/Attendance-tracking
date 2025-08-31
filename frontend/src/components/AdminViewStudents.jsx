import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';

const AdminViewStudents = ({ user, navigate }) => {
  const [students, setStudents] = useState([]);
  const [classFilter, setClassFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [classCodes, setClassCodes] = useState([]);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchStudents();
  }, [user, navigate]);

  const fetchStudents = async () => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/admin/students`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch students');
      const data = await res.json();
      console.log('Fetched students:', data.students);
      setStudents(data.students || []);
      const codes = [...new Set(data.students.map(student => student.class))]
        .filter(code => code && code.trim() !== '');
      console.log('Fetched class codes:', codes);
      setClassCodes(codes);
    } catch (err) {
      console.error('Error fetching students:', err);
      alert('Failed to fetch students');
    }
  };

  const filteredStudents = students.filter(s => {
    const matchesClass = classFilter ? s.class === classFilter : true;
    const matchesSearch = searchQuery
      ? s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.email.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesClass && matchesSearch;
  });

  return (
    <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">View Students (School: {user.school_code})</h3>
        <button
          onClick={() => navigate('/')}
          className="bg-gray-200 text-gray-800 px-3 py-1 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="border rounded-lg px-3 py-2 w-full md:w-1/2"
        />
        <select
          value={classFilter}
          onChange={e => setClassFilter(e.target.value)}
          className="border rounded-lg px-3 py-2"
        >
          <option value="">All Classes</option>
          {classCodes.map(code => (
            <option key={code} value={code}>{code}</option>
          ))}
        </select>
      </div>
      {filteredStudents.length > 0 ? (
        <ul className="space-y-3 max-h-96 overflow-auto">
          {filteredStudents.map(s => (
            <li key={s.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <div>
                <div className="font-medium">{s.name}</div>
                <div className="text-sm text-gray-500">Email: {s.email}</div>
                <div className="text-sm text-gray-500">Class: {s.class}</div>
                <div className="text-sm text-gray-500">Section: {s.section || 'N/A'}</div>
                <div className="text-sm text-gray-500">Student ID: {s.user_code}</div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-sm text-gray-500">No students found.</div>
      )}
    </div>
  );
};

export default AdminViewStudents;