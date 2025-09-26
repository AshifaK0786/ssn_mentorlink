import { Router } from 'express'
import { auth, AuthRequest } from '../middlewares/auth.js'
import { Team } from '../models/Team.js'

const router = Router()

// Create team (mentor)
router.post('/', auth(['mentor']), async (req: AuthRequest, res) => {
  const team = await Team.create({ name: req.body.name, mentor: req.user!.id, members: req.body.members || [] })
  res.status(201).json(team)
})

// List my teams (mentor)
router.get('/mine', auth(['mentor']), async (req: AuthRequest, res) => {
  const teams = await Team.find({ mentor: req.user!.id }).populate('members', 'fullName email')
  res.json(teams)
})

// Get team by id
router.get('/:id', auth(), async (req, res) => {
  const team = await Team.findById(req.params.id).populate('mentor', 'fullName').populate('members', 'fullName')
  if (!team) return res.status(404).json({ message: 'Not found' })
  res.json(team)
})

export default router