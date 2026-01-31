const Task = require('../models/Task');

exports.listTasks = async (req, res, next) => {
    const status = req.query.status;
    const filter = { user: req.session.userId };

    if (status) {
        filter.status = status;
    } else {
        filter.status = { $ne: 'deleted' };
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.render('index', {
        tasks,
        currentFilter: status || 'all',
        error: req.flash('errors'),
        success: req.flash('success')
    });
}

exports.createTask = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    
    if (!title || title.trim().length === 0) {
      req.flash('error', 'Task title is required');
      return res.redirect('/tasks');
    }

    await Task.create({ 
      title: title.trim(), 
      description: description?.trim() || '', 
      user: req.session.userId 
    });
    
    req.logger.info('Task created', { userId: req.session.userId, title });
    req.flash('success', 'Task created successfully');
    
    res.redirect('/tasks');
  } catch (err) {
    next(err);
  }
};

async function changeTaskStatus(req, res, next, newStatus) {
  try {
    const task = await Task.findOne({ 
      _id: req.params.id, 
      user: req.session.userId 
    });

    if (!task) {
      req.flash('error', 'Task not found');
      return res.redirect('/tasks');
    }

    task.status = newStatus;
    await task.save();
    
    req.logger.info('Task status changed', { 
      taskId: task._id, 
      userId: req.session.userId, 
      newStatus 
    });
    
    req.flash('success', `Task ${newStatus}`);
    res.redirect('/tasks');
  } catch (err) {
    next(err);
  }
}

exports.completeTask = (req, res, next) => changeTaskStatus(req, res, next, 'completed');
exports.deleteTask = (req, res, next) => changeTaskStatus(req, res, next, 'deleted');
exports.restoreTask = (req, res, next) => changeTaskStatus(req, res, next, 'pending');