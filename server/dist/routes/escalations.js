import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { Escalation } from '../models/Escalation.js';
const router = Router();
// Create escalation (student/mentor)
router.post('/', auth(['student', 'mentor']), async (req, res) => {
    const item = await Escalation.create({ raisedBy: req.user.id, to: req.body.to, title: req.body.title, description: req.body.description });
    res.status(201).json(item);
});
// My escalations (student/mentor)
router.get('/mine', auth(['student', 'mentor']), async (req, res) => {
    const items = await Escalation.find({ raisedBy: req.user.id }).sort({ createdAt: -1 });
    res.json(items);
});
export default router;
