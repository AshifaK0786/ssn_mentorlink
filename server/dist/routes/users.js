import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { User } from '../models/User.js';
const router = Router();
router.get('/me', auth(), async (req, res) => {
    const me = await User.findById(req.user.id).select('-passwordHash');
    res.json(me);
});
// Admin/HOD: list mentees optionally filtered by mentorId
router.get('/mentees', auth(['hod', 'mentor']), async (req, res) => {
    const { mentorId } = req.query;
    const filter = { role: { $in: ['student', 'mentee'] } };
    if (mentorId)
        filter.mentorId = mentorId;
    const mentees = await User.find(filter).select('fullName email department rollNumber year section teamId mentorId');
    res.json(mentees);
});
export default router;
