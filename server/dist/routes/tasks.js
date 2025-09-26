import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { Task } from '../models/Task.js';
const router = Router();
// Create task (mentor)
router.post('/', auth(['mentor']), async (req, res) => {
    const task = await Task.create({
        title: req.body.title,
        description: req.body.description,
        mentor: req.user.id,
        team: req.body.team,
        assignees: req.body.assignees || [],
        dueDate: req.body.dueDate
    });
    res.status(201).json(task);
});
// List tasks for me (student/mentor)
router.get('/mine', auth(), async (req, res) => {
    const userId = req.user.id;
    const tasks = req.user.role === 'mentor'
        ? await Task.find({ mentor: userId })
        : await Task.find({ $or: [{ assignees: userId }] });
    res.json(tasks);
});
// Get task by id
router.get('/:id', auth(), async (req, res) => {
    const task = await Task.findById(req.params.id);
    if (!task)
        return res.status(404).json({ message: 'Not found' });
    res.json(task);
});
// Update task status (assignee)
router.patch('/:id/status', auth(), async (req, res) => {
    const task = await Task.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(task);
});
export default router;
