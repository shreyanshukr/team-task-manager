const Project = require('../models/Project');

/**
 * Middleware factory: checks if the authenticated user has a given role in the project.
 * Usage: checkRole('admin') or checkRole('admin', 'member')
 */
const checkRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const projectId = req.params.projectId || req.params.id || req.body.projectId;
      const project = await Project.findById(projectId);

      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      const member = project.members.find(
        (m) => m.user.toString() === req.user._id.toString()
      );

      if (!member) {
        return res.status(403).json({ success: false, message: 'Not a member of this project' });
      }

      if (!allowedRoles.includes(member.role)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Required role: ${allowedRoles.join(' or ')}`,
        });
      }

      req.project = project;
      req.userRole = member.role;
      next();
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  };
};

module.exports = { checkRole };
