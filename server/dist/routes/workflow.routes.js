"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../prisma"));
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// ==========================================
// 1. ALLOCATION WORKFLOW
// ==========================================
router.post('/allocate', auth_1.authenticateToken, async (req, res) => {
    const { assetId, employeeId, departmentId, expectedReturnDate } = req.body;
    if (!assetId || (!employeeId && !departmentId)) {
        return res.status(400).json({ error: 'Asset ID and either Employee ID or Department ID are required' });
    }
    try {
        const asset = await prisma_1.default.asset.findUnique({
            where: { id: assetId },
            include: { currentHolder: true, department: true }
        });
        if (!asset)
            return res.status(404).json({ error: 'Asset not found' });
        // Conflict detection
        if (asset.status === 'Allocated') {
            const holderName = asset.currentHolder ? asset.currentHolder.name : `Department: ${asset.department?.name}`;
            return res.status(409).json({
                conflict: true,
                message: `Conflict Detected: Asset is currently allocated to ${holderName}.`,
                holder: asset.currentHolder ? { name: asset.currentHolder.name, id: asset.currentHolder.id } : null,
                allocatedDate: asset.createdAt
            });
        }
        let updatedAsset;
        if (employeeId) {
            const employee = await prisma_1.default.employee.findUnique({ where: { id: employeeId } });
            if (!employee)
                return res.status(404).json({ error: 'Employee not found' });
            // Update custody details
            updatedAsset = await prisma_1.default.asset.update({
                where: { id: assetId },
                data: {
                    status: 'Allocated',
                    currentHolderId: employeeId,
                    departmentId: employee.departmentId || asset.departmentId,
                    expectedReturnDate: expectedReturnDate ? new Date(expectedReturnDate) : null
                }
            });
            // Add to timeline
            await prisma_1.default.assetTimeline.create({
                data: {
                    assetId,
                    action: 'Allocated',
                    user: req.user.name,
                    details: `Assigned custody to ${employee.name}. Return expected by ${expectedReturnDate || 'N/A'}.`
                }
            });
            // Add notification to employee
            await prisma_1.default.systemNotification.create({
                data: {
                    title: 'Asset Allocated',
                    message: `Asset ${asset.name} (${assetId}) has been assigned to you.`,
                    type: 'Success',
                    userId: employeeId
                }
            });
        }
        else {
            const dept = await prisma_1.default.department.findUnique({ where: { id: departmentId } });
            if (!dept)
                return res.status(404).json({ error: 'Department not found' });
            updatedAsset = await prisma_1.default.asset.update({
                where: { id: assetId },
                data: {
                    status: 'Allocated',
                    currentHolderId: null,
                    departmentId: departmentId,
                    expectedReturnDate: expectedReturnDate ? new Date(expectedReturnDate) : null
                }
            });
            await prisma_1.default.assetTimeline.create({
                data: {
                    assetId,
                    action: 'Allocated',
                    user: req.user.name,
                    details: `Assigned custody to Department: ${dept.name}. Return expected by ${expectedReturnDate || 'N/A'}.`
                }
            });
        }
        return res.status(200).json({ success: true, asset: updatedAsset });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// ==========================================
// 2. TRANSFER CUSTODY WORKFLOW
// ==========================================
router.post('/transfer/request', auth_1.authenticateToken, async (req, res) => {
    const { assetId, targetEmployeeId } = req.body;
    if (!assetId || !targetEmployeeId) {
        return res.status(400).json({ error: 'Asset ID and Target Employee ID are required' });
    }
    try {
        const asset = await prisma_1.default.asset.findUnique({ where: { id: assetId } });
        if (!asset)
            return res.status(404).json({ error: 'Asset not found' });
        const targetEmp = await prisma_1.default.employee.findUnique({ where: { id: targetEmployeeId } });
        if (!targetEmp)
            return res.status(404).json({ error: 'Target employee not found' });
        const transfer = await prisma_1.default.transferRequest.create({
            data: {
                assetId,
                requestedById: req.user.id,
                targetDepartmentId: targetEmp.departmentId || asset.departmentId,
                targetEmployeeId,
                status: 'Requested',
                stage: 'DeptHead'
            }
        });
        return res.status(201).json(transfer);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
router.post('/transfer/:id/approve', auth_1.authenticateToken, (0, auth_1.requireRole)(['Admin', 'AssetManager', 'DepartmentHead']), async (req, res) => {
    const { id } = req.params;
    try {
        const transfer = await prisma_1.default.transferRequest.findUnique({
            where: { id },
            include: { asset: true, targetEmployee: true }
        });
        if (!transfer)
            return res.status(404).json({ error: 'Transfer request not found' });
        if (transfer.stage === 'DeptHead') {
            // Elevate to Asset Manager Approval
            const updated = await prisma_1.default.transferRequest.update({
                where: { id },
                data: {
                    stage: 'AssetManager',
                    status: 'DeptHeadApproved'
                }
            });
            return res.status(200).json({ message: 'Dept Head Approved. Awaiting Asset Manager confirmation.', transfer: updated });
        }
        else if (transfer.stage === 'AssetManager') {
            // Complete transfer
            await prisma_1.default.$transaction([
                prisma_1.default.transferRequest.update({
                    where: { id },
                    data: { stage: 'Done', status: 'Completed' }
                }),
                prisma_1.default.asset.update({
                    where: { id: transfer.assetId },
                    data: {
                        currentHolderId: transfer.targetEmployeeId,
                        departmentId: transfer.targetDepartmentId,
                        status: 'Allocated'
                    }
                }),
                prisma_1.default.assetTimeline.create({
                    data: {
                        assetId: transfer.assetId,
                        action: 'Transferred',
                        user: req.user.name,
                        details: `Custody transferred to ${transfer.targetEmployee.name} in department.`
                    }
                }),
                prisma_1.default.systemNotification.create({
                    data: {
                        title: 'Custody Transfer Complete',
                        message: `Transfer of asset ${transfer.asset.name} was fully approved.`,
                        type: 'Success',
                        userId: transfer.targetEmployeeId
                    }
                })
            ]);
            return res.status(200).json({ message: 'Transfer completed successfully' });
        }
        return res.status(400).json({ error: 'Transfer already completed' });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
router.post('/transfer/:id/reject', auth_1.authenticateToken, (0, auth_1.requireRole)(['Admin', 'AssetManager', 'DepartmentHead']), async (req, res) => {
    const { id } = req.params;
    try {
        await prisma_1.default.transferRequest.update({
            where: { id },
            data: { status: 'Rejected', stage: 'Done' }
        });
        return res.status(200).json({ message: 'Transfer request denied' });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// ==========================================
// 3. RESOURCE SCHEDULER / BOOKINGS
// ==========================================
router.get('/bookings', auth_1.authenticateToken, async (req, res) => {
    try {
        const bookings = await prisma_1.default.resourceBooking.findMany({
            include: { bookedBy: { select: { name: true } } }
        });
        return res.status(200).json(bookings);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
router.post('/bookings', auth_1.authenticateToken, async (req, res) => {
    const { resourceId, resourceName, start, end } = req.body;
    if (!resourceId || !resourceName || !start || !end) {
        return res.status(400).json({ error: 'Missing scheduling properties' });
    }
    const newStart = new Date(start);
    const newEnd = new Date(end);
    try {
        // Conflict/Overlap query: start1 < end2 AND end1 > start2
        const overlap = await prisma_1.default.resourceBooking.findFirst({
            where: {
                resourceId,
                status: { not: 'Cancelled' },
                start: { lt: newEnd },
                end: { gt: newStart }
            },
            include: { bookedBy: true }
        });
        if (overlap) {
            return res.status(409).json({
                conflict: true,
                error: `Schedule Conflict: Booked by ${overlap.bookedBy.name} from ${overlap.start.toLocaleTimeString()} to ${overlap.end.toLocaleTimeString()}.`
            });
        }
        const booking = await prisma_1.default.resourceBooking.create({
            data: {
                resourceId,
                resourceName,
                bookedById: req.user.id,
                start: newStart,
                end: newEnd,
                status: 'Upcoming'
            }
        });
        return res.status(201).json(booking);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
router.post('/bookings/:id/cancel', auth_1.authenticateToken, async (req, res) => {
    const { id } = req.params;
    try {
        const updated = await prisma_1.default.resourceBooking.update({
            where: { id },
            data: { status: 'Cancelled' }
        });
        return res.status(200).json(updated);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// ==========================================
// 4. MAINTENANCE KANBAN PIPELINE
// ==========================================
router.get('/maintenance', auth_1.authenticateToken, async (req, res) => {
    try {
        const tickets = await prisma_1.default.maintenanceTicket.findMany({
            include: { asset: true }
        });
        return res.status(200).json(tickets);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
router.post('/maintenance', auth_1.authenticateToken, async (req, res) => {
    const { assetId, issue, priority } = req.body;
    if (!assetId || !issue)
        return res.status(400).json({ error: 'Asset ID and issue description required' });
    try {
        const ticket = await prisma_1.default.maintenanceTicket.create({
            data: {
                assetId,
                issue,
                priority: priority || 'Medium',
                status: 'Pending'
            }
        });
        return res.status(201).json(ticket);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
router.put('/maintenance/:id/status', auth_1.authenticateToken, (0, auth_1.requireRole)(['Admin', 'AssetManager', 'DepartmentHead']), async (req, res) => {
    const { id } = req.params;
    const { status, technician } = req.body;
    try {
        const ticket = await prisma_1.default.maintenanceTicket.findUnique({ where: { id } });
        if (!ticket)
            return res.status(404).json({ error: 'Ticket not found' });
        const updated = await prisma_1.default.maintenanceTicket.update({
            where: { id },
            data: {
                status,
                technician: technician || ticket.technician
            }
        });
        if (status === 'Approved') {
            await prisma_1.default.asset.update({
                where: { id: ticket.assetId },
                data: { status: 'UnderMaintenance' }
            });
            await prisma_1.default.assetTimeline.create({
                data: {
                    assetId: ticket.assetId,
                    action: 'UnderMaintenance',
                    user: req.user.name,
                    details: `Maintenance request approved. Switched state to Under Maintenance.`
                }
            });
        }
        if (status === 'Resolved' && ticket) {
            // Re-enable asset and restore health score
            const asset = await prisma_1.default.asset.findUnique({ where: { id: ticket.assetId } });
            const currentHealth = asset ? asset.healthScore : 80;
            await prisma_1.default.asset.update({
                where: { id: ticket.assetId },
                data: {
                    status: 'Available',
                    healthScore: Math.min(100, currentHealth + 20)
                }
            });
            await prisma_1.default.assetTimeline.create({
                data: {
                    assetId: ticket.assetId,
                    action: 'Available',
                    user: req.user.name,
                    details: `Maintenance ticket resolved by ${technician || req.user.name}. Asset back online.`
                }
            });
        }
        return res.status(200).json(updated);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// ==========================================
// 5. PERIODIC INVENTORY AUDIT SWEEPS
// ==========================================
router.get('/audits', auth_1.authenticateToken, async (req, res) => {
    try {
        const audits = await prisma_1.default.auditCycle.findMany({
            include: {
                department: true,
                checklist: {
                    include: { asset: true }
                }
            }
        });
        return res.status(200).json(audits);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
router.post('/audits', auth_1.authenticateToken, (0, auth_1.requireRole)(['Admin', 'AssetManager']), async (req, res) => {
    const { departmentName, location, auditors, startDate, endDate } = req.body;
    if (!departmentName || !location)
        return res.status(400).json({ error: 'Department and location required' });
    try {
        const dept = await prisma_1.default.department.findUnique({ where: { name: departmentName } });
        if (!dept)
            return res.status(404).json({ error: 'Department not found' });
        const assets = await prisma_1.default.asset.findMany({ where: { departmentId: dept.id } });
        if (assets.length === 0)
            return res.status(400).json({ error: 'No assets indexed in department to audit.' });
        const audit = await prisma_1.default.auditCycle.create({
            data: {
                departmentId: dept.id,
                location,
                startDate: startDate ? new Date(startDate) : null,
                endDate: endDate ? new Date(endDate) : null,
                auditors: JSON.stringify(auditors || [req.user.name]),
                status: 'Open'
            }
        });
        // Populate checklist item placeholders
        const checklistData = assets.map((a) => ({
            auditCycleId: audit.id,
            assetId: a.id,
            status: 'Unchecked'
        }));
        await prisma_1.default.auditChecklistItem.createMany({ data: checklistData });
        return res.status(201).json(audit);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
router.put('/audits/:id/check', auth_1.authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { assetId, status } = req.body; // status: Verified, Missing, Damaged
    try {
        const item = await prisma_1.default.auditChecklistItem.findFirst({
            where: { auditCycleId: id, assetId }
        });
        if (!item)
            return res.status(404).json({ error: 'Asset not registered in this audit sweep' });
        const updated = await prisma_1.default.auditChecklistItem.update({
            where: { id: item.id },
            data: { status }
        });
        return res.status(200).json(updated);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
router.post('/audits/:id/close', auth_1.authenticateToken, (0, auth_1.requireRole)(['Admin', 'AssetManager']), async (req, res) => {
    const { id } = req.params;
    try {
        const items = await prisma_1.default.auditChecklistItem.findMany({
            where: { auditCycleId: id },
            include: { asset: true }
        });
        const discrepancies = [];
        // Process status updates
        for (const item of items) {
            if (item.status === 'Missing') {
                discrepancies.push(`Asset ${item.assetId} is missing.`);
                await prisma_1.default.asset.update({
                    where: { id: item.assetId },
                    data: { status: 'Lost' }
                });
            }
            else if (item.status === 'Damaged') {
                discrepancies.push(`Asset ${item.assetId} marked damaged.`);
                await prisma_1.default.asset.update({
                    where: { id: item.assetId },
                    data: {
                        condition: 'NeedsMaintenance',
                        healthScore: Math.max(10, item.asset.healthScore - 30)
                    }
                });
            }
        }
        const closedAudit = await prisma_1.default.auditCycle.update({
            where: { id },
            data: {
                status: 'Closed',
                discrepancies: JSON.stringify(discrepancies)
            }
        });
        return res.status(200).json(closedAudit);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// ==========================================
// 6. RESOURCE RESCHEDULER
// ==========================================
router.put('/bookings/:id/reschedule', auth_1.authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { start, end } = req.body;
    if (!start || !end)
        return res.status(400).json({ error: 'Missing start and end date/times' });
    const newStart = new Date(start);
    const newEnd = new Date(end);
    try {
        const booking = await prisma_1.default.resourceBooking.findUnique({ where: { id } });
        if (!booking)
            return res.status(404).json({ error: 'Booking not found' });
        // Conflict/Overlap query excluding this specific booking
        const overlap = await prisma_1.default.resourceBooking.findFirst({
            where: {
                id: { not: id },
                resourceId: booking.resourceId,
                status: { not: 'Cancelled' },
                start: { lt: newEnd },
                end: { gt: newStart }
            },
            include: { bookedBy: true }
        });
        if (overlap) {
            return res.status(409).json({
                conflict: true,
                error: `Schedule Conflict: Booked by ${overlap.bookedBy.name} from ${overlap.start.toLocaleTimeString()} to ${overlap.end.toLocaleTimeString()}.`
            });
        }
        const updated = await prisma_1.default.resourceBooking.update({
            where: { id },
            data: {
                start: newStart,
                end: newEnd,
                status: 'Upcoming'
            }
        });
        return res.status(200).json(updated);
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
exports.default = router;
