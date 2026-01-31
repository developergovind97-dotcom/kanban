import { Request, Response, NextFunction } from 'express';
import { admin } from '../firebase';
import { User } from '../models';

export interface AuthRequest extends Request {
    user?: any;
}

export const verifyToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (token === 'demo-token') {
        let user = await User.findOne({ firebaseUid: 'demo-guest-uid' });
        if (!user) {
            user = await User.create({
                email: 'demo@syncspace.com',
                name: 'Demo Guest',
                firebaseUid: 'demo-guest-uid',
                role: 'MANAGER'
            });
        }
        req.user = user;
        return next();
    }

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const decodedToken = await admin.auth().verifyIdToken(token);
        let user = await User.findOne({ firebaseUid: decodedToken.uid });

        if (!user) {
            // Auto-create user if they don't exist in MongoDB but have valid Firebase Token
            // This handles the first login flow
            user = await User.create({
                email: decodedToken.email,
                name: decodedToken.name || decodedToken.email?.split('@')[0] || 'User',
                firebaseUid: decodedToken.uid,
                role: 'MEMBER' // Default role
            });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Token verification failed:', error);
        return res.status(401).json({ message: 'Invalid token' });
    }
};

export const requireRole = (roles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
        }
        next();
    };
};
