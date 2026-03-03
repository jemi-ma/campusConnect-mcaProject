import { verifyToken } from '../utils/tokens.js';
import { User } from '../models/User.js';

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const token = header.split(' ')[1];
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

export function requireRole(roles = []) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
}

// Middleware to check if faculty user is approved
// Used to prevent unapproved faculty from creating tasks
export function requireApproval(req, res, next) {
  if (req.user.role === 'faculty' && !req.user.isApproved) {
    return res.status(403).json({ 
      message: 'Faculty account pending admin approval. You cannot create tasks until approved.' 
    });
  }
  next();
}

// Middleware to prevent admin from accessing profile completion routes
// Admin accounts do not participate in tasks or have profiles
export function preventAdminProfileEdit(req, res, next) {
  if (req.user.role === 'admin') {
    return res.status(403).json({ 
      message: 'Admin accounts cannot modify user profiles. Admins do not participate in tasks.' 
    });
  }
  next();
}

