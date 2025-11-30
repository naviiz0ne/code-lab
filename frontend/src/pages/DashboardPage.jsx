import React, { useEffect, useState } from 'react';
import axios from 'axios';

function DashboardPage() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    completedStudents: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = window.localStorage.getItem('token');
        const { data } = await axios.get('/api/students', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setStats(data.stats || {});
      } catch (err) {
        console.error('Failed to load dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="cards">
        <div className="card">
          <h3>Total Students</h3>
          <p>{stats.totalStudents}</p>
        </div>
        <div className="card">
          <h3>Active</h3>
          <p>{stats.activeStudents}</p>
        </div>
        <div className="card">
          <h3>Completed</h3>
          <p>{stats.completedStudents}</p>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;