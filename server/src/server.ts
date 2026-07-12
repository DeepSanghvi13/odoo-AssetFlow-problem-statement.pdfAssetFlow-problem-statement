import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import prisma from './prisma';

// Import Route modules
import authRouter from './routes/auth.routes';
import assetRouter from './routes/asset.routes';
import workflowRouter from './routes/workflow.routes';
import aiRouter from './routes/ai.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Bind Routes
app.use('/api/auth', authRouter);
app.use('/api/assets', assetRouter);
app.use('/api/workflow', workflowRouter);
app.use('/api/ai', aiRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'HEALTHY', timestamp: new Date() });
});

// Automatic Database Seed Function
async function autoSeedDatabase() {
  console.log('[SEED] Checking database state for initial records...');
  try {
    const employeeCount = await prisma.employee.count();
    if (employeeCount === 0) {
      console.log('[SEED] No employees found. Creating default organizational roles...');

      // 1. Create Default Employees
      const adminHash = await bcrypt.hash('admin123', 10);
      const managerHash = await bcrypt.hash('manager123', 10);
      const headHash = await bcrypt.hash('head123', 10);
      const employeeHash = await bcrypt.hash('employee123', 10);

      // We'll create the employees first, then link them to departments.
      const johnAdmin = await prisma.employee.create({
        data: {
          name: 'John Admin',
          email: 'admin@assetflow.ai',
          passwordHash: adminHash,
          role: 'Admin',
          status: 'Active',
          badges: JSON.stringify(['Zero Lost Assets', 'Top Asset Manager'])
        }
      });

      const sarahConnor = await prisma.employee.create({
        data: {
          name: 'Sarah Connor',
          email: 'sarah.c@assetflow.ai',
          passwordHash: managerHash,
          role: 'AssetManager',
          status: 'Active',
          badges: JSON.stringify(['Top Asset Manager'])
        }
      });

      const loganVance = await prisma.employee.create({
        data: {
          name: 'Logan Vance',
          email: 'logan.v@assetflow.ai',
          passwordHash: headHash,
          role: 'DepartmentHead',
          status: 'Active',
          badges: JSON.stringify(['Fastest Auditor'])
        }
      });

      const alexRivera = await prisma.employee.create({
        data: {
          name: 'Alex Rivera',
          email: 'alex.r@assetflow.ai',
          passwordHash: employeeHash,
          role: 'Employee',
          status: 'Active',
          badges: JSON.stringify(['Most Active Employee'])
        }
      });

      console.log('[SEED] Default employees created.');

      // 2. Create Default Departments
      console.log('[SEED] Registering departments tree...');
      const executive = await prisma.department.create({
        data: {
          name: 'Executive',
          headId: johnAdmin.id,
          status: 'Active'
        }
      });

      const operations = await prisma.department.create({
        data: {
          name: 'Operations',
          headId: sarahConnor.id,
          parentId: executive.id,
          status: 'Active'
        }
      });

      const engineering = await prisma.department.create({
        data: {
          name: 'Engineering',
          headId: loganVance.id,
          parentId: executive.id,
          status: 'Active'
        }
      });

      // Update employee departments links
      await prisma.employee.update({ where: { id: johnAdmin.id }, data: { departmentId: executive.id } });
      await prisma.employee.update({ where: { id: sarahConnor.id }, data: { departmentId: operations.id } });
      await prisma.employee.update({ where: { id: loganVance.id }, data: { departmentId: engineering.id } });
      await prisma.employee.update({ where: { id: alexRivera.id }, data: { departmentId: engineering.id } });

      console.log('[SEED] Departments links synchronized.');

      // 3. Create Default Categories
      console.log('[SEED] Generating asset spec templates...');
      const electronics = await prisma.assetCategory.create({
        data: {
          name: 'Electronics',
          customFields: JSON.stringify([
            { name: 'Warranty Period (Months)', type: 'number' },
            { name: 'OS Version', type: 'text' }
          ])
        }
      });

      const vehicles = await prisma.assetCategory.create({
        data: {
          name: 'Vehicles',
          customFields: JSON.stringify([
            { name: 'Insurance Expiry', type: 'date' },
            { name: 'Fuel Type', type: 'text' }
          ])
        }
      });

      const networkDevices = await prisma.assetCategory.create({
        data: {
          name: 'Network Devices',
          customFields: JSON.stringify([
            { name: 'IP Address', type: 'text' },
            { name: 'MAC Address', type: 'text' }
          ])
        }
      });

      // 4. Create Initial Assets
      console.log('[SEED] Deploying initial hardware fleet into registry...');
      await prisma.asset.create({
        data: {
          id: 'AF-100',
          name: 'Quantum Blade Laptop Pro',
          tag: 'AF-EL-100',
          categoryId: electronics.id,
          serialNumber: 'SN-QB-998822',
          purchaseDate: new Date('2025-01-15'),
          purchaseCost: 2499,
          condition: 'Excellent',
          location: 'HQ - Floor 3',
          departmentId: engineering.id,
          status: 'Allocated',
          currentHolderId: alexRivera.id,
          isShared: false,
          gpsLat: 37.7749,
          gpsLng: -122.4194,
          photoUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop',
          specifications: JSON.stringify({ 'OS Version': 'Windows 11 Enterprise', 'Processor': 'Intel Core Ultra 9', 'RAM': '64GB' }),
          healthScore: 94
        }
      });

      await prisma.asset.create({
        data: {
          id: 'PX-200',
          name: 'Nebula 3D Holographic Printer',
          tag: 'AF-EL-200',
          categoryId: electronics.id,
          serialNumber: 'SN-N3D-33441',
          purchaseDate: new Date('2024-06-10'),
          purchaseCost: 6500,
          condition: 'Good',
          location: 'R&D Lab 1',
          departmentId: engineering.id,
          status: 'Available',
          isShared: true,
          specifications: JSON.stringify({ 'OS Version': 'NebulaOS v4.1', 'Resolution': '0.1mm Hologram' }),
          healthScore: 82
        }
      });

      await prisma.asset.create({
        data: {
          id: 'VH-400',
          name: 'Tesla Cybertruck Enterprise Edition',
          tag: 'AF-VE-400',
          categoryId: vehicles.id,
          serialNumber: 'SN-TESLA-CYBER9',
          purchaseDate: new Date('2025-03-01'),
          purchaseCost: 89000,
          condition: 'Excellent',
          location: 'Basement Parking C',
          departmentId: operations.id,
          status: 'Reserved',
          isShared: true,
          specifications: JSON.stringify({ 'Fuel Type': 'Electric', 'Insurance Expiry': '2027-03-01' }),
          healthScore: 98
        }
      });

      // Add timeline register items
      await prisma.assetTimeline.createMany({
        data: [
          { assetId: 'AF-100', action: 'Purchased', user: 'Sarah Connor', details: 'Acquired brand new from vendor' },
          { assetId: 'AF-100', action: 'Registered', user: 'Sarah Connor', details: 'Added to inventory system' },
          { assetId: 'AF-100', action: 'Allocated', user: 'Sarah Connor', details: 'Assigned to Alex Rivera for development tasks' },
          { assetId: 'PX-200', action: 'Registered', user: 'John Admin', details: 'Online registry' },
          { assetId: 'VH-400', action: 'Registered', user: 'John Admin', details: 'Operations transport asset online' }
        ]
      });

      // 5. Create default activity logs
      await prisma.activityLog.create({
        data: {
          userId: johnAdmin.id,
          action: 'Initialized Database',
          time: new Date().toLocaleTimeString(),
          ip: '127.0.0.1',
          details: 'Database systems verified. Mock ORM setup completed.'
        }
      });

      console.log('[SEED] Database auto-seed completed successfully.');
    } else {
      console.log('[SEED] Records found in DB. Skipping database seed.');
    }
  } catch (seedError) {
    console.error('[SEED] Database seeding encountered an error:', seedError);
  }
}

app.listen(PORT, async () => {
  console.log(`[SERVER] Express running on http://localhost:${PORT}`);
  await autoSeedDatabase();
});
