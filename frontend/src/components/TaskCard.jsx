import { Calendar, User, Trash2, Edit2, AlertCircle } from 'lucide-react';

const PRIORITY_COLORS = {
  low:    { bg: 'rgba(16,185,129,0.12)',  text: '#10b981', dot: '#10b981' },
  medium: { bg: 'rgba(245,158,11,0.12)', text: '#f59e0b', dot: '#f59e0b' },
  high:   { bg: 'rgba(239,68,68,0.12)',  text: '#ef4444', dot: '#ef4444' },
};

const STATUS_COLORS = {
  'todo':        { bg: 'rgba(107,114,128,0.15)', text: '#9ca3af' },
  'in-progress': { bg: 'rgba(59,130,246,0.15)',  text: '#3b82f6' },
  'done':        { bg: 'rgba(16,185,129,0.15)',  text: '#10b981' },
};

const STATUS_LABELS = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'done': 'Done',
};

export default function TaskCard({ task, onEdit, onDelete, onStatusChange, userRole, currentUserId }) {
  const priorityStyle = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium;
  const statusStyle   = STATUS_COLORS[task.status] || STATUS_COLORS.todo;

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
  const isAssignee = task.assignee?._id === currentUserId;
  const isAdmin    = userRole === 'admin';
  const canEdit    = isAdmin;
  const canChangeStatus = isAdmin || isAssignee;

  const formatDate = (d) => {
    if (!d) return null;
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div
      className="animate-fade-in"
      style={{
        background: 'rgba(26,26,46,0.8)',
        border: `1px solid ${isOverdue ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.07)'}`,
        borderRadius: '12px',
        padding: '1rem',
        transition: 'all 0.2s',
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = isOverdue ? 'rgba(239,68,68,0.6)' : 'rgba(124,58,237,0.4)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = isOverdue ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      {/* Priority stripe */}
      <div style={{
        position: 'absolute', top: 0, left: 0, bottom: 0, width: '3px',
        background: priorityStyle.dot,
        borderRadius: '12px 0 0 12px',
      }} />

      <div style={{ paddingLeft: '0.25rem' }}>
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.6rem' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f1f0ff', lineHeight: 1.4, flex: 1 }}>
            {task.title}
          </h4>
          {(canEdit || canChangeStatus) && (
            <div style={{ display: 'flex', gap: '0.25rem', flexShrink: 0 }}>
              {canEdit && (
                <button
                  id={`task-edit-${task._id}`}
                  className="btn btn-ghost btn-icon btn-sm"
                  onClick={() => onEdit(task)}
                  title="Edit task"
                  style={{ padding: '0.3rem' }}
                >
                  <Edit2 size={13} />
                </button>
              )}
              {canEdit && (
                <button
                  id={`task-delete-${task._id}`}
                  className="btn btn-ghost btn-icon btn-sm"
                  onClick={() => onDelete(task._id)}
                  title="Delete task"
                  style={{ padding: '0.3rem', color: '#ef4444' }}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Description */}
        {task.description && (
          <p style={{ fontSize: '0.8rem', color: '#a09ec0', marginBottom: '0.75rem', lineHeight: 1.5 }}
             className="truncate">
            {task.description}
          </p>
        )}

        {/* Badges row */}
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          <span style={{
            fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.5rem',
            borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '0.04em',
            background: priorityStyle.bg, color: priorityStyle.text,
          }}>
            {task.priority}
          </span>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          {/* Assignee */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {task.assignee ? (
              <>
                <div className="avatar avatar-sm"
                     style={{ background: task.assignee.avatarColor || '#7c3aed', color: '#fff' }}>
                  {(task.assignee.name || '?').slice(0,2).toUpperCase()}
                </div>
                <span style={{ fontSize: '0.75rem', color: '#a09ec0' }}>{task.assignee.name}</span>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#635f80' }}>
                <User size={13} />
                <span style={{ fontSize: '0.75rem' }}>Unassigned</span>
              </div>
            )}
          </div>

          {/* Due Date */}
          {task.dueDate && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: isOverdue ? '#ef4444' : '#635f80' }}>
              {isOverdue ? <AlertCircle size={13} /> : <Calendar size={13} />}
              <span style={{ fontSize: '0.72rem', fontWeight: isOverdue ? 600 : 400 }}>
                {formatDate(task.dueDate)}
              </span>
            </div>
          )}
        </div>

        {/* Status changer (for assignee/admin) */}
        {canChangeStatus && (
          <div style={{ marginTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.6rem' }}>
            <select
              id={`task-status-${task._id}`}
              className="form-select"
              value={task.status}
              onChange={(e) => onStatusChange(task._id, e.target.value)}
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.6rem', height: 'auto',
                       background: statusStyle.bg, color: statusStyle.text,
                       border: 'none', fontWeight: 600 }}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
