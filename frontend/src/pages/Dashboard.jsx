import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, Clock, AlertCircle,
  TrendingUp, FolderOpen, User, Loader
} from 'lucide-react';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { dashboardAPI } from '../api/tasks';
import { useAuth } from '../context/AuthContext';
import StatsCard from '../components/StatsCard';
import toast from 'react-hot-toast';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const STATUS_COLORS = {
  'todo': '#6b7280',
  'in-progress': '#3b82f6',
  'done': '#10b981',
};

export default function Dashboard() {
  const { user }          = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardAPI.getStats();
        setStats(data.stats);
      } catch {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="loading-center"><div className="spinner" /></div>;
  }

  const doughnutData = {
    labels: ['To Do', 'In Progress', 'Done'],
    datasets: [{
      data: [stats?.todoTasks || 0, stats?.inProgressTasks || 0, stats?.doneTasks || 0],
      backgroundColor: ['rgba(107,114,128,0.8)', 'rgba(59,130,246,0.8)', 'rgba(16,185,129,0.8)'],
      borderColor: ['#6b7280', '#3b82f6', '#10b981'],
      borderWidth: 2,
      hoverOffset: 6,
    }],
  };

  const barData = {
    labels: stats?.tasksPerUser?.map(u => u.user.name) || [],
    datasets: [
      {
        label: 'Total Tasks',
        data: stats?.tasksPerUser?.map(u => u.total) || [],
        backgroundColor: 'rgba(124,58,237,0.6)',
        borderColor: '#7c3aed',
        borderWidth: 1,
        borderRadius: 6,
      },
      {
        label: 'Done',
        data: stats?.tasksPerUser?.map(u => u.done) || [],
        backgroundColor: 'rgba(16,185,129,0.6)',
        borderColor: '#10b981',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: '#a09ec0', font: { family: 'Inter', size: 12 } } },
    },
    scales: {
      x: { ticks: { color: '#635f80' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#635f80' }, grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true },
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom', labels: { color: '#a09ec0', font: { family: 'Inter', size: 12 }, padding: 16 } },
    },
    cutout: '65%',
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <LayoutDashboard size={30} color="#7c3aed" /> Dashboard
          </h1>
          <p className="page-subtitle">
            Welcome back, <strong style={{ color: '#f1f0ff' }}>{user?.name}</strong> — here's your overview
          </p>
        </div>
        <Link to="/projects" className="btn btn-primary" id="dashboard-view-projects-btn">
          <FolderOpen size={16} /> View Projects
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <StatsCard label="Total Projects"  value={stats?.totalProjects}  icon={FolderOpen}    color="#7c3aed" />
        <StatsCard label="Total Tasks"     value={stats?.totalTasks}     icon={CheckSquare}   color="#06b6d4" />
        <StatsCard label="In Progress"     value={stats?.inProgressTasks} icon={TrendingUp}   color="#3b82f6" />
        <StatsCard label="Completed"       value={stats?.doneTasks}      icon={CheckSquare}   color="#10b981" />
        <StatsCard label="Overdue Tasks"   value={stats?.overdueTasks}   icon={AlertCircle}   color="#ef4444" />
        <StatsCard label="My Tasks"        value={stats?.myTasks}        icon={User}          color="#ec4899"
                   subLabel={`${stats?.myTasksDone || 0} done`} />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem', marginBottom: '2rem' }}
           className="charts-row">
        {/* Doughnut */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ marginBottom: '1.25rem', fontSize: '1rem' }}>Tasks by Status</h3>
          {stats?.totalTasks > 0 ? (
            <div style={{ width: '100%', maxWidth: '240px' }}>
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">📊</div>
              <p>No tasks yet</p>
            </div>
          )}
        </div>

        {/* Bar */}
        <div className="card">
          <h3 style={{ marginBottom: '1.25rem', fontSize: '1rem' }}>Tasks per Team Member</h3>
          {stats?.tasksPerUser?.length > 0 ? (
            <Bar data={barData} options={chartOptions} />
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">👥</div>
              <p>No assigned tasks yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Overdue + Recent */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}
           className="charts-row">
        {/* Overdue Tasks */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} color="#ef4444" /> Overdue Tasks
          </h3>
          {stats?.overdueTasksList?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {stats.overdueTasksList.map(task => (
                <div key={task._id} style={{
                  background: 'rgba(239,68,68,0.08)',
                  border: '1px solid rgba(239,68,68,0.2)',
                  borderRadius: '8px', padding: '0.75rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f0ff' }}>{task.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.2rem' }}>
                      Due: {formatDate(task.dueDate)}
                    </div>
                  </div>
                  {task.assignee && (
                    <div className="avatar avatar-sm" style={{ background: task.assignee.avatarColor, color: '#fff', flexShrink: 0 }}>
                      {task.assignee.name.slice(0,2).toUpperCase()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '1.5rem' }}>
              <span style={{ fontSize: '1.8rem' }}>✅</span>
              <p>No overdue tasks!</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={16} color="#06b6d4" /> Recent Tasks
          </h3>
          {stats?.recentTasks?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {stats.recentTasks.map(task => (
                <div key={task._id} style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '8px', padding: '0.75rem',
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                    background: STATUS_COLORS[task.status] || '#6b7280',
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f0ff' }} className="truncate">{task.title}</div>
                    <div style={{ fontSize: '0.73rem', color: '#635f80', marginTop: '0.15rem' }}>
                      {task.project?.name} · {formatDate(task.createdAt)}
                    </div>
                  </div>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.5rem',
                    borderRadius: '99px', textTransform: 'uppercase',
                    background: STATUS_COLORS[task.status] + '22',
                    color: STATUS_COLORS[task.status],
                    flexShrink: 0,
                  }}>
                    {task.status === 'in-progress' ? 'Active' : task.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '1.5rem' }}>
              <span style={{ fontSize: '1.8rem' }}>📋</span>
              <p>No recent tasks</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
