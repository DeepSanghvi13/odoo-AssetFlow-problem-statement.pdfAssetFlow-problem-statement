"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../prisma"));
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// 1. REGISTER ASSET (Admin or AssetManager)
router.post('/', auth_1.authenticateToken, (0, auth_1.requireRole)(['Admin', 'AssetManager']), async (req, res) => {
    const { name, categoryName, serialNumber, purchaseDate, purchaseCost, condition, location, departmentName, isShared, gpsLat, gpsLng, photoUrl, invoiceUrl, warrantyPdfUrl, specifications } = req.body;
    if (!name || !categoryName || !serialNumber || !purchaseDate || !purchaseCost || !location || !departmentName) {
        return res.status(400).json({ error: 'Missing mandatory registration fields' });
    }
    try {
        // Lookup Category
        const category = await prisma_1.default.assetCategory.findUnique({ where: { name: categoryName } });
        if (!category)
            return res.status(404).json({ error: `Category '${categoryName}' not found.` });
        // Lookup Department
        const dept = await prisma_1.default.department.findUnique({ where: { name: departmentName } });
        if (!dept)
            return res.status(404).json({ error: `Department '${departmentName}' not found.` });
        // Generate unique Asset ID (AF-XXX)
        const count = await prisma_1.default.asset.count();
        const assetNum = 100 + count + Math.floor(Math.random() * 100);
        const assetId = `AF-${assetNum}`;
        const tag = `AF-${categoryName.slice(0, 2).toUpperCase()}-${assetNum}`;
        const newAsset = await prisma_1.default.asset.create({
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
        await prisma_1.default.assetTimeline.create({
            data: {
                assetId: newAsset.id,
                action: 'Registered',
                user: req.user.name,
                details: 'Asset created and registered in cloud twin database.'
            }
        });
        // Log Activity
        await prisma_1.default.activityLog.create({
            data: {
                userId: req.user.id,
                action: 'Asset Registered',
                time: new Date().toLocaleTimeString(),
                ip: req.ip || '127.0.0.1',
                details: `Registered asset ${name} [${assetId}]`
            }
        });
        return res.status(201).json(newAsset);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// 2. GET ALL ASSETS (All roles)
router.get('/', auth_1.authenticateToken, async (req, res) => {
    const { category, department, status } = req.query;
    try {
        const filters = {};
        if (category) {
            filters.category = { name: category };
        }
        if (department) {
            filters.department = { name: department };
        }
        if (status) {
            filters.status = status;
        }
        const assets = await prisma_1.default.asset.findMany({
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
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// 3. GET ASSET PASSPORT BY ID (All roles)
router.get('/:id', auth_1.authenticateToken, async (req, res) => {
    const { id } = req.params;
    try {
        const asset = await prisma_1.default.asset.findUnique({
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
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// 4. UPDATE ASSET STATUS
router.put('/:id/status', auth_1.authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { status, details } = req.body;
    if (!status)
        return res.status(400).json({ error: 'Status is required' });
    try {
        const updated = await prisma_1.default.asset.update({
            where: { id },
            data: { status }
        });
        await prisma_1.default.assetTimeline.create({
            data: {
                assetId: id,
                action: status,
                user: req.user.name,
                details: details || `Status manually adjusted to ${status}.`
            }
        });
        return res.status(200).json(updated);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// 5. DELETE ASSET (Admin only)
router.delete('/:id', auth_1.authenticateToken, (0, auth_1.requireRole)(['Admin']), async (req, res) => {
    const { id } = req.params;
    try {
        await prisma_1.default.asset.delete({ where: { id } });
        await prisma_1.default.activityLog.create({
            data: {
                userId: req.user.id,
                action: 'Asset Deleted',
                time: new Date().toLocaleTimeString(),
                ip: req.ip || '127.0.0.1',
                details: `Deleted asset id: ${id}`
            }
        });
        return res.status(200).json({ message: 'Asset removed from twin database' });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// 6. RETURN ASSET (All authenticated roles)
router.post('/:id/return', auth_1.authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { condition, checkInNotes } = req.body;
    try {
        const asset = await prisma_1.default.asset.findUnique({ where: { id } });
        if (!asset)
            return res.status(404).json({ error: 'Asset not found' });
        const updated = await prisma_1.default.asset.update({
            where: { id },
            data: {
                status: 'Available',
                currentHolderId: null,
                expectedReturnDate: null,
                condition: condition || asset.condition
            }
        });
        await prisma_1.default.assetTimeline.create({
            data: {
                assetId: id,
                action: 'Returned',
                user: req.user.name,
                details: `Returned to pool. Condition: ${condition || asset.condition}. Notes: ${checkInNotes || 'None'}`
            }
        });
        await prisma_1.default.activityLog.create({
            data: {
                userId: req.user.id,
                action: 'Asset Returned',
                time: new Date().toLocaleTimeString(),
                ip: req.ip || '127.0.0.1',
                details: `Returned asset ${asset.name} [${id}]. Notes: ${checkInNotes || 'None'}`
            }
        });
        return res.status(200).json(updated);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
exports.default = router;
