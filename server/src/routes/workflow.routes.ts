import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticateToken, AuthenticatedRequest, requireRole } from '../middlewares/auth';

const router = Router();

// ==========================================
// 1. ALLOCATION WORKFLOW
// ==========================================
router.post('/allocate', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { assetId, employeeId, departmentId, expectedReturnDate } = req.body;
  if (!assetId || (!employeeId && !departmentId)) {
    return res.status(400).json({ error: 'Asset ID and either Employee ID or Department ID are required' });
  }

  try {
    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
      include: { currentHolder: true, department: true }
    });

    if (!asset) return res.status(404).json({ error: 'Asset not found' });
    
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
      const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
      if (!employee) return res.status(404).json({ error: 'Employee not found' });

      // Update custody details
      updatedAsset = await prisma.asset.update({
        where: { id: assetId },
        data: {
          status: 'Allocated',
          currentHolderId: employeeId,
          departmentId: employee.departmentId || asset.departmentId,
          expectedReturnDate: expectedReturnDate ? new Date(expectedReturnDate) : null
        }
      });

      // Add to timeline
      await prisma.assetTimeline.create({
        data: {
          assetId,
          action: 'Allocated',
          user: req.user!.name,
          details: `Assigned custody to ${employee.name}. Return expected by ${expectedReturnDate || 'N/A'}.`
        }
      });

      // Add notification to employee
      await prisma.systemNotification.create({
        data: {
          title: 'Asset Allocated',
          message: `Asset ${asset.name} (${assetId}) has been assigned to you.`,
          type: 'Success',
          userId: employeeId
        }
      });
    } else {
      const dept = await prisma.department.findUnique({ where: { id: departmentId } });
      if (!dept) return res.status(404).json({ error: 'Department not found' });

      updatedAsset = await prisma.asset.update({
        where: { id: assetId },
        data: {
          status: 'Allocated',
          currentHolderId: null,
          departmentId: departmentId,
          expectedReturnDate: expectedReturnDate ? new Date(expectedReturnDate) : null
        }
      });

      await prisma.assetTimeline.create({
        data: {
          assetId,
          action: 'Allocated',
          user: req.user!.name,
          details: `Assigned custody to Department: ${dept.name}. Return expected by ${expectedReturnDate || 'N/A'}.`
        }
      });
    }

    return res.status(200).json({ success: true, asset: updatedAsset });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 2. TRANSFER CUSTODY WORKFLOW
// ==========================================
router.post('/transfer/request', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { assetId, targetEmployeeId } = req.body;
  if (!assetId || !targetEmployeeId) {
    return res.status(400).json({ error: 'Asset ID and Target Employee ID are required' });
  }

  try {
    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset) return res.status(404).json({ error: 'Asset not found' });

    const targetEmp = await prisma.employee.findUnique({ where: { id: targetEmployeeId } });
    if (!targetEmp) return res.status(404).json({ error: 'Target employee not found' });

    const transfer = await prisma.transferRequest.create({
      data: {
        assetId,
        requestedById: req.user!.id,
        targetDepartmentId: targetEmp.departmentId || asset.departmentId,
        targetEmployeeId,
        status: 'Requested',
        stage: 'DeptHead'
      }
    });

    return res.status(201).json(transfer);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/transfer/:id/approve', authenticateToken, requireRole(['Admin', 'AssetManager', 'DepartmentHead']), async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  try {
    const transfer = await prisma.transferRequest.findUnique({
      where: { id },
      include: { asset: true, targetEmployee: true }
    });

    if (!transfer) return res.status(404).json({ error: 'Transfer request not found' });

    if (transfer.stage === 'DeptHead') {
      // Elevate to Asset Manager Approval
      const updated = await prisma.transferRequest.update({
        where: { id },
        data: {
          stage: 'AssetManager',
          status: 'DeptHeadApproved'
        }
      });
      return res.status(200).json({ message: 'Dept Head Approved. Awaiting Asset Manager confirmation.', transfer: updated });
    } else if (transfer.stage === 'AssetManager') {
      // Complete transfer
      await prisma.$transaction([
        prisma.transferRequest.update({
          where: { id },
          data: { stage: 'Done', status: 'Completed' }
        }),
        prisma.asset.update({
          where: { id: transfer.assetId },
          data: {
            currentHolderId: transfer.targetEmployeeId,
            departmentId: transfer.targetDepartmentId,
            status: 'Allocated'
          }
        }),
        prisma.assetTimeline.create({
          data: {
            assetId: transfer.assetId,
            action: 'Transferred',
            user: req.user!.name,
            details: `Custody transferred to ${transfer.targetEmployee.name} in department.`
          }
        }),
        prisma.systemNotification.create({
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
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/transfer/:id/reject', authenticateToken, requireRole(['Admin', 'AssetManager', 'DepartmentHead']), async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  try {
    await prisma.transferRequest.update({
      where: { id },
      data: { status: 'Rejected', stage: 'Done' }
    });
    return res.status(200).json({ message: 'Transfer request denied' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 3. RESOURCE SCHEDULER / BOOKINGS
// ==========================================
router.get('/bookings', authenticateToken, async (req, res) => {
  try {
    const bookings = await prisma.resourceBooking.findMany({
      include: { bookedBy: { select: { name: true } } }
    });
    return res.status(200).json(bookings);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/bookings', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { resourceId, resourceName, start, end } = req.body;
  if (!resourceId || !resourceName || !start || !end) {
    return res.status(400).json({ error: 'Missing scheduling properties' });
  }

  const newStart = new Date(start);
  const newEnd = new Date(end);

  try {
    // Conflict/Overlap query: start1 < end2 AND end1 > start2
    const overlap = await prisma.resourceBooking.findFirst({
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

    const booking = await prisma.resourceBooking.create({
      data: {
        resourceId,
        resourceName,
        bookedById: req.user!.id,
        start: newStart,
        end: newEnd,
        status: 'Upcoming'
      }
    });

    return res.status(201).json(booking);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/bookings/:id/cancel', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  try {
    const updated = await prisma.resourceBooking.update({
      where: { id },
      data: { status: 'Cancelled' }
    });
    return res.status(200).json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 4. MAINTENANCE KANBAN PIPELINE
// ==========================================
router.get('/maintenance', authenticateToken, async (req, res) => {
  try {
    const tickets = await prisma.maintenanceTicket.findMany({
      include: { asset: true }
    });
    return res.status(200).json(tickets);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/maintenance', authenticateToken, async (req, res) => {
  const { assetId, issue, priority } = req.body;
  if (!assetId || !issue) return res.status(400).json({ error: 'Asset ID and issue description required' });

  try {
    const ticket = await prisma.maintenanceTicket.create({
      data: {
        assetId,
        issue,
        priority: priority || 'Medium',
        status: 'Pending'
      }
    });

    return res.status(201).json(ticket);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.put('/maintenance/:id/status', authenticateToken, requireRole(['Admin', 'AssetManager', 'DepartmentHead']), async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { status, technician } = req.body;

  try {
    const ticket = await prisma.maintenanceTicket.findUnique({ where: { id } });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    const updated = await prisma.maintenanceTicket.update({
      where: { id },
      data: {
        status,
        technician: technician || ticket.technician
      }
    });

    if (status === 'Approved') {
      await prisma.asset.update({
        where: { id: ticket.assetId },
        data: { status: 'UnderMaintenance' }
      });

      await prisma.assetTimeline.create({
        data: {
          assetId: ticket.assetId,
          action: 'UnderMaintenance',
          user: req.user!.name,
          details: `Maintenance request approved. Switched state to Under Maintenance.`
        }
      });
    }

    if (status === 'Resolved' && ticket) {
      // Re-enable asset and restore health score
      const asset = await prisma.asset.findUnique({ where: { id: ticket.assetId } });
      const currentHealth = asset ? asset.healthScore : 80;
      await prisma.asset.update({
        where: { id: ticket.assetId },
        data: {
          status: 'Available',
          healthScore: Math.min(100, currentHealth + 20)
        }
      });

      await prisma.assetTimeline.create({
        data: {
          assetId: ticket.assetId,
          action: 'Available',
          user: req.user!.name,
          details: `Maintenance ticket resolved by ${technician || req.user!.name}. Asset back online.`
        }
      });
    }

    return res.status(200).json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 5. PERIODIC INVENTORY AUDIT SWEEPS
// ==========================================
router.get('/audits', authenticateToken, async (req, res) => {
  try {
    const audits = await prisma.auditCycle.findMany({
      include: {
        department: true,
        checklist: {
          include: { asset: true }
        }
      }
    });
    return res.status(200).json(audits);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/audits', authenticateToken, requireRole(['Admin', 'AssetManager']), async (req: AuthenticatedRequest, res) => {
  const { departmentName, location, auditors, startDate, endDate } = req.body;
  if (!departmentName || !location) return res.status(400).json({ error: 'Department and location required' });

  try {
    const dept = await prisma.department.findUnique({ where: { name: departmentName } });
    if (!dept) return res.status(404).json({ error: 'Department not found' });

    const assets = await prisma.asset.findMany({ where: { departmentId: dept.id } });
    if (assets.length === 0) return res.status(400).json({ error: 'No assets indexed in department to audit.' });

    const audit = await prisma.auditCycle.create({
      data: {
        departmentId: dept.id,
        location,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        auditors: JSON.stringify(auditors || [req.user!.name]),
        status: 'Open'
      }
    });

    // Populate checklist item placeholders
    const checklistData = assets.map((a) => ({
      auditCycleId: audit.id,
      assetId: a.id,
      status: 'Unchecked' as any
    }));

    await prisma.auditChecklistItem.createMany({ data: checklistData });

    return res.status(201).json(audit);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.put('/audits/:id/check', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { assetId, status } = req.body; // status: Verified, Missing, Damaged

  try {
    const item = await prisma.auditChecklistItem.findFirst({
      where: { auditCycleId: id, assetId }
    });

    if (!item) return res.status(404).json({ error: 'Asset not registered in this audit sweep' });

    const updated = await prisma.auditChecklistItem.update({
      where: { id: item.id },
      data: { status }
    });

    return res.status(200).json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/audits/:id/close', authenticateToken, requireRole(['Admin', 'AssetManager']), async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  try {
    const items = await prisma.auditChecklistItem.findMany({
      where: { auditCycleId: id },
      include: { asset: true }
    });

    const discrepancies: string[] = [];

    // Process status updates
    for (const item of items) {
      if (item.status === 'Missing') {
        discrepancies.push(`Asset ${item.assetId} is missing.`);
        await prisma.asset.update({
          where: { id: item.assetId },
          data: { status: 'Lost' }
        });
      } else if (item.status === 'Damaged') {
        discrepancies.push(`Asset ${item.assetId} marked damaged.`);
        await prisma.asset.update({
          where: { id: item.assetId },
          data: {
            condition: 'NeedsMaintenance',
            healthScore: Math.max(10, item.asset.healthScore - 30)
          }
        });
      }
    }

    const closedAudit = await prisma.auditCycle.update({
      where: { id },
      data: {
        status: 'Closed',
        discrepancies: JSON.stringify(discrepancies)
      }
    });

    return res.status(200).json(closedAudit);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 6. RESOURCE RESCHEDULER
// ==========================================
router.put('/bookings/:id/reschedule', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { start, end } = req.body;
  if (!start || !end) return res.status(400).json({ error: 'Missing start and end date/times' });

  const newStart = new Date(start);
  const newEnd = new Date(end);

  try {
    const booking = await prisma.resourceBooking.findUnique({ where: { id } });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Conflict/Overlap query excluding this specific booking
    const overlap = await prisma.resourceBooking.findFirst({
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

    const updated = await prisma.resourceBooking.update({
      where: { id },
      data: {
        start: newStart,
        end: newEnd,
        status: 'Upcoming'
      }
    });

    return res.status(200).json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
