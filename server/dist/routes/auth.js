import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { ENV } from '../config/env.js';
const router = Router();
// Accept fields from all signup pages; extra fields are optional and stored if provided
const signupSchema = z.object({
    fullName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['student', 'mentor', 'hod', 'mentee']),
    department: z.string().optional(),
    mentorId: z.string().optional(),
    phone: z.string().optional(),
    // Mentor
    designation: z.string().optional(),
    expertise: z.string().optional(),
    officeLocation: z.string().optional(),
    // HOD
    employeeId: z.string().optional(),
    // Student/Mentee
    rollNumber: z.string().optional(),
    teamId: z.string().optional(),
    year: z.string().optional(),
    section: z.string().optional()
});
router.post('/signup', async (req, res) => {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ message: 'Invalid data', errors: parsed.error.flatten() });
    const data = parsed.data;
    // normalize email casing
    const email = data.email.toLowerCase().trim();
    const existing = await User.findOne({ email });
    if (existing)
        return res.status(409).json({ message: 'Email already exists' });
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await User.create({
        fullName: data.fullName,
        email,
        passwordHash,
        role: data.role,
        department: data.department,
        mentorId: data.mentorId,
        phone: data.phone,
        designation: data.designation,
        expertise: data.expertise,
        officeLocation: data.officeLocation,
        employeeId: data.employeeId,
        rollNumber: data.rollNumber,
        teamId: data.teamId,
        year: data.year,
        section: data.section
    });
    res.status(201).json({ id: user._id, email: user.email });
});
// Optional role check during login to validate page-specific logins
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['student', 'mentor', 'hod', 'mentee']).optional()
});
router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ message: 'Invalid data' });
    const { email, password, role } = parsed.data;
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user)
        return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok)
        return res.status(401).json({ message: 'Invalid credentials' });
    if (role && role !== user.role) {
        return res.status(403).json({ message: 'Role mismatch for this login' });
    }
    const token = jwt.sign({ id: user._id.toString(), role: user.role }, ENV.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role } });
});
export default router;
