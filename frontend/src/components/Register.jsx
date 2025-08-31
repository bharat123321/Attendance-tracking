import React, { useState } from 'react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [schoolCode, setSchoolCode] = useState('');
  const [accessId, setAccessId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [section, setSection]= useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await fetch(`${apiBase}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          schoolCode,
          access_id: accessId,
          class: role === 'student' ? studentClass : null,
          section:role === 'student' ? section : null,
          user_code: role === 'student' ? studentId : (role === 'teacher' ? teacherId : null)
        }),
      });

      if (res.status === 422) {
        const errJson = await res.json();
        const messages = [];
        if (errJson.errors) {
          for (const f in errJson.errors) {
            messages.push(errJson.errors[f].join(', '));
          }
        }
        setError(messages.join(' | ') || 'Validation failed');
        return;
      }

      if (!res.ok) throw new Error('Registration failed');

      const data = await res.json();
      setSuccess('Registration successful!');
      
    } catch (err) {
      console.error(err);
      setError('Registration failed');
    }
  };

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
      <h2 className="text-3xl font-bold text-indigo-600 mb-2 text-center">Sign Up</h2>
      {error && <div className="text-red-500 font-medium mb-2 text-center">{error}</div>}
      {success && <div className="text-green-500 font-medium mb-2 text-center">{success}</div>}

      {/* Name */}
      <div>
        <label className="block text-gray-700 mb-1">Name</label>
        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Email */}
      <div>
        <label className="block text-gray-700 mb-1">Email</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Password */}
      <div>
        <label className="block text-gray-700 mb-1">Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* School Code */}
      <div>
        <label className="block text-gray-700 mb-1">School Code</label>
        <input
          type="text"
          placeholder="Enter school code"
          value={schoolCode}
          onChange={e => setSchoolCode(e.target.value)}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Access ID */}
      <div>
        <label className="block text-gray-700 mb-1">Access ID</label>
        <input
          type="text"
          placeholder="Enter access ID"
          value={accessId}
          onChange={e => setAccessId(e.target.value)}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Role */}
      <div>
        <label className="block text-gray-700 mb-1">Role</label>
        <select
          value={role}
          onChange={e => setRole(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
        >
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>
      </div>

      {/* Conditional: Student Fields */}
      {role === 'student' && (
        <>
          <div>
            <label className="block text-gray-700 mb-1">Class</label>
            <input
              type="text"
              placeholder="Enter class (e.g., 10)"
              value={studentClass}
              onChange={e => setStudentClass(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">Section</label>
            <input
              type="text"
              placeholder="Enter Section(e.g,A,B,C,D,Coe)"
              value={section}
              onChange={e => setSection(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">Stuent Id</label>
            <input
              type="text"
              placeholder="Enter the student id"
              value={studentId}
              onChange={e => setStudentId(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
            />
          </div>
        </>
      )}

      {/* Conditional: Teacher Fields */}
      {role === 'teacher' && (
        <div>
          <label className="block text-gray-700 mb-1">Teacher ID</label>
          <input
            type="text"
            placeholder="Enter teacher ID"
            value={teacherId}
            onChange={e => setTeacherId(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
          />
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 rounded transition"
      >
        Register
      </button>
    </form>
  );
};

export default Register;
