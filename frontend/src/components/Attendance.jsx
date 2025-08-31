import React, { useState, useEffect } from 'react';

const storageKey = 'ats_demo_data';
const readData = () => {
  try { const raw = localStorage.getItem(storageKey); return raw?JSON.parse(raw):{teachers:[],students:[],attendance:[]}; } catch(e){ return {teachers:[],students:[],attendance:[]}; }
};
const writeData = (d) => { try { localStorage.setItem(storageKey, JSON.stringify(d)); } catch(e){} };

const Attendance = ({ user }) => {
  // mode: 'view' or 'do'
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode') || 'do';
  const [classVal, setClassVal] = useState(params.get('class') || '');
  const [sectionVal, setSectionVal] = useState(params.get('section') || '');
  const [dateVal, setDateVal] = useState(params.get('date') || new Date().toISOString().slice(0,10));
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);

  useEffect(()=>{
    const d = readData();
    setStudents(d.students || []);
    // load attendance filtered
    const list = (d.attendance || []).filter(a => {
      if (classVal && a.class && a.class !== classVal) return false;
      if (sectionVal && a.section && a.section !== sectionVal) return false;
      if (dateVal && a.date && a.date !== dateVal) return false;
      return true;
    });
    setAttendance(list);
  }, [classVal, sectionVal, dateVal]);

  const markForStudent = (student, status) => {
    const d = readData();
    const rec = { id: Date.now()+Math.random(), studentId: student.id, studentName: student.name, studentEmail: student.email, date: dateVal, status, class: classVal, section: sectionVal };
    d.attendance = d.attendance || [];
    d.attendance.push(rec);
    writeData(d);
    setAttendance(prev => [rec, ...prev]);
  };

  return (
    <div>
      <h2 className="text-xl font-semibold">Attendance - {mode === 'view' ? 'View' : 'Take'}</h2>
      <p className="text-sm text-gray-600">Class / Section / Date</p>

      <div className="mt-3 flex gap-2">
        <input className="border rounded px-2 py-1" placeholder="Class" value={classVal} onChange={e=>setClassVal(e.target.value)} />
        <input className="border rounded px-2 py-1" placeholder="Section" value={sectionVal} onChange={e=>setSectionVal(e.target.value)} />
        <input type="date" className="border rounded px-2 py-1" value={dateVal} onChange={e=>setDateVal(e.target.value)} />
        <button className="bg-indigo-600 text-white px-3 py-1 rounded" onClick={()=>{ const q = new URLSearchParams({ mode, class: classVal, section: sectionVal, date: dateVal }).toString(); window.history.replaceState({},'',`/attendance?${q}`); window.location.reload(); }}>Load</button>
      </div>

      <div className="mt-4">
        {mode === 'view' ? (
          <div>
            {attendance.length === 0 ? <div className="text-sm text-gray-500">No records.</div> : (
              <table className="w-full text-left text-sm"><thead><tr><th>Name</th><th>Date</th><th>Status</th></tr></thead><tbody>{attendance.map(a=> <tr key={a.id} className="border-t"><td className="py-1">{a.studentName}</td><td>{a.date}</td><td>{a.status}</td></tr>)}</tbody></table>
            )}
          </div>
        ) : (
          <div>
            {students.length === 0 ? <div className="text-sm text-gray-500">No students available.</div> : (
              <ul className="space-y-2 mt-2">
                {students.map(s => (
                  <li key={s.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <div className="font-medium">{s.name}</div>
                      <div className="text-xs text-gray-500">{s.email}</div>
                    </div>
                    <div className="flex gap-2">
                      <button className="bg-green-600 text-white px-2 py-1 rounded" onClick={()=>markForStudent(s,'Present')}>Present</button>
                      <button className="bg-red-500 text-white px-2 py-1 rounded" onClick={()=>markForStudent(s,'Absent')}>Absent</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;
