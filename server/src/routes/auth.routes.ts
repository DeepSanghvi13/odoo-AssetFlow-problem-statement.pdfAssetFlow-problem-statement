import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../prisma';
import { authenticateToken, AuthenticatedRequest, requireRole } from '../middlewares/auth';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'assetflow_jwt_secret_key_change_me_in_production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'assetflow_jwt_refresh_secret_key_change_me_in_production';

// Helpers to generate tokens
function generateAccessToken(user: { id: string; email: string; role: string; name: string }) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '15m' }
  );
}

function generateRefreshToken(user: { id: string; email: string; role: string; name: string }) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
}

// 1. SIGNUP - Creates Employee accounts only
router.post('/register', async (req, res) => {
  const { name, email, password, departmentName } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  try {
    const existing = await prisma.employee.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email address already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    
    // Find department if provided
    let deptId: string | undefined;
    if (departmentName) {
      const dept = await prisma.department.findUnique({ where: { name: departmentName } });
      if (dept) deptId = dept.id;
    }

    // Always create account as Employee role
    const employee = await prisma.employee.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'Employee',
        status: 'Active',
        departmentId: deptId
      }
    });

    // Create system notification
    await prisma.systemNotification.create({
      data: {
        title: 'Welcome to AssetFlow AI',
        message: `Account created successfully for ${name}. Role set to Employee.`,
        type: 'Success',
        userId: employee.id
      }
    });

    // Add activity log
    await prisma.activityLog.create({
      data: {
        userId: employee.id,
        action: 'Account Signup',
        time: new Date().toLocaleTimeString(),
        ip: req.ip || '127.0.0.1',
        details: `Employee signed up with email: ${email}`
      }
    });

    const accessToken = generateAccessToken(employee);
    const refreshToken = generateRefreshToken(employee);

    await prisma.employee.update({
      where: { id: employee.id },
      data: { refreshToken }
    });

    return res.status(201).json({
      message: 'User registered successfully',
      accessToken,
      refreshToken,
      user: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        status: employee.status,
        badges: employee.badges
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 2. LOGIN
router.post('/login', async (req, res) => {
  const { email, password, rememberMe } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const employee = await prisma.employee.findUnique({
      where: { email }
    });

    if (!employee) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    if (employee.status === 'Deactivated') {
      return res.status(403).json({ error: 'This user account has been deactivated' });
    }

    const isMatch = await bcrypt.compare(password, employee.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Check if 2FA is enabled
    if (employee.otpEnabled) {
      return res.status(200).json({
        twoFactorRequired: true,
        tempToken: jwt.sign({ id: employee.id }, JWT_SECRET, { expiresIn: '5m' })
      });
    }

    const accessToken = generateAccessToken(employee);
    const refreshToken = generateRefreshToken(employee);

    await prisma.employee.update({
      where: { id: employee.id },
      data: { refreshToken }
    });

    await prisma.activityLog.create({
      data: {
        userId: employee.id,
        action: 'Account Login',
        time: new Date().toLocaleTimeString(),
        ip: req.ip || '127.0.0.1',
        details: `Logged in user: ${employee.name}`
      }
    });

    return res.status(200).json({
      accessToken,
      refreshToken,
      user: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        status: employee.status,
        badges: employee.badges
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 3. VERIFY 2FA / OTP (Mock OTP check for verification)
router.post('/verify-2fa', async (req, res) => {
  const { tempToken, code } = req.body;
  if (!tempToken || !code) {
    return res.status(400).json({ error: 'Temp token and verification code required' });
  }

  try {
    const decoded = jwt.verify(tempToken, JWT_SECRET) as { id: string };
    const employee = await prisma.employee.findUnique({ where: { id: decoded.id } });

    if (!employee) {
      return res.status(400).json({ error: 'User not found' });
    }

    // For demo/sim purposes, verify code is "123456" or any match
    if (code !== '123456' && code !== employee.otpSecret) {
      return res.status(400).json({ error: 'Invalid 2FA code' });
    }

    const accessToken = generateAccessToken(employee);
    const refreshToken = generateRefreshToken(employee);

    await prisma.employee.update({
      where: { id: employee.id },
      data: { refreshToken }
    });

    return res.status(200).json({
      accessToken,
      refreshToken,
      user: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        status: employee.status,
        badges: employee.badges
      }
    });
  } catch (err) {
    return res.status(401).json({ error: 'Invalid temporary session' });
  }
});

// 4. REFRESH TOKEN ROTATION
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ error: 'Refresh token is required' });
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as any;
    const employee = await prisma.employee.findUnique({ where: { id: decoded.id } });

    if (!employee || employee.refreshToken !== refreshToken) {
      return res.status(403).json({ error: 'Invalid refresh token credentials' });
    }

    const newAccessToken = generateAccessToken(employee);
    const newRefreshToken = generateRefreshToken(employee);

    await prisma.employee.update({
      where: { id: employee.id },
      data: { refreshToken: newRefreshToken }
    });

    return res.status(200).json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (err) {
    return res.status(403).json({ error: 'Refresh token expired' });
  }
});

// 5. PROMOTE USER (Admin only)
router.post('/promote', authenticateToken, requireRole(['Admin']), async (req: AuthenticatedRequest, res) => {
  const { employeeId, role } = req.body;
  if (!employeeId || !role) {
    return res.status(400).json({ error: 'Employee ID and role are required' });
  }

  if (!['Admin', 'AssetManager', 'DepartmentHead', 'Employee'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role scope specified' });
  }

  try {
    const updated = await prisma.employee.update({
      where: { id: employeeId },
      data: { role: role as any }
    });

    await prisma.systemNotification.create({
      data: {
        title: 'Role Upgrade',
        message: `Your account role has been promoted to ${role} by ${req.user?.name}.`,
        type: 'Success',
        userId: employeeId
      }
    });

    await prisma.activityLog.create({
      data: {
        userId: req.user!.id,
        action: 'Employee Role Promotion',
        time: new Date().toLocaleTimeString(),
        ip: req.ip || '127.0.0.1',
        details: `Promoted employee ${updated.name} to role: ${role}`
      }
    });

    return res.status(200).json({
      message: `Employee promoted to ${role}`,
      employee: {
        id: updated.id,
        name: updated.name,
        role: updated.role
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 6. DEACTIVATE EMPLOYEE (Admin or AssetManager)
router.post('/deactivate', authenticateToken, requireRole(['Admin', 'AssetManager']), async (req: AuthenticatedRequest, res) => {
  const { employeeId } = req.body;

  try {
    const target = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!target) return res.status(404).json({ error: 'Employee not found' });
    if (target.role === 'Admin') return res.status(400).json({ error: 'Cannot deactivate Admin accounts' });

    const updated = await prisma.employee.update({
      where: { id: employeeId },
      data: { status: 'Deactivated', refreshToken: null }
    });

    await prisma.activityLog.create({
      data: {
        userId: req.user!.id,
        action: 'Employee Deactivated',
        time: new Date().toLocaleTimeString(),
        ip: req.ip || '127.0.0.1',
        details: `Deactivated account of employee: ${updated.name}`
      }
    });

    return res.status(200).json({ message: 'Employee deactivated successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 7. FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  try {
    const employee = await prisma.employee.findUnique({ where: { email } });
    if (!employee) {
      // Don't disclose if account exists
      return res.status(200).json({ message: 'Reset email dispatched if account registered' });
    }

    const resetToken = jwt.sign({ id: employee.id }, JWT_SECRET, { expiresIn: '1h' });
    
    await prisma.employee.update({
      where: { id: employee.id },
      data: {
        forgotPasswordToken: resetToken,
        forgotPasswordExpires: new Date(Date.now() + 3600000)
      }
    });

    console.log(`[MAIL MOCK] Password reset link sent: http://localhost:3000/reset-password?token=${resetToken}`);

    return res.status(200).json({
      message: 'Reset email dispatched if account registered',
      // Return token for local debugging / simulation convenience
      debugToken: resetToken
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 8. RESET PASSWORD
router.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) {
    return res.status(400).json({ error: 'Token and new password required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    const employee = await prisma.employee.findUnique({ where: { id: decoded.id } });

    if (!employee || employee.forgotPasswordToken !== token) {
      return res.status(400).json({ error: 'Invalid or consumed reset token' });
    }

    if (employee.forgotPasswordExpires && employee.forgotPasswordExpires < new Date()) {
      return res.status(400).json({ error: 'Reset token has expired' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await prisma.employee.update({
      where: { id: employee.id },
      data: {
        passwordHash: newHash,
        forgotPasswordToken: null,
        forgotPasswordExpires: null
      }
    });

    return res.status(200).json({ message: 'Password has been reset successfully' });
  } catch (err) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }
});

export default router;
