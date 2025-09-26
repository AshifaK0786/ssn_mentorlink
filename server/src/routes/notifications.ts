import { Router } from 'express'
import { auth, AuthRequest } from '../middlewares/auth.js'
import { Notification } from '../models/Notification.js'

const router = Router()

router.post('/', auth(), async (req: AuthRequest, res) => {
  const notif = await Notification.create({ user: req.body.user, title: req.body.title, message: req.body.message })
  res.status(201).json(notif)
})

router.get('/mine', auth(), async (req: AuthRequest, res) => {
  const items = await Notification.find({ user: req.user!.id }).sort({ createdAt: -1 })
  res.json(items)
})

router.patch('/:id/read', auth(), async (_req, res) => {
  const item = await Notification.findByIdAndUpdate(_req.params.id, { read: true }, { new: true })
  res.json(item)
})

export default router