import React, { useEffect, useState } from 'react';
import axios from 'axios';

function AttendancePage() {
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState('present');
  const [remarks, setRemarks] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = typeof window !== 'undefined' ? window.localStorage.getItem('token') : null;

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const fetchStudents = async () => {
    try {
      const { data } = await axios.get('/api/students', { headers });
      setStudents(data.students || []);
    } catch (err) {
      console.error('Failed to load students', err);
    }
  };

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/api/attendance', {
        params: { date },
        headers,
      });
      setRecords(data || []);
    } catch (err) {
      console.error('Failed to load attendance', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    try {
      await axios.post(
        '/api/attendance',
        { studentId: selectedStudentId, date, status, remarks },
        { headers },
      );
      setRemarks('');
      fetchAttendance();
    } catch (err) {
      console.error('Failed to save attendance', err);
    }
  };

  return (
    <div>
      <h2>Attendance</h2>

      <form className="attendance-form" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="date">Date</label>
          <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <div>
          <label htmlFor="student">Student</label>
          <select
            id="student"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            <option value="">Select student</option>
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.rollNumber} - {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="status">Status</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="late">Late</option>
          </select>
        </div>

        <div>
          <label htmlFor="remarks">Remarks</label>
          <input
            id="remarks"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Optional"
          />
        </div>

        <button type="submit" disabled={!selectedStudentId}>
          Mark Attendance
        </button>
      </form>

      <h3>Records for {date}</h3>
      {loading ? (
        <p>Loading attendance...</p>
      ) : !records.length ? (
        <p>No attendance records for this date.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Status</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r._id}>
                <td>{r.student?.rollNumber}</td>
                <td>{r.student?.name}</td>
                <td>{r.status}</td>
                <td>{r.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AttendancePage;