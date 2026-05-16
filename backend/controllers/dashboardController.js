const Task = require('../models/Task');
const Project = require('../models/Project');

// @desc    Get dashboard stats for current user
// @route   GET /api/dashboard/stats
// @access  Protected
const getDashboardStats = async (req, res) => {
  try {
    // Get all projects the user is a member of
    const projects = await Project.find({ 'members.user': req.user._id });
    const projectIds = projects.map((p) => p._id);

    if (projectIds.length === 0) {
      // No projects yet — return zeroed stats
      return res.json({
        success: true,
        stats: {
          totalProjects: 0,
          totalTasks: 0,
          todoTasks: 0,
          inProgressTasks: 0,
          doneTasks: 0,
          overdueTasks: 0,
          overdueTasksList: [],
          myTasks: 0,
          myTasksDone: 0,
          tasksPerUser: [],
          recentTasks: [],
        },
      });
    }

    // All tasks in those projects (with populated refs)
    const allTasks = await Task.find({ project: { $in: projectIds } })
      .populate('assignee', 'name email avatarColor')
      .populate('project', 'name color');

    const now = new Date();

    // Basic counts
    const totalTasks      = allTasks.length;
    const todoTasks       = allTasks.filter((t) => t.status === 'todo').length;
    const inProgressTasks = allTasks.filter((t) => t.status === 'in-progress').length;
    const doneTasks       = allTasks.filter((t) => t.status === 'done').length;
    const overdueTasks    = allTasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done'
    );

    // Admin projects — to build tasksPerUser breakdown
    const adminProjectIds = new Set(
      projects
        .filter((p) =>
          p.members.some(
            (m) => m.user.toString() === req.user._id.toString() && m.role === 'admin'
          )
        )
        .map((p) => p._id.toString())
    );

    const tasksPerUser = {};
    allTasks.forEach((task) => {
      // Only count tasks belonging to projects where current user is admin
      const projId = task.project?._id?.toString() || task.project?.toString();
      if (!adminProjectIds.has(projId)) return;

      if (task.assignee) {
        const userId = task.assignee._id.toString();
        if (!tasksPerUser[userId]) {
          tasksPerUser[userId] = { user: task.assignee, total: 0, done: 0 };
        }
        tasksPerUser[userId].total++;
        if (task.status === 'done') tasksPerUser[userId].done++;
      }
    });

    // My tasks
    const myTasks = allTasks.filter(
      (t) => t.assignee && t.assignee._id.toString() === req.user._id.toString()
    );

    // Recent tasks
    const recentTasks = await Task.find({ project: { $in: projectIds } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('assignee', 'name email avatarColor')
      .populate('project', 'name color')
      .populate('createdBy', 'name');

    res.json({
      success: true,
      stats: {
        totalProjects:    projects.length,
        totalTasks,
        todoTasks,
        inProgressTasks,
        doneTasks,
        overdueTasks:     overdueTasks.length,
        overdueTasksList: overdueTasks.slice(0, 5),
        myTasks:          myTasks.length,
        myTasksDone:      myTasks.filter((t) => t.status === 'done').length,
        tasksPerUser:     Object.values(tasksPerUser),
        recentTasks,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboardStats };
