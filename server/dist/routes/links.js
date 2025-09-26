import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { User } from '../models/User.js';
const router = Router();
// Student self-links to a mentor using mentorId code
router.post('/student-to-mentor', auth(['student', 'mentee']), async (req, res) => {
    const { mentorCode, allowReassign } = req.body;
    if (!mentorCode)
        return res.status(400).json({ message: 'mentorCode is required' });
    const mentor = await User.findOne({ role: 'mentor', mentorId: mentorCode });
    if (!mentor)
        return res.status(404).json({ message: 'Mentor not found' });
    const me = await User.findById(req.user.id);
    if (!me)
        return res.status(404).json({ message: 'User not found' });
    if (!['student', 'mentee'].includes(me.role))
        return res.status(400).json({ message: 'Only mentees can link mentors' });
    if (me.mentorId && me.mentorId !== mentor.mentorId && !allowReassign) {
        return res.status(409).json({ message: 'Already linked to a mentor. Pass allowReassign=true to change.' });
    }
    me.mentorId = mentor.mentorId;
    await me.save();
    res.json({ message: 'Linked to mentor', mentor: { id: mentor._id, fullName: mentor.fullName, mentorId: mentor.mentorId } });
});
// Admin/Mentor assigns a mentee to a mentor by mentorId code
// Body can include either menteeId (preferred), rollNumber, or email to identify the mentee.
// Prevent reassignment unless allowReassign = true.
router.post('/assign-mentor', auth(['mentor', 'hod']), async (req, res) => {
    const { menteeId, rollNumber, email, mentorCode, allowReassign } = req.body;
    if (!mentorCode)
        return res.status(400).json({ message: 'mentorCode is required' });
    if (!menteeId && !rollNumber && !email) {
        return res.status(400).json({ message: 'Specify menteeId or rollNumber or email' });
    }
    const mentor = await User.findOne({ role: 'mentor', mentorId: mentorCode });
    if (!mentor)
        return res.status(404).json({ message: 'Mentor not found' });
    const mentee = await (async () => {
        if (menteeId)
            return User.findById(menteeId);
        if (rollNumber)
            return User.findOne({ rollNumber });
        if (email)
            return User.findOne({ email: email.toLowerCase().trim() });
        return null;
    })();
    if (!mentee)
        return res.status(404).json({ message: 'Mentee not found' });
    if (!['student', 'mentee'].includes(mentee.role)) {
        return res.status(400).json({ message: 'Target user is not a mentee/student' });
    }
    if (mentee.mentorId && mentee.mentorId !== mentor.mentorId && !allowReassign) {
        return res.status(409).json({ message: 'Mentee already linked to a different mentor. Pass allowReassign=true to override.' });
    }
    mentee.mentorId = mentor.mentorId;
    await mentee.save();
    return res.json({
        message: 'Mentor assigned',
        mentee: {
            id: mentee._id,
            fullName: mentee.fullName,
            email: mentee.email,
            rollNumber: mentee.rollNumber,
            mentorId: mentee.mentorId,
        },
        mentor: { id: mentor._id, fullName: mentor.fullName, mentorId: mentor.mentorId },
    });
});
export default router;
