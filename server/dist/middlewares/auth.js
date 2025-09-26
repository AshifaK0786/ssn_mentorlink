import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
export function auth(requiredRoles) {
    return (req, res, next) => {
        const header = req.headers.authorization;
        if (!header?.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const token = header.slice(7);
        try {
            const payload = jwt.verify(token, ENV.JWT_SECRET);
            if (requiredRoles && !requiredRoles.includes(payload.role)) {
                return res.status(403).json({ message: 'Forbidden' });
            }
            req.user = payload;
            next();
        }
        catch {
            return res.status(401).json({ message: 'Invalid token' });
        }
    };
}
