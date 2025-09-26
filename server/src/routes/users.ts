import { Router } from 'express'
import { auth, AuthRequest } from '../middlewares/auth.js'
import { User } from '../models/User.js'

const router = Router()

router.get('/me', auth(), async (req: AuthRequest, res) => {
  const me = await User.findById(req.user!.id).select('-passwordHash')
  res.json(me)
})

// Admin/HOD: list mentees optionally filtered by mentorId
router.get('/mentees', auth(['hod', 'mentor']), async (req: AuthRequest, res) => {
  const { mentorId } = req.query as { mentorId?: string }
  const filter: any = { role: { $in: ['student', 'mentee'] } }
  if (mentorId) filter.mentorId = mentorId
  const mentees = await User.find(filter).select('fullName email department rollNumber year section teamId mentorId')
  res.json(mentees)
})

export default router