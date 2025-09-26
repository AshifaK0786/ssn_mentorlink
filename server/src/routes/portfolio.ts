import { Router } from 'express'
import { auth, AuthRequest } from '../middlewares/auth.js'
import { Portfolio } from '../models/Portfolio.js'

const router = Router()

router.get('/mine', auth(['student', 'mentee']), async (req: AuthRequest, res) => {
  const p = await Portfolio.findOne({ student: req.user!.id })
  res.json(p)
})

router.post('/mine', auth(['student', 'mentee']), async (req: AuthRequest, res) => {
  const p = await Portfolio.findOneAndUpdate(
    { student: req.user!.id },
    { $set: { ...req.body, student: req.user!.id } },
    { upsert: true, new: true }
  )
  res.status(201).json(p)
})

router.get('/:studentId', auth(), async (req, res) => {
  const p = await Portfolio.findOne({ student: req.params.studentId })
  res.json(p)
})

export default router