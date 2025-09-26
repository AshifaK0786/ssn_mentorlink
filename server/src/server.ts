import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { connectDB } from './config/db.js'
import { ENV } from './config/env.js'

import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import teamRoutes from './routes/teams.js'
import taskRoutes from './routes/tasks.js'
import attendanceRoutes from './routes/attendance.js'
import notificationRoutes from './routes/notifications.js'
import portfolioRoutes from './routes/portfolio.js'
import hodRoutes from './routes/hod.js'
import mentorRoutes from './routes/mentors.js'
import gpaRoutes from './routes/gpa.js'
import escalationRoutes from './routes/escalations.js'
import linkRoutes from './routes/links.js'

const app = express()

app.use(cors())
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/teams', teamRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/portfolio', portfolioRoutes)
app.use('/api/hod', hodRoutes)
app.use('/api/mentors', mentorRoutes)
app.use('/api/gpa', gpaRoutes)
app.use('/api/escalations', escalationRoutes)
app.use('/api/links', linkRoutes)

// Global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err)
  res.status(500).json({ message: 'Internal Server Error' })
})

connectDB().then(() => {
  app.listen(ENV.PORT, () => {
    console.log(`Server running at http://localhost:${ENV.PORT}`)
  })
})