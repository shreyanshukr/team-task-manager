import { useState, useEffect } from 'react';
import { X, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

const INITIAL_FORM = {
  title: '', description: '', assignee: '',
  status: 'todo', priority: 'medium', dueDate: '',
};

export default function TaskModal({ isOpen, onClose, onSubmit, members = [], initialData = null, isAdmin }) {
  const [form, setForm]       = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm({
        title:       initialData.title || '',
        description: initialData.description || '',
        assignee:    initialData.assignee?._id || '',
        status:      initialData.status || 'todo',
        priority:    initialData.priority || 'medium',
        dueDate:     initialData.dueDate ? initialData.dueDate.slice(0, 10) : '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Task title is required');
    setLoading(true);
    try {
      await onSubmit({
        ...form,
        assignee: form.assignee || null,
        dueDate:  form.dueDate || null,
      });
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal animate-slide-up">
        <div className="modal-header">
          <h3 className="modal-title">{initialData ? 'Edit Task' : 'Create Task'}</h3>
          <button id="task-modal-close" className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Title */}
            <div className="form-group">
              <label className="form-label" htmlFor="task-title">Title *</label>
              <input
                id="task-title"
                name="title"
                className="form-input"
                placeholder="Task title..."
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label" htmlFor="task-desc">Description</label>
              <textarea
                id="task-desc"
                name="description"
                className="form-textarea"
                placeholder="What needs to be done?"
                value={form.description}
                onChange={handleChange}
              />
            </div>

            {/* Row: Priority + Status */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-priority">Priority</label>
                <select id="task-priority" name="priority" className="form-select" value={form.priority} onChange={handleChange}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="task-status">Status</label>
                <select id="task-status" name="status" className="form-select" value={form.status} onChange={handleChange}>
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
            </div>

            {/* Assignee */}
            {isAdmin && (
              <div className="form-group">
                <label className="form-label" htmlFor="task-assignee">Assign To</label>
                <select id="task-assignee" name="assignee" className="form-select" value={form.assignee} onChange={handleChange}>
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.user._id} value={m.user._id}>
                      {m.user.name} ({m.role})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Due Date */}
            <div className="form-group">
              <label className="form-label" htmlFor="task-due">Due Date</label>
              <input
                id="task-due"
                type="date"
                name="dueDate"
                className="form-input"
                value={form.dueDate}
                onChange={handleChange}
                style={{ colorScheme: 'dark' }}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button id="task-modal-submit" type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><Loader size={14} className="spin" /> Saving…</> : (initialData ? 'Update Task' : 'Create Task')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
