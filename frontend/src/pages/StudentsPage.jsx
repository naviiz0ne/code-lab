import React, { useEffect, useState } from 'react';
import axios from 'axios';

const emptyForm = {
  name: '',
  rollNumber: '',
  course: '',
  batch: '',
  email: '',
  phone: '',
  status: 'active',
  feeTotal: '',
  feePaid: '',
};

function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    completedStudents: 0,
  });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const token = typeof window !== 'undefined' ? window.localStorage.getItem('token') : null;

  const fetchStudents = async (searchQuery = '') => {
    try {
      setLoading(true);
      const { data } = await axios.get('/api/students', {
        params: searchQuery ? { search: searchQuery } : {},
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(data.students || []);
      setStats(data.stats || {});
    } catch (err) {
      console.error('Failed to load students', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      name: form.name,
      rollNumber: form.rollNumber,
      course: form.course,
      batch: form.batch,
      email: form.email,
      phone: form.phone,
      status: form.status,
      fee: {
        total: Number(form.feeTotal) || 0,
        paid: Number(form.feePaid) || 0,
      },
    };

    try {
      if (editingId) {
        await axios.put(`/api/students/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post('/api/students', payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      setForm(emptyForm);
      setEditingId(null);
      fetchStudents(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save student');
    }
  };

  const handleEdit = (student) => {
    setEditingId(student._id);
    setForm({
      name: student.name || '',
      rollNumber: student.rollNumber || '',
      course: student.course || '',
      batch: student.batch || '',
      email: student.email || '',
      phone: student.phone || '',
      status: student.status || 'active',
      feeTotal: student.fee?.total || '',
      feePaid: student.fee?.paid || '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await axios.delete(`/api/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchStudents(search);
    } catch (err) {
      console.error('Failed to delete student', err);
    }
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);
    fetchStudents(value);
  };

  return (
    <div className="students-page">
      <h2>Students</h2>

      <div className="students-header">
        <input
          type="text"
          placeholder="Search by name, roll no, course, batch..."
          value={search}
          onChange={handleSearch}
        />
      </div>

      <div className="students-layout">
        <form className="student-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Edit Student' : 'Add Student'}</h3>

          <label htmlFor="name">Full Name</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} required />

          <label htmlFor="rollNumber">Roll Number</label>
          <input
            id="rollNumber"
            name="rollNumber"
            value={form.rollNumber}
            onChange={handleChange}
            required
          />

          <label htmlFor="course">Course</label>
          <input
            id="course"
            name="course"
            value={form.course}
            onChange={handleChange}
            required
          />

          <label htmlFor="batch">Batch</label>
          <input id="batch" name="batch" value={form.batch} onChange={handleChange} />

          <label htmlFor="email">Email</label>
          <input id="email" name="email" value={form.email} onChange={handleChange} />

          <label htmlFor="phone">Phone</label>
          <input id="phone" name="phone" value={form.phone} onChange={handleChange} />

          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={form.status} onChange={handleChange}>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="inactive">Inactive</option>
          </select>

          <div className="form-row">
            <div>
              <label htmlFor="feeTotal">Fee Total</label>
              <input
                id="feeTotal"
                name="feeTotal"
                type="number"
                value={form.feeTotal}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="feePaid">Fee Paid</label>
              <input
                id="feePaid"
                name="feePaid"
                type="number"
                value={form.feePaid}
                onChange={handleChange}
              />
            </div>
          </div>

          {error && <p className="error">{error}</p>}

          <button type="submit">{editingId ? 'Update' : 'Add'} Student</button>
          {editingId && (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          )}
        </form>

        <div className="students-list">
          <div className="cards compact">
            <div className="card">
              <h4>Total</h4>
              <p>{stats.totalStudents}</p>
            </div>
            <div className="card">
              <h4>Active</h4>
              <p>{stats.activeStudents}</p>
            </div>
            <div className="card">
              <h4>Completed</h4>
              <p>{stats.completedStudents}</p>
            </div>
          </div>

          {loading ? (
            <p>Loading students...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Name</th>
                  <th>Course</th>
                  <th>Batch</th>
                  <th>Fee Status</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {students.map((s) => {
                  const total = s.fee?.total || 0;
                  const paid = s.fee?.paid || 0;
                  const balance = total - paid;
                  const feeStatus =
                    total === 0 ? 'N/A' : balance <= 0 ? 'Paid' : `Due: ₹${balance}`;

                  return (
                    <tr key={s._id}>
                      <td>{s.rollNumber}</td>
                      <td>{s.name}</td>
                      <td>{s.course}</td>
                      <td>{s.batch}</td>
                      <td>{feeStatus}</td>
                      <td>{s.status}</td>
                      <td>
                        <button type="button" onClick={() => handleEdit(s)}>
                          Edit
                        </button>
                        <button type="button" className="danger" onClick={() => handleDelete(s._id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!students.length && !loading && (
                  <tr>
                    <td colSpan="7">No students found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default StudentsPage;