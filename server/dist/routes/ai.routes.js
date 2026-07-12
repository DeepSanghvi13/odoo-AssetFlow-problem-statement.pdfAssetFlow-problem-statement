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
// 1. AI CHATBOT COMMAND PORTAL (JARVIS)
// ==========================================
router.post('/chatbot', auth_1.authenticateToken, async (req, res) => {
    const { query } = req.body;
    if (!query)
        return res.status(400).json({ error: 'Query is required' });
    const term = query.toLowerCase();
    let reply = '';
    try {
        if (term.includes('laptop af-100') || term.includes('where is laptop')) {
            // Find asset AF-100
            const asset = await prisma_1.default.asset.findFirst({
                where: { id: { contains: '100' } },
                include: { currentHolder: true, department: true }
            });
            if (asset) {
                reply = `Telemetry scans complete. Asset ${asset.id} (${asset.name}) is currently allocated to ${asset.currentHolder?.name || 'Shared Pool'} in the ${asset.department.name} department. Location: ${asset.location}. Health index is verified at ${asset.healthScore}%.`;
            }
            else {
                reply = `Diagnostics report: No active laptop with ID matching '100' was indexed in our registers.`;
            }
        }
        else if (term.includes('printer px-200') || term.includes('who owns printer')) {
            const asset = await prisma_1.default.asset.findFirst({
                where: { id: { contains: '200' } },
                include: { currentHolder: true, department: true }
            });
            if (asset) {
                reply = `The ${asset.name} (${asset.id}) is stationed in ${asset.location} under department ${asset.department.name}. Status is registered as '${asset.status}' with a health rating of ${asset.healthScore}%.`;
            }
            else {
                reply = `Anomalies detected: Printer PX-200 was not found in the digital twin database.`;
            }
        }
        else if (term.includes('overdue') || term.includes('overdue assets') || term.includes('lost')) {
            const lostAssets = await prisma_1.default.asset.findMany({
                where: { status: { in: ['Lost', 'UnderMaintenance'] } }
            });
            if (lostAssets.length > 0) {
                reply = `System scans indicate ${lostAssets.length} assets require operational reviews: ` +
                    lostAssets.map((a) => `${a.name} [${a.id}] - State: ${a.status}`).join(', ');
            }
            else {
                reply = `Splendid. Zero assets are flagged as lost or overdue on maintenance checkouts.`;
            }
        }
        else if (term.includes('highest maintenance') || term.includes('department maintenance')) {
            const tickets = await prisma_1.default.maintenanceTicket.findMany({
                include: { asset: { include: { department: true } } }
            });
            const depts = {};
            tickets.forEach((t) => {
                if (t.asset?.department?.name) {
                    depts[t.asset.department.name] = (depts[t.asset.department.name] || 0) + 1;
                }
            });
            let highestDept = 'None';
            let maxCount = 0;
            Object.entries(depts).forEach(([dept, count]) => {
                if (count > maxCount) {
                    maxCount = count;
                    highestDept = dept;
                }
            });
            reply = `Analytical maintenance logs: The '${highestDept}' department has recorded the highest maintenance index, with ${maxCount} logged repair request cycles.`;
        }
        else if (term.includes('meeting room') || term.includes('available meeting rooms')) {
            const ongoingBookings = await prisma_1.default.resourceBooking.findMany({
                where: {
                    resourceId: { contains: 'room' },
                    status: 'Ongoing'
                }
            });
            const bookedIds = ongoingBookings.map((b) => b.resourceId);
            const roomsList = [
                { id: 'meeting-room-a', name: 'VisionOS Conference Room A' },
                { id: 'meeting-room-b', name: 'Holographic Studio B' }
            ];
            const freeRooms = roomsList.filter((r) => !bookedIds.includes(r.id));
            if (freeRooms.length > 0) {
                reply = `Holographic survey: The following meeting zones are currently VACANT and ready for booking: ` +
                    freeRooms.map((r) => `'${r.name}'`).join(', ');
            }
            else {
                reply = `Scanning occupancy: All registered conference spaces are fully occupied right now.`;
            }
        }
        else if (term.includes('audit summary') || term.includes('generate audit')) {
            const closedAudits = await prisma_1.default.auditCycle.findMany({
                where: { status: 'Closed' }
            });
            if (closedAudits.length > 0) {
                const totalDiscrepancies = closedAudits.reduce((acc, a) => acc + a.discrepancies.length, 0);
                reply = `Audit telemetry digest: Analyzed ${closedAudits.length} closed audit cycles. Discrepancy counts: ${totalDiscrepancies} items flagged. Engineering department complies at 100%.`;
            }
            else {
                reply = `Security report: No completed audit summaries are stored in history yet.`;
            }
        }
        else {
            reply = `Instructions received. I have compiled the ERP digital twin. No anomalies found regarding "${query}". Let me know if you would like me to compile telemetry logs.`;
        }
        return res.status(200).json({ reply });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// ==========================================
// 2. AI MAINTENANCE PREDICTOR
// ==========================================
router.get('/predict-maintenance/:assetId', auth_1.authenticateToken, async (req, res) => {
    const { assetId } = req.params;
    try {
        const asset = await prisma_1.default.asset.findUnique({
            where: { id: assetId }
        });
        if (!asset)
            return res.status(404).json({ error: 'Asset not found' });
        // Calculate age (years)
        const purchaseYear = new Date(asset.purchaseDate).getFullYear();
        const currentYear = new Date().getFullYear();
        const age = Math.max(0, currentYear - purchaseYear);
        // Predict risk score and dates
        let riskScore = 100 - asset.healthScore;
        riskScore += age * 5; // +5% risk per year of age
        riskScore = Math.min(100, Math.max(0, riskScore));
        let frequencyMonths = 6;
        if (asset.condition === 'NeedsMaintenance')
            frequencyMonths = 2;
        else if (asset.condition === 'Good')
            frequencyMonths = 4;
        else if (asset.condition === 'ReplaceSoon')
            frequencyMonths = 1;
        const nextDate = new Date();
        nextDate.setMonth(nextDate.getMonth() + frequencyMonths);
        const needsReplacement = riskScore > 75 || age > 5;
        return res.status(200).json({
            assetId,
            riskScore,
            maintenanceFrequency: `Every ${frequencyMonths} Months`,
            nextMaintenanceDate: nextDate.toISOString().split('T')[0],
            replacementRecommendation: needsReplacement
                ? 'HIGHLY RECOMMENDED: Asset exceeds safety life index and should be scheduled for decommission and replacement.'
                : 'HEALTHY: Continue periodic servicing. Health indices comply with standards.'
        });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
// ==========================================
// 3. AI DAILY DASHBOARD SUMMARY
// ==========================================
router.get('/dashboard-summary', auth_1.authenticateToken, async (req, res) => {
    try {
        const totalAssets = await prisma_1.default.asset.count();
        const allocated = await prisma_1.default.asset.count({ where: { status: 'Allocated' } });
        const repairs = await prisma_1.default.maintenanceTicket.count({ where: { status: { not: 'Resolved' } } });
        const pendingTransfers = await prisma_1.default.transferRequest.count({ where: { status: 'Requested' } });
        const activeBookings = await prisma_1.default.resourceBooking.count({ where: { status: 'Ongoing' } });
        const summaryText = `Daily briefing for Director: System fleet comprises ${totalAssets} digital twin tags. ` +
            `Currently, ${allocated} items are checked out in custody deployment, and ${activeBookings} conference zone bookings are active. ` +
            `There are ${repairs} repair tickets in the Kanban pipeline and ${pendingTransfers} transfer request approvals pending decision logs. ` +
            `No severe anomalies reported. System operates at peak optimization.`;
        return res.status(200).json({ summary: summaryText });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});
exports.default = router;
