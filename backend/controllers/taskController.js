const { validationResult } = require('express-validator');
const Task = require('../models/Task');
const Project = require('../models/Project');

// Helper: verify user is member of project
const getProjectMembership = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return { project: null, member: null };
  const member = project.members.find((m) => m.user.toString() === userId.toString());
  return { project, member };
};

// @desc    Get tasks for a project
// @route   GET /api/tasks/project/:projectId
// @access  Protected (member)
const getTasks = async (req, res) => {
  try {
    const { project, member } = await getProjectMembership(req.params.projectId, req.user._id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    if (!member) return res.status(403).json({ success: false, message: 'Not a member of this project' });

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignee', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a task
// @route   POST /api/tasks/project/:projectId
// @access  Protected (admin)
const createTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { project, member } = await getProjectMembership(req.params.projectId, req.user._id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    if (!member) return res.status(403).json({ success: false, message: 'Not a member of this project' });
    if (member.role !== 'admin') return res.status(403).json({ success: false, message: 'Admin access required to create tasks' });

    const { title, description, assignee, status, priority, dueDate } = req.body;

    // Validate assignee is a project member
    if (assignee) {
      const assigneeMember = project.members.find((m) => m.user.toString() === assignee);
      if (!assigneeMember) {
        return res.status(400).json({ success: false, message: 'Assignee must be a project member' });
      }
    }

    const task = await Task.create({
      title,
      description,
      project: req.params.projectId,
      assignee: assignee || null,
      createdBy: req.user._id,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate: dueDate || null,
    });

    await task.populate('assignee', 'name email avatarColor');
    await task.populate('createdBy', 'name email avatarColor');

    res.status(201).json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Protected (member of project)
const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor')
      .populate('project', 'name');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const { member } = await getProjectMembership(task.project._id, req.user._id);
    if (!member) return res.status(403).json({ success: false, message: 'Access denied' });

    res.json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Protected (admin can update all fields; member/assignee can only update status)
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const { project, member } = await getProjectMembership(task.project, req.user._id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    if (!member) return res.status(403).json({ success: false, message: 'Access denied' });

    const isAdmin = member.role === 'admin';
    const isAssignee = task.assignee && task.assignee.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignee) {
      return res.status(403).json({ success: false, message: 'You can only update tasks assigned to you' });
    }

    if (isAdmin) {
      // Admin can update everything
      const { title, description, assignee, status, priority, dueDate } = req.body;
      if (title) task.title = title;
      if (description !== undefined) task.description = description;
      if (assignee !== undefined) task.assignee = assignee || null;
      if (status) task.status = status;
      if (priority) task.priority = priority;
      if (dueDate !== undefined) task.dueDate = dueDate || null;
    } else {
      // Member/assignee can only update status
      if (req.body.status) task.status = req.body.status;
    }

    await task.save();
    await task.populate('assignee', 'name email avatarColor');
    await task.populate('createdBy', 'name email avatarColor');

    res.json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Protected (admin)
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const { member } = await getProjectMembership(task.project, req.user._id);
    if (!member || member.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    await task.deleteOne();
    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getTasks, createTask, getTask, updateTask, deleteTask };
