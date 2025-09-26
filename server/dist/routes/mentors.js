import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { User } from '../models/User.js';
import { Team } from '../models/Team.js';
import { Task } from '../models/Task.js';
const router = Router();
// Mentor dashboard quick stats
router.get('/dashboard', auth(['mentor']), async (req, res) => {
    const mentorUserId = req.user.id;
    // Find this mentor's human-readable mentorId code
    const me = await User.findById(mentorUserId).select('mentorId');
    const mentorCode = me?.mentorId;
    const [teams, tasks, students] = await Promise.all([
        Team.countDocuments({ mentor: mentorUserId }),
        Task.countDocuments({ mentor: mentorUserId }),
        // Count mentees linked to this mentor code
        mentorCode ? User.countDocuments({ role: { $in: ['student', 'mentee'] }, mentorId: mentorCode }) : Promise.resolve(0)
    ]);
    res.json({ teams, tasks, students });
});
// Mentor: list assigned mentees
router.get('/mentees', auth(['mentor']), async (req, res) => {
    const me = await User.findById(req.user.id).select('mentorId');
    if (!me?.mentorId)
        return res.json([]);
    const mentees = await User.find({ role: { $in: ['student', 'mentee'] }, mentorId: me.mentorId })
        .select('fullName email rollNumber year section teamId mentorId');
    res.json(mentees);
});
// Public: best mentors (simple sort by createdAt desc)
router.get('/best', async (_req, res) => {
    const mentors = await User.find({ role: 'mentor' }).sort({ createdAt: -1 }).limit(10).select('fullName department mentorId');
    res.json(mentors);
});
// Public: lookup mentor by mentorId code
router.get('/by-code/:code', async (req, res) => {
    const code = (req.params.code || '').trim();
    if (!code)
        return res.status(400).json({ message: 'Code is required' });
    const mentor = await User.findOne({ role: 'mentor', mentorId: code }).select('fullName email department mentorId designation expertise phone officeLocation employeeId');
    if (!mentor)
        return res.status(404).json({ message: 'Mentor not found' });
    res.json(mentor);
});
export default router;
