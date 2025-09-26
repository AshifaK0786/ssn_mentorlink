import { Router } from 'express'
import { auth, AuthRequest } from '../middlewares/auth.js'
import { GPA } from '../models/GPA.js'

const router = Router()

// Mentor/HOD can set GPA for a student, or student can update own GPA if allowed by UI
router.post('/', auth(['mentor', 'hod', 'student']), async (req: AuthRequest, res) => {
  const { student, semester, gpa } = req.body
  const target = student || req.user!.id
  const record = await GPA.findOneAndUpdate(
    { student: target, semester },
    { $set: { gpa } },
    { upsert: true, new: true }
  )
  res.status(201).json(record)
})

// Get GPA history for me
router.get('/mine', auth(['student', 'mentee']), async (req: AuthRequest, res) => {
  const items = await GPA.find({ student: req.user!.id }).sort({ semester: 1 })
  res.json(items)
})

export default router