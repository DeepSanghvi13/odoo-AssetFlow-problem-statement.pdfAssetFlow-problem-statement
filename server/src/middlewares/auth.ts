import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../prisma';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'Admin' | 'AssetManager' | 'DepartmentHead' | 'Employee';
    name: string;
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'assetflow_jwt_secret_key_change_me_in_production';

export async function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token not provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: string;
      email: string;
      role: 'Admin' | 'AssetManager' | 'DepartmentHead' | 'Employee';
      name: string;
    };

    // Verify employee exists and is active in DB
    const employee = await prisma.employee.findUnique({
      where: { id: decoded.id }
    });

    if (!employee) {
      return res.status(401).json({ error: 'User account not found' });
    }

    if (employee.status === 'Deactivated') {
      return res.status(403).json({ error: 'User account has been deactivated' });
    }

    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired access token' });
  }
}

export function requireRole(allowedRoles: ('Admin' | 'AssetManager' | 'DepartmentHead' | 'Employee')[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden: requires one of roles: ${allowedRoles.join(', ')}` });
    }

    next();
  };
}
