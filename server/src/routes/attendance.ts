import { Router } from 'express'
import { auth, AuthRequest } from '../middlewares/auth.js'
import { AttendanceSession } from '../models/Attendance.js'

const router = Router()

// Create attendance session (mentor)
router.post('/', auth(['mentor']), async (req: AuthRequest, res) => {
  const session = await AttendanceSession.create({
    mentor: req.user!.id,
    team: req.body.team,
    date: req.body.date || new Date(),
    records: req.body.records || []
  })
  res.status(201).json(session)
})

// List my sessions (mentor)
router.get('/mine', auth(['mentor']), async (req: AuthRequest, res) => {
  const sessions = await AttendanceSession.find({ mentor: req.user!.id })
  res.json(sessions)
})

export default router