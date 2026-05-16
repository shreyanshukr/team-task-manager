const express = require('express');
const { body } = require('express-validator');
const { getTasks, createTask, getTask, updateTask, deleteTask } = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router
  .route('/project/:projectId')
  .get(getTasks)
  .post(
    [body('title').trim().notEmpty().withMessage('Task title is required')],
    createTask
  );

router
  .route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(deleteTask);

module.exports = router;
