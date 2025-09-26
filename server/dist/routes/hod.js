import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { User } from '../models/User.js';
import { DocModel as Document } from '../models/Document.js';
import { Escalation } from '../models/Escalation.js';
const router = Router();
// HOD: list mentors
router.get('/mentors', auth(['hod']), async (_req, res) => {
    const mentors = await User.find({ role: 'mentor' }).select('-passwordHash');
    res.json(mentors);
});
// HOD: list students
router.get('/students', auth(['hod']), async (_req, res) => {
    const students = await User.find({ role: 'student' }).select('-passwordHash');
    res.json(students);
});
// HOD: documents CRUD (simple)
router.post('/documents', auth(['hod']), async (req, res) => {
    const doc = await Document.create({ title: req.body.title, url: req.body.url, type: req.body.type, owner: req.user.id });
    res.status(201).json(doc);
});
router.get('/documents', auth(['hod']), async (req, res) => {
    const docs = await Document.find({ owner: req.user.id });
    res.json(docs);
});
// Escalations
router.get('/escalations', auth(['hod']), async (_req, res) => {
    const items = await Escalation.find({ to: { $exists: true } }).populate('raisedBy', 'fullName').sort({ createdAt: -1 });
    res.json(items);
});
router.patch('/escalations/:id', auth(['hod']), async (req, res) => {
    const item = await Escalation.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(item);
});
export default router;
