import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';

const AdminDashboard = ({ user, navigate }) => {
  const [teachers, setTeachers] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editTeacherId, setEditTeacherId] = useState('');

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchTeachers();
  }, [user, navigate]);

  const fetchTeachers = async () => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/admin/teachers`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch teachers');
      const data = await res.json();
      console.log('Fetched teachers:', data.teachers);
      setTeachers(data.teachers || []);
    } catch (err) {
      console.error('Error fetching teachers:', err);
      alert('Failed to fetch teachers');
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setTeacherId('');
    setEditingTeacher(null);
    setEditName('');
    setEditEmail('');
    setEditTeacherId('');
  };

  const addTeacher = async () => {
    if (!name || !email || !password || !teacherId) {
      alert('Please fill in all fields.');
      return;
    }

    const newTeacher = {
      name,
      email,
      password,
      teacherId,
    };

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/admin/teachers`, {
        method: 'POST',
        body: JSON.stringify(newTeacher),
        credentials: 'include',
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to add teacher');
      }

      const created = await res.json();
      setTeachers([...teachers, created.teacher]);
      resetForm();
    } catch (e) {
      console.error('Error adding teacher:', e);
      alert('Failed to add teacher: ' + e.message);
    }
  };

  const editTeacher = (teacher) => {
    setEditingTeacher(teacher);
    setEditName(teacher.name);
    setEditEmail(teacher.email);
    setEditTeacherId(teacher.teacherId);
  };

  const saveTeacher = async () => {
    if (!editName || !editEmail || !editTeacherId) {
      alert('Please fill in all fields.');
      return;
    }

    const updatedTeacher = {
      name: editName,
      email: editEmail,
      teacherId: editTeacherId,
    };

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/admin/teachers/${editingTeacher.id}`, {
        method: 'PUT',
        body: JSON.stringify(updatedTeacher),
        credentials: 'include',
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update teacher');
      }

      const updated = await res.json();
      setTeachers(teachers.map(t => (t.id === editingTeacher.id ? updated.teacher : t)));
      resetForm();
    } catch (e) {
      console.error('Error updating teacher:', e);
      alert('Failed to update teacher: ' + e.message);
    }
  };

  const deleteTeacher = async (id) => {
    if (!window.confirm('Are you sure you want to delete this teacher?')) return;

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/admin/teachers/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to delete teacher');
      }

      setTeachers(teachers.filter(t => t.id !== id));
    } catch (e) {
      console.error('Error deleting teacher:', e);
      alert('Failed to delete teacher: ' + e.message);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-xl font-semibold">Admin Console</h2>
      <p className="text-sm text-gray-600">Manage teachers for {user.school_code}</p>

      <div className="mt-4 flex gap-4">
        <button
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          onClick={() => navigate('/admin/view-attendance')}
        >
          View Attendance
        </button>
        <button
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          onClick={() => navigate('/admin/view-students')}
        >
          View Students
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Add / Edit Teacher Panel */}
        <div className="p-4 border rounded">
          <h3 className="font-medium">{editingTeacher ? 'Edit Teacher' : 'Add Teacher'}</h3>
          <input
            className="mt-2 w-full border rounded px-2 py-1"
            placeholder="Name"
            value={editingTeacher ? editName : name}
            onChange={e => (editingTeacher ? setEditName(e.target.value) : setName(e.target.value))}
          />
          <input
            className="mt-2 w-full border rounded px-2 py-1"
            placeholder="Email"
            value={editingTeacher ? editEmail : email}
            onChange={e => (editingTeacher ? setEditEmail(e.target.value) : setEmail(e.target.value))}
          />
          <input
            className="mt-2 w-full border rounded px-2 py-1"
            placeholder="Teacher ID"
            value={editingTeacher ? editTeacherId : teacherId}
            onChange={e => (editingTeacher ? setEditTeacherId(e.target.value) : setTeacherId(e.target.value))}
          />
          {!editingTeacher && (
            <input
              className="mt-2 w-full border rounded px-2 py-1"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              type="password"
            />
          )}
          <div className="mt-3 flex space-x-2">
            <button
              className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700"
              onClick={editingTeacher ? saveTeacher : addTeacher}
            >
              {editingTeacher ? 'Save' : 'Add Teacher'}
            </button>
            {editingTeacher && (
              <button
                className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Teacher List Panel */}
        <div className="p-4 border rounded">
          <h3 className="font-medium">Teachers (School: {user.school_code})</h3>
          {teachers.length === 0 ? (
            <div className="text-sm text-gray-500 mt-2">No teachers found for your school.</div>
          ) : (
            <ul className="mt-2 space-y-2 max-h-48 overflow-y-auto">
              {teachers.map(t => (
                <li key={t.id} className="flex items-center justify-between p-2 border-b">
                  <div>
                    <div className="font-medium">{t.name}</div>
                    <div className="text-xs text-gray-500">
                      {t.email} | Teacher ID: {t.teacherId}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      className="text-blue-600 hover:text-blue-800 text-sm"
                      onClick={() => editTeacher(t)}
                    >
                      Edit
                    </button>
                    <button
                      className="text-red-600 hover:text-red-800 text-sm"
                      onClick={() => deleteTeacher(t.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;