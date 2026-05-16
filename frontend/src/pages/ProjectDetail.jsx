import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Plus, Users, UserPlus, UserMinus,
  X, Loader, ListTodo, CheckCircle2, Loader2, Edit2, Save
} from 'lucide-react';
import { projectsAPI } from '../api/projects';
import { tasksAPI } from '../api/tasks';
import { useAuth } from '../context/AuthContext';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import toast from 'react-hot-toast';

// ── Project Status config ─────────────────────────────────────────
const PROJECT_STATUS = {
  'planning':    { label: 'Planning',     color: '#a09ec0', bg: 'rgba(160,158,192,0.15)', border: 'rgba(160,158,192,0.3)' },
  'in-progress': { label: 'In Progress',  color: '#3b82f6', bg: 'rgba(59,130,246,0.15)',  border: 'rgba(59,130,246,0.3)'  },
  'completed':   { label: 'Completed',    color: '#10b981', bg: 'rgba(16,185,129,0.15)',  border: 'rgba(16,185,129,0.3)'  },
  'on-hold':     { label: 'On Hold',      color: '#f59e0b', bg: 'rgba(245,158,11,0.15)',  border: 'rgba(245,158,11,0.3)'  },
};

// ─── Edit Project Modal ───────────────────────────────────────────
function EditProjectModal({ isOpen, onClose, project, onUpdate }) {
  const [form, setForm]       = useState({ name: '', description: '', status: 'planning' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (project) {
      setForm({
        name:        project.name        || '',
        description: project.description || '',
        status:      project.status      || 'planning',
      });
    }
  }, [project, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Project name is required');
    setLoading(true);
    try {
      const data = await projectsAPI.update(project._id, form);
      onUpdate(data.project);
      toast.success('Project updated!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal animate-slide-up">
        <div className="modal-header">
          <h3 className="modal-title">Edit Project</h3>
          <button id="edit-project-modal-close" className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="edit-proj-name">Project Name *</label>
              <input
                id="edit-proj-name"
                className="form-input"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label" htmlFor="edit-proj-desc">Description</label>
              <textarea
                id="edit-proj-desc"
                className="form-textarea"
                placeholder="What is this project about?"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </div>

            {/* Status */}
            <div className="form-group">
              <label className="form-label" htmlFor="edit-proj-status">Project Status</label>
              <select
                id="edit-proj-status"
                className="form-select"
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
              >
                <option value="planning">📋 Planning</option>
                <option value="in-progress">🔄 In Progress</option>
                <option value="completed">✅ Completed</option>
                <option value="on-hold">⏸ On Hold</option>
              </select>
            </div>

            {/* Status preview */}
            <div style={{
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              background: PROJECT_STATUS[form.status]?.bg,
              border: `1px solid ${PROJECT_STATUS[form.status]?.border}`,
              display: 'flex', alignItems: 'center', gap: '0.6rem',
            }}>
              <div style={{
                width: 10, height: 10, borderRadius: '50%',
                background: PROJECT_STATUS[form.status]?.color,
                boxShadow: `0 0 6px ${PROJECT_STATUS[form.status]?.color}`,
              }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: PROJECT_STATUS[form.status]?.color }}>
                Status will be set to: {PROJECT_STATUS[form.status]?.label}
              </span>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button id="edit-project-submit" type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? <><Loader size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> Saving…</>
                : <><Save size={14} /> Save Changes</>
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Add Member Modal ─────────────────────────────────────────────
function AddMemberModal({ isOpen, onClose, onAdd, projectId }) {
  const [email, setEmail]     = useState('');
  const [role, setRole]       = useState('member');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error('Email is required');
    setLoading(true);
    try {
      const data = await projectsAPI.addMember(projectId, { email, role });
      onAdd(data.project);
      toast.success('Member added!');
      setEmail(''); setRole('member');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal animate-slide-up">
        <div className="modal-header">
          <h3 className="modal-title">Add Team Member</h3>
          <button id="add-member-modal-close" className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="member-email">Member Email *</label>
              <input
                id="member-email"
                type="email"
                className="form-input"
                placeholder="colleague@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="member-role">Role</label>
              <select id="member-role" className="form-select" value={role} onChange={e => setRole(e.target.value)}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button id="add-member-submit" type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <Loader size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <UserPlus size={14} />}
              Add Member
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Kanban columns ───────────────────────────────────────────────
const COLUMNS = [
  { key: 'todo',        label: 'To Do',       color: '#6b7280', icon: ListTodo     },
  { key: 'in-progress', label: 'In Progress', color: '#3b82f6', icon: Loader2      },
  { key: 'done',        label: 'Done',        color: '#10b981', icon: CheckCircle2 },
];

// ─── Main Page ────────────────────────────────────────────────────
export default function ProjectDetail() {
  const { id }    = useParams();
  const { user }  = useAuth();
  const navigate  = useNavigate();

  const [project, setProject]               = useState(null);
  const [tasks, setTasks]                   = useState([]);
  const [loading, setLoading]               = useState(true);
  const [taskModalOpen, setTaskModalOpen]   = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [editingTask, setEditingTask]         = useState(null);
  const [activeTab, setActiveTab]             = useState('board');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [projData, taskData] = await Promise.all([
          projectsAPI.getOne(id),
          tasksAPI.getByProject(id),
        ]);
        setProject(projData.project);
        setTasks(taskData.tasks);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load project');
        navigate('/projects');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  const userRole = project?.members?.find(
    m => (m.user?._id || m.user) === user?._id
  )?.role || project?.userRole || 'member';
  const isAdmin = userRole === 'admin';

  // ── Task handlers ──
  const handleCreateTask = async (formData) => {
    const data = await tasksAPI.create(id, formData);
    setTasks(prev => [data.task, ...prev]);
    toast.success('Task created!');
  };

  const handleEditTask = async (formData) => {
    const data = await tasksAPI.update(editingTask._id, formData);
    setTasks(prev => prev.map(t => t._id === editingTask._id ? data.task : t));
    toast.success('Task updated!');
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(taskId);
      setTasks(prev => prev.filter(t => t._id !== taskId));
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      const data = await tasksAPI.update(taskId, { status });
      setTasks(prev => prev.map(t => t._id === taskId ? data.task : t));
    } catch {
      toast.error('Failed to update status');
    }
  };

  const openEditModal = (task) => { setEditingTask(task); setTaskModalOpen(true); };

  // ── Member handlers ──
  const handleMemberAdded   = (updatedProject) => setProject(prev => ({ ...prev, members: updatedProject.members }));
  const handleProjectUpdated = (updatedProject) => setProject(updatedProject);

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Remove this member from the project?')) return;
    try {
      const data = await projectsAPI.removeMember(id, memberId);
      setProject(prev => ({ ...prev, members: data.project.members }));
      toast.success('Member removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!project) return null;

  const tasksByStatus = (status) => tasks.filter(t => t.status === status);
  const statusInfo    = PROJECT_STATUS[project.status] || PROJECT_STATUS['planning'];

  return (
    <div className="page-wrapper">
      {/* Back */}
      <Link to="/projects" className="btn btn-ghost btn-sm" style={{ marginBottom: '1.25rem', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Projects
      </Link>

      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
            <div style={{
              width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
              background: project.color, boxShadow: `0 0 8px ${project.color}`,
            }} />
            <h1 className="page-title" style={{ fontSize: '1.7rem' }}>{project.name}</h1>
            {/* My role badge */}
            <span className={`badge ${isAdmin ? 'badge-admin' : 'badge-member'}`}>{userRole}</span>
            {/* Project status badge */}
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
              padding: '0.2rem 0.7rem', borderRadius: '99px',
              fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em',
              background: statusInfo.bg, color: statusInfo.color,
              border: `1px solid ${statusInfo.border}`,
            }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: statusInfo.color, display: 'inline-block' }} />
              {statusInfo.label}
            </span>
          </div>
          {project.description && <p className="page-subtitle">{project.description}</p>}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {isAdmin && (
            <button id="edit-project-btn" className="btn btn-secondary" onClick={() => setEditProjectOpen(true)}>
              <Edit2 size={16} /> Edit Project
            </button>
          )}
          {isAdmin && (
            <button id="add-member-btn" className="btn btn-secondary" onClick={() => setMemberModalOpen(true)}>
              <UserPlus size={16} /> Add Member
            </button>
          )}
          {isAdmin && (
            <button id="create-task-btn" className="btn btn-primary" onClick={() => { setEditingTask(null); setTaskModalOpen(true); }}>
              <Plus size={16} /> New Task
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: '0.25rem', marginBottom: '1.75rem',
        background: 'rgba(255,255,255,0.04)', borderRadius: '10px',
        padding: '0.25rem', width: 'fit-content',
      }}>
        {[
          { key: 'board',   label: 'Kanban Board' },
          { key: 'members', label: `Members (${project.members?.length || 0})` },
        ].map(tab => (
          <button
            key={tab.key}
            id={`tab-${tab.key}`}
            className="btn btn-sm"
            onClick={() => setActiveTab(tab.key)}
            style={{
              background: activeTab === tab.key ? 'rgba(124,58,237,0.25)' : 'transparent',
              color:      activeTab === tab.key ? '#f1f0ff' : '#635f80',
              border:     activeTab === tab.key ? '1px solid rgba(124,58,237,0.4)' : '1px solid transparent',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Board Tab ── */}
      {activeTab === 'board' && (
        <div className="kanban-board">
          {COLUMNS.map(({ key, label, color, icon: Icon }) => {
            const colTasks = tasksByStatus(key);
            return (
              <div key={key} className="kanban-col">
                <div className="kanban-col-header">
                  <div className="kanban-col-title">
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                    <Icon size={14} color={color} />
                    {label}
                  </div>
                  <span className="kanban-col-count" style={{ color }}>{colTasks.length}</span>
                </div>
                <div className="kanban-col-body">
                  {colTasks.length === 0 ? (
                    <div className="empty-state" style={{ padding: '1.5rem' }}>
                      <p style={{ fontSize: '0.8rem' }}>No tasks here</p>
                    </div>
                  ) : (
                    colTasks.map(task => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        onEdit={openEditModal}
                        onDelete={handleDeleteTask}
                        onStatusChange={handleStatusChange}
                        userRole={userRole}
                        currentUserId={user?._id}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Members Tab ── */}
      {activeTab === 'members' && (
        <div style={{ maxWidth: '600px' }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                <Users size={18} color="#06b6d4" /> Team Members
              </h3>
              {isAdmin && (
                <button id="add-member-tab-btn" className="btn btn-primary btn-sm" onClick={() => setMemberModalOpen(true)}>
                  <UserPlus size={14} /> Add
                </button>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {project.members?.map((m) => {
                const memberUser = m.user;
                const isOwner = project.owner?._id === memberUser?._id || project.owner === memberUser?._id;
                const isSelf  = memberUser?._id === user?._id;
                return (
                  <div key={memberUser?._id} style={{
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    padding: '0.85rem 1rem',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '10px',
                  }}>
                    <div className="avatar avatar-md" style={{ background: memberUser?.avatarColor || '#7c3aed', color: '#fff' }}>
                      {(memberUser?.name || '?').slice(0,2).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: '#f1f0ff', fontSize: '0.9rem' }}>
                        {memberUser?.name} {isSelf && <span style={{ color: '#635f80', fontSize: '0.75rem' }}>(you)</span>}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#635f80' }}>{memberUser?.email}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className={`badge ${m.role === 'admin' ? 'badge-admin' : 'badge-member'}`}>
                        {isOwner ? '👑 owner' : m.role}
                      </span>
                      {isAdmin && !isOwner && !isSelf && (
                        <button
                          id={`remove-member-${memberUser?._id}`}
                          className="btn btn-ghost btn-icon btn-sm"
                          onClick={() => handleRemoveMember(memberUser?._id)}
                          title="Remove member"
                          style={{ color: '#ef4444', padding: '0.3rem' }}
                        >
                          <UserMinus size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Modals ── */}
      <EditProjectModal
        isOpen={editProjectOpen}
        onClose={() => setEditProjectOpen(false)}
        project={project}
        onUpdate={handleProjectUpdated}
      />

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => { setTaskModalOpen(false); setEditingTask(null); }}
        onSubmit={editingTask ? handleEditTask : handleCreateTask}
        members={project.members || []}
        initialData={editingTask}
        isAdmin={isAdmin}
      />

      <AddMemberModal
        isOpen={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        onAdd={handleMemberAdded}
        projectId={id}
      />
    </div>
  );
}
