import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';

const TeacherConsole = ({ onAddStudent, onViewAttendance }) => (
  <div className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white p-6 rounded-xl shadow-lg mb-6">
    <h2 className="text-2xl font-bold mb-2">Teacher Console</h2>
    <p className="text-sm opacity-90 mb-4">Manage students and mark attendance</p>
    <div className="flex gap-4">
      <button
        onClick={onAddStudent}
        className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition-colors"
      >
        Add/Edit Student
      </button>
      <button
        onClick={onViewAttendance}
        className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition-colors"
      >
        View Attendance
      </button>
    </div>
  </div>
);

const TeacherDashboard = ({ user, navigate }) => {
  const [students, setStudents] = useState([]);
  const [sname, setSname] = useState('');
  const [semail, setSemail] = useState('');
  const [spassword, setSpassword] = useState('');
  const [schoolCode, setSchoolCode] = useState('');
  const [schoolClass, setSchoolClass] = useState('');
  const [schoolSection, setSchoolSection] = useState('');
  const [studentId, setStudentId] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceClassFilter, setAttendanceClassFilter] = useState(''); // Separate filter for attendance
  const [studentClassFilter, setStudentClassFilter] = useState(''); // Separate filter for student list
  const [searchTerm, setSearchTerm] = useState('');
  const [attendanceData, setAttendanceData] = useState([]);

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedDate && attendanceClassFilter) {
      fetchAttendance();
    }
  }, [selectedDate, attendanceClassFilter]);

  const fetchStudents = async () => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/teacher/students`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch students');
      const data = await res.json();
      console.log('Fetched students:', data.students);
      const normalizedStudents = data.students.map(student => ({
        id: student.id,
        name: student.name,
        email: student.email,
        school_code: student.school_code,
        class: student.class,
        section: student.section,
        user_code: student.user_code,
      }));
      setStudents(normalizedStudents);
    } catch (err) {
      console.error('Error fetching students:', err);
      alert('Failed to fetch students');
    }
  };

  const fetchAttendance = async () => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const url = `${apiBase}/api/teacher/attendance?date=${selectedDate}&class=${attendanceClassFilter}`;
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
      setAttendanceData([]);
    }
  };

  const markAttendance = async (studentId, status) => {
    try {
      const selectedStudent = attendanceStudents.find(student => student.id === Number(studentId));
      if (!selectedStudent) {
        console.error('Student not found for ID:', studentId);
        alert('Student not found');
        return;
      }
      console.log('Selected student:', selectedStudent);

      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/teacher/attendance`, {
        method: 'POST',
        body: JSON.stringify({
          student_id: Number(studentId),
          student_name: selectedStudent.name,
          class: selectedStudent.class,
          section: selectedStudent.section,
          date: selectedDate,
          status,
        }),
        credentials: 'include',
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to mark attendance');
      }
      const result = await res.json();
      alert(result.updated ? 'Attendance updated successfully' : 'Attendance marked successfully');
      await fetchAttendance();
    } catch (err) {
      console.error('Error marking attendance:', err);
      alert('Failed to mark attendance: ' + err.message);
    }
  };

  const resetForm = () => {
    setSname('');
    setSemail('');
    setSpassword('');
    setSchoolCode('');
    setSchoolClass('');
    setSchoolSection('');
    setStudentId('');
    setEditingId(null);
    setShowAddStudent(false);
  };

  const addStudent = async () => {
    if (!sname || !semail || !spassword || !schoolClass || !schoolSection || !studentId) {
      alert('Please fill all fields');
      return;
    }

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const url = editingId ? `${apiBase}/api/teacher/students/${editingId}` : `${apiBase}/api/teacher/students`;
      const method = editingId ? 'PUT' : 'POST';

      const body = editingId
        ? {
            name: sname,
            email: semail,
            class: schoolClass,
            section: schoolSection,
            user_code: studentId,
          }
        : {
            name: sname,
            email: semail,
            password: spassword,
            role: 'student',
            class: schoolClass,
            section: schoolSection,
            user_code: studentId,
          };

      const res = await apiFetch(url, {
        method,
        body: JSON.stringify(body),
        credentials: 'include',
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to add/edit student');
      }
      await fetchStudents();
      resetForm();
    } catch (err) {
      console.error('Error adding/editing student:', err);
      alert('Operation failed: ' + err.message);
    }
  };

  const editStudent = (student) => {
    setSname(student.name);
    setSemail(student.email);
    setSchoolCode(student.school_code);
    setSchoolClass(student.class);
    setSchoolSection(student.section);
    setStudentId(student.user_code);
    setEditingId(student.id);
    setShowAddStudent(true);
  };

  const deleteStudent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/teacher/students/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!res.ok) throw new Error('Failed to delete student');
      await fetchStudents();
    } catch (err) {
      console.error('Error deleting student:', err);
      alert('Delete operation failed: ' + err.message);
    }
  };

  const classCodes = [...new Set(students.map(student => student.class))].filter(
    code => code && code.trim() !== ''
  );

  // Filter students for attendance section
  const attendanceStudents = attendanceClassFilter
    ? students.filter(student => student.class === attendanceClassFilter)
    : students.filter(student => student.class && student.class.trim() !== '');

  // Filter students for student list section
  const studentListStudents = studentClassFilter
    ? students.filter(student => student.class === studentClassFilter)
    : students.filter(student => student.class && student.class.trim() !== '');

  // Apply search term to attendance students
  const searchedAttendanceStudents = attendanceStudents.filter(
    s =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto p-4">
      <TeacherConsole
        onAddStudent={() => setShowAddStudent(true)}
        onViewAttendance={() => navigate('/view-attendance')}
      />

      {showAddStudent && (
        <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
          <h3 className="text-lg font-semibold mb-4">{editingId ? 'Edit Student' : 'Add Student'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Name"
              value={sname}
              onChange={e => setSname(e.target.value)}
            />
            <input
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Email"
              value={semail}
              onChange={e => setSemail(e.target.value)}
            />
            <input
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Password"
              value={spassword}
              onChange={e => setSpassword(e.target.value)}
              type="password"
            />
            <input
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Class"
              value={schoolClass}
              onChange={e => setSchoolClass(e.target.value)}
              type="number"
            />
            <input
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Section"
              value={schoolSection}
              onChange={e => setSchoolSection(e.target.value)}
            />
            <input
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Student ID"
              value={studentId}
              onChange={e => setStudentId(e.target.value)}
            />
          </div>
          <div className="flex gap-4 mt-4">
            <button
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              onClick={addStudent}
            >
              {editingId ? 'Save' : 'Add Student'}
            </button>
            <button
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
        <h3 className="text-lg font-semibold mb-4">Mark Attendance</h3>
        <div className="flex gap-4 mb-4">
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <select
            value={attendanceClassFilter}
            onChange={e => {
              console.log('Selected attendance class:', e.target.value);
              setAttendanceClassFilter(e.target.value);
            }}
            className="border rounded-lg px-3 py-2"
          >
            <option value="">Select Class</option>
            {classCodes.map(code => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Search Student"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
        </div>
        {attendanceClassFilter && (
          <ul className="space-y-3 max-h-96 overflow-auto">
            {searchedAttendanceStudents.map(s => {
              const attendance = attendanceData.find(a => a.student_id === s.id);
              return (
                <li
                  key={s.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-sm text-gray-500">Email: {s.email}</div>
                    <div className="text-sm text-gray-500">School Code: {s.school_code}</div>
                    <div className="text-sm text-gray-500">Class: {s.class || 'N/A'}</div>
                    <div className="text-sm text-gray-500">Section: {s.section || 'N/A'}</div>
                    <div className="text-sm text-gray-500">Student ID: {s.user_code}</div>
                    <div
                      className={`text-sm font-bold ${
                        attendance?.status === 'Present'
                          ? 'text-green-600'
                          : attendance?.status === 'Absent'
                          ? 'text-red-600'
                          : 'text-gray-500'
                      }`}
                    >
                      Status: {attendance ? attendance.status : 'Not Marked'}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className={`px-4 py-2 rounded-lg transition-colors text-white ${
                        attendance?.status === 'Present'
                          ? 'bg-green-700'
                          : 'bg-green-500 hover:bg-green-600'
                      }`}
                      onClick={() => markAttendance(s.id, 'Present')}
                    >
                      Present
                    </button>
                    <button
                      className={`px-4 py-2 rounded-lg transition-colors text-white ${
                        attendance?.status === 'Absent'
                          ? 'bg-red-700'
                          : 'bg-red-500 hover:bg-red-600'
                      }`}
                      onClick={() => markAttendance(s.id, 'Absent')}
                    >
                      Absent
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-lg font-semibold mb-4">Students</h3>
        <div className="mb-4">
          <select
            value={studentClassFilter}
            onChange={e => {
              console.log('Selected student class:', e.target.value);
              setStudentClassFilter(e.target.value);
            }}
            className="border rounded-lg px-3 py-2"
          >
            <option value="">All Classes</option>
            {classCodes.map(code => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </div>
        {studentListStudents.length === 0 ? (
          <div className="text-sm text-gray-500">No students found for selected class.</div>
        ) : (
          <ul className="space-y-3 max-h-96 overflow-auto">
            {studentListStudents.map(s => (
              <li
                key={s.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div>
                  <div className="font-medium">{s.name}</div>
                  <div className="text-sm text-gray-500">Email: {s.email}</div>
                  <div className="text-sm text-gray-500">School Code: {s.school_code}</div>
                  <div className="text-sm text-gray-500">Class: {s.class || 'N/A'}</div>
                  <div className="text-sm text-gray-500">Section: {s.section || 'N/A'}</div>
                  <div className="text-sm text-gray-500">Student ID: {s.user_code}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 transition-colors"
                    onClick={() => editStudent(s)}
                  >
                    Edit
                  </button>
                  <button
                    className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors"
                    onClick={() => deleteStudent(s.id)}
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
  );
};

export default TeacherDashboard;