import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticateToken, AuthenticatedRequest, requireRole } from '../middlewares/auth';

const router = Router();

// 1. REGISTER ASSET (Admin or AssetManager)
router.post('/', authenticateToken, requireRole(['Admin', 'AssetManager']), async (req: AuthenticatedRequest, res) => {
  const {
    name,
    categoryName,
    serialNumber,
    purchaseDate,
    purchaseCost,
    condition,
    location,
    departmentName,
    isShared,
    gpsLat,
    gpsLng,
    photoUrl,
    invoiceUrl,
    warrantyPdfUrl,
    specifications
  } = req.body;

  if (!name || !categoryName || !serialNumber || !purchaseDate || !purchaseCost || !location || !departmentName) {
    return res.status(400).json({ error: 'Missing mandatory registration fields' });
  }

  try {
    // Lookup Category
    const category = await prisma.assetCategory.findUnique({ where: { name: categoryName } });
    if (!category) return res.status(404).json({ error: `Category '${categoryName}' not found.` });

    // Lookup Department
    const dept = await prisma.department.findUnique({ where: { name: departmentName } });
    if (!dept) return res.status(404).json({ error: `Department '${departmentName}' not found.` });

    // Generate unique Asset ID (AF-XXX)
    const count = await prisma.asset.count();
    const assetNum = 100 + count + Math.floor(Math.random() * 100);
    const assetId = `AF-${assetNum}`;
    const tag = `AF-${categoryName.slice(0, 2).toUpperCase()}-${assetNum}`;

    const newAsset = await prisma.asset.create({
      data: {
        id: assetId,
        name,
        tag,
        categoryId: category.id,
        serialNumber,
        purchaseDate: new Date(purchaseDate),
        purchaseCost: parseFloat(purchaseCost),
        condition: condition || 'Excellent',
        location,
        departmentId: dept.id,
        status: 'Available',
        isShared: isShared || false,
        gpsLat: gpsLat ? parseFloat(gpsLat) : null,
        gpsLng: gpsLng ? parseFloat(gpsLng) : null,
        photoUrl: photoUrl || 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop',
        invoiceUrl,
        warrantyPdfUrl,
        specifications: typeof specifications === 'object' ? JSON.stringify(specifications) : specifications || '{}',
        healthScore: 100
      }
    });

    // Create asset timeline register item
    await prisma.assetTimeline.create({
      data: {
        assetId: newAsset.id,
        action: 'Registered',
        user: req.user!.name,
        details: 'Asset created and registered in cloud twin database.'
      }
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        userId: req.user!.id,
        action: 'Asset Registered',
        time: new Date().toLocaleTimeString(),
        ip: req.ip || '127.0.0.1',
        details: `Registered asset ${name} [${assetId}]`
      }
    });

    return res.status(201).json(newAsset);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 2. GET ALL ASSETS (All roles)
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { category, department, status } = req.query;

  try {
    const filters: any = {};
    if (category) {
      filters.category = { name: category as string };
    }
    if (department) {
      filters.department = { name: department as string };
    }
    if (status) {
      filters.status = status as any;
    }

    const assets = await prisma.asset.findMany({
      where: filters,
      include: {
        category: true,
        department: true,
        currentHolder: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    return res.status(200).json(assets);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 3. GET ASSET PASSPORT BY ID (All roles)
router.get('/:id', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  try {
    const asset = await prisma.asset.findUnique({
      where: { id },
      include: {
        category: true,
        department: {
          include: { head: true }
        },
        currentHolder: true,
        timeline: {
          orderBy: { date: 'desc' }
        },
        transfers: {
          orderBy: { date: 'desc' }
        },
        maintenanceTickets: {
          orderBy: { dateRaised: 'desc' }
        }
      }
    });

    if (!asset) {
      return res.status(404).json({ error: 'Asset passport not found' });
    }

    return res.status(200).json(asset);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 4. UPDATE ASSET STATUS
router.put('/:id/status', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { status, details } = req.body;

  if (!status) return res.status(400).json({ error: 'Status is required' });

  try {
    const updated = await prisma.asset.update({
      where: { id },
      data: { status }
    });

    await prisma.assetTimeline.create({
      data: {
        assetId: id,
        action: status,
        user: req.user!.name,
        details: details || `Status manually adjusted to ${status}.`
      }
    });

    return res.status(200).json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 5. DELETE ASSET (Admin only)
router.delete('/:id', authenticateToken, requireRole(['Admin']), async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  try {
    await prisma.asset.delete({ where: { id } });
    
    await prisma.activityLog.create({
      data: {
        userId: req.user!.id,
        action: 'Asset Deleted',
        time: new Date().toLocaleTimeString(),
        ip: req.ip || '127.0.0.1',
        details: `Deleted asset id: ${id}`
      }
    });

    return res.status(200).json({ message: 'Asset removed from twin database' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 6. RETURN ASSET (All authenticated roles)
router.post('/:id/return', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { condition, checkInNotes } = req.body;

  try {
    const asset = await prisma.asset.findUnique({ where: { id } });
    if (!asset) return res.status(404).json({ error: 'Asset not found' });

    const updated = await prisma.asset.update({
      where: { id },
      data: {
        status: 'Available',
        currentHolderId: null,
        expectedReturnDate: null,
        condition: condition || asset.condition
      }
    });

    await prisma.assetTimeline.create({
      data: {
        assetId: id,
        action: 'Returned',
        user: req.user!.name,
        details: `Returned to pool. Condition: ${condition || asset.condition}. Notes: ${checkInNotes || 'None'}`
      }
    });

    await prisma.activityLog.create({
      data: {
        userId: req.user!.id,
        action: 'Asset Returned',
        time: new Date().toLocaleTimeString(),
        ip: req.ip || '127.0.0.1',
        details: `Returned asset ${asset.name} [${id}]. Notes: ${checkInNotes || 'None'}`
      }
    });

    return res.status(200).json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
