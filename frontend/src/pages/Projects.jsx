import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderKanban, Users, CheckSquare, Loader, X, Trash2 } from 'lucide-react';
import { projectsAPI } from '../api/projects';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const PROJECT_STATUS = {
  'planning':    { label: 'Planning',    color: '#a09ec0', bg: 'rgba(160,158,192,0.15)', border: 'rgba(160,158,192,0.3)' },
  'in-progress': { label: 'In Progress', color: '#3b82f6', bg: 'rgba(59,130,246,0.15)',  border: 'rgba(59,130,246,0.3)'  },
  'completed':   { label: 'Completed',   color: '#10b981', bg: 'rgba(16,185,129,0.15)',  border: 'rgba(16,185,129,0.3)'  },
  'on-hold':     { label: 'On Hold',     color: '#f59e0b', bg: 'rgba(245,158,11,0.15)',  border: 'rgba(245,158,11,0.3)'  },
};

function CreateProjectModal({ isOpen, onClose, onCreate }) {
  const [form, setForm]   = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Project name is required');
    setLoading(true);
    try {
      const data = await projectsAPI.create(form);
      onCreate(data.project);
      toast.success('Project created!');
      setForm({ name: '', description: '' });
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal animate-slide-up">
        <div className="modal-header">
          <h3 className="modal-title">New Project</h3>
          <button id="create-project-modal-close" className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="proj-name">Project Name *</label>
              <input
                id="proj-name"
                className="form-input"
                placeholder="e.g. Website Redesign"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="proj-desc">Description</label>
              <textarea
                id="proj-desc"
                className="form-textarea"
                placeholder="What is this project about?"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button id="create-project-submit" type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><Loader size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> Creating…</> : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Projects() {
  const { user }             = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await projectsAPI.getAll();
        setProjects(data.projects);
      } catch {
        toast.error('Failed to load projects');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleCreate = (project) => setProjects(prev => [project, ...prev]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try {
      await projectsAPI.delete(id);
      setProjects(prev => prev.filter(p => p._id !== id));
      toast.success('Project deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <FolderKanban size={30} color="#06b6d4" /> Projects
          </h1>
          <p className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''} you're part of</p>
        </div>
        <button id="open-create-project-btn" className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="card" style={{ padding: '4rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📁</div>
          <h3 style={{ marginBottom: '0.5rem' }}>No projects yet</h3>
          <p style={{ color: '#635f80', marginBottom: '1.5rem' }}>Create your first project to get started</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Create Project
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {projects.map(project => {
            const progress = project.taskCount > 0 ? Math.round((project.doneCount / project.taskCount) * 100) : 0;
            const isOwner = project.owner?._id === user?._id || project.owner === user?._id;

            return (
              <div key={project._id} className="card animate-fade-in" style={{
                position: 'relative', overflow: 'hidden', cursor: 'pointer',
                transition: 'all 0.25s',
              }}
                   onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = project.color + '60'; }}
                   onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}>
                {/* Color top bar */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: project.color }} />

                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem', paddingTop: '0.25rem' }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '10px',
                    background: project.color + '22', border: `1px solid ${project.color}40`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.2rem',
                  }}>
                    📋
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {/* Project status badge */}
                    {(() => {
                      const s = PROJECT_STATUS[project.status] || PROJECT_STATUS['planning'];
                      return (
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                          padding: '0.18rem 0.55rem', borderRadius: '99px',
                          fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.04em',
                          background: s.bg, color: s.color, border: `1px solid ${s.border}`,
                        }}>
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.color, display: 'inline-block' }} />
                          {s.label}
                        </span>
                      );
                    })()}
                    {/* Role badge */}
                    <span className={`badge ${project.userRole === 'admin' ? 'badge-admin' : 'badge-member'}`}>
                      {project.userRole}
                    </span>
                    {isOwner && (
                      <button
                        id={`delete-project-${project._id}`}
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={(e) => { e.stopPropagation(); handleDelete(project._id); }}
                        title="Delete project"
                        style={{ color: '#ef4444', padding: '0.3rem' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <Link to={`/projects/${project._id}`} style={{ textDecoration: 'none' }}>
                  <h3 style={{ marginBottom: '0.4rem', fontSize: '1.05rem', color: '#f1f0ff' }}>{project.name}</h3>
                  {project.description && (
                    <p style={{ fontSize: '0.82rem', color: '#a09ec0', marginBottom: '1rem', lineHeight: 1.5 }} className="truncate">
                      {project.description}
                    </p>
                  )}

                  {/* Progress bar */}
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.75rem', color: '#635f80' }}>Progress</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f1f0ff' }}>{progress}%</span>
                    </div>
                    <div style={{ height: '5px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${progress}%`,
                        background: progress === 100 ? '#10b981' : project.color,
                        borderRadius: '99px',
                        transition: 'width 0.5s ease',
                      }} />
                    </div>
                  </div>

                  {/* Meta row */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#635f80', fontSize: '0.8rem' }}>
                      <CheckSquare size={14} />
                      <span>{project.taskCount || 0} tasks</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#635f80', fontSize: '0.8rem' }}>
                      <Users size={14} />
                      <span>{project.members?.length || 0} members</span>
                    </div>
                  </div>

                  {/* Member avatars */}
                  <div style={{ display: 'flex', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    {project.members?.slice(0, 5).map((m, i) => (
                      <div
                        key={m.user?._id || i}
                        className="avatar avatar-sm"
                        style={{
                          background: m.user?.avatarColor || '#7c3aed', color: '#fff',
                          marginLeft: i > 0 ? '-8px' : 0,
                          border: '2px solid var(--bg-elevated)',
                          zIndex: 5 - i,
                        }}
                        title={m.user?.name}
                      >
                        {(m.user?.name || '?').slice(0,2).toUpperCase()}
                      </div>
                    ))}
                    {project.members?.length > 5 && (
                      <div className="avatar avatar-sm" style={{
                        background: 'rgba(255,255,255,0.1)', color: '#a09ec0',
                        marginLeft: '-8px', border: '2px solid var(--bg-elevated)',
                        fontSize: '0.6rem',
                      }}>
                        +{project.members.length - 5}
                      </div>
                    )}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}

      <CreateProjectModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
