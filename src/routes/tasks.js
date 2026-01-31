const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { requireAuth, attachUser } = require('../middleware/auth');

// All task routes require authentication
router.use(requireAuth);
router.use(attachUser);

// Task routes
router.get('/', taskController.listTasks);
router.post('/', taskController.createTask);
router.post('/:id/complete', taskController.completeTask);
router.post('/:id/delete', taskController.deleteTask);
router.post('/:id/restore', taskController.restoreTask);

module.exports = router;