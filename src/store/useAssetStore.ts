import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'Admin' | 'Asset Manager' | 'Department Head' | 'Employee';

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  role: UserRole;
  status: 'Active' | 'Deactivated';
  badges: string[];
}

export interface Department {
  id: string;
  name: string;
  headId: string;
  parentId?: string;
  status: 'Active' | 'Deactivated';
}

export interface AssetCategory {
  id: string;
  name: string;
  customFields: { name: string; type: 'text' | 'number' | 'date' }[];
}

export interface Asset {
  id: string; // e.g. AF-100
  name: string;
  tag: string;
  category: string;
  serialNumber: string;
  purchaseDate: string;
  purchaseCost: number;
  condition: 'Excellent' | 'Good' | 'Needs Maintenance' | 'Replace Soon';
  location: string;
  department: string;
  status: 'Available' | 'Allocated' | 'Reserved' | 'Under Maintenance' | 'Lost' | 'Retired' | 'Disposed';
  currentHolderId?: string;
  expectedReturnDate?: string;
  isShared: boolean;
  gps?: { lat: number; lng: number };
  photo?: string;
  invoiceUrl?: string;
  warrantyPdfUrl?: string;
  specifications: Record<string, string>;
  healthScore: number;
  timeline: { action: string; date: string; user: string; details?: string }[];
}

export interface TransferRequest {
  id: string;
  assetId: string;
  requestedBy: string;
  targetDepartment: string;
  targetEmployeeId: string;
  status: 'Requested' | 'Dept Head Approved' | 'Completed' | 'Rejected';
  stage: 'Dept Head' | 'Asset Manager' | 'Done';
  date: string;
}

export interface MaintenanceTicket {
  id: string;
  assetId: string;
  issue: string;
  status: 'Pending' | 'Approved' | 'Assigned' | 'In Progress' | 'Resolved';
  technician?: string;
  priority: 'Low' | 'Medium' | 'High';
  dateRaised: string;
}

export interface ResourceBooking {
  id: string;
  resourceId: string; // meeting-room-a, vehicle-1, etc.
  resourceName: string;
  bookedBy: string;
  start: string; // ISO String
  end: string; // ISO String
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
}

export interface AuditCycle {
  id: string;
  department: string;
  location: string;
  startDate?: string;
  endDate?: string;
  date: string;
  auditors: string[];
  checklist: Record<string, 'Verified' | 'Missing' | 'Damaged' | 'Unchecked'>;
  status: 'Open' | 'Closed';
  discrepancies: string[];
}

export interface ActivityLog {
  id: string;
  user: string;
  role: string;
  action: string;
  date: string;
  time: string;
  ip: string;
  details: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  date: string;
  read: boolean;
}

export interface DashboardWidget {
  id: string;
  title: string;
  visible: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface AssetStoreState {
  currentUser: Employee;
  isAuthenticated: boolean;
  employees: Employee[];
  departments: Department[];
  categories: AssetCategory[];
  assets: Asset[];
  transfers: TransferRequest[];
  bookings: ResourceBooking[];
  maintenanceTickets: MaintenanceTicket[];
  audits: AuditCycle[];
  logs: ActivityLog[];
  notifications: SystemNotification[];
  widgets: DashboardWidget[];
  emergencyMode: boolean;
  voiceLog: string[];

  // Actions
  setCurrentUser: (role: UserRole) => void;
  logout: () => void;
  fetchInitialData: () => Promise<void>;
  promoteEmployee: (id: string, role: UserRole) => void;
  deactivateEmployee: (id: string) => void;
  addEmployee: (name: string, email: string, department: string) => void;
  addDepartment: (name: string, headId: string, parentId?: string) => void;
  editDepartment: (id: string, name: string, headId: string, parentId?: string) => void;
  deactivateDepartment: (id: string) => void;
  addCategory: (name: string, fields: { name: string; type: 'text' | 'number' | 'date' }[]) => void;
  addAsset: (asset: Omit<Asset, 'id' | 'tag' | 'timeline' | 'healthScore'>) => void;
  updateAssetStatus: (id: string, status: Asset['status']) => void;
  allocateAsset: (assetId: string, employeeId: string, expectedReturn: string, departmentId?: string) => { success: boolean; message?: string };
  returnAsset: (assetId: string, condition: Asset['condition'], checkInNotes: string) => void;
  requestTransfer: (assetId: string, targetEmployeeId: string, targetDept: string) => void;
  approveTransfer: (id: string) => void;
  rejectTransfer: (id: string) => void;
  addBooking: (booking: Omit<ResourceBooking, 'id' | 'status'>) => { success: boolean; error?: string };
  cancelBooking: (id: string) => void;
  rescheduleBooking: (id: string, start: string, end: string) => { success: boolean; error?: string };
  addMaintenanceTicket: (assetId: string, issue: string, priority: 'Low' | 'Medium' | 'High') => void;
  updateMaintenanceStatus: (id: string, status: MaintenanceTicket['status'], technician?: string) => void;
  createAudit: (dept: string, location: string, auditors: string[], assetIds: string[], startDate?: string, endDate?: string) => void;
  updateAuditChecklist: (auditId: string, assetId: string, status: 'Verified' | 'Missing' | 'Damaged') => void;
  closeAudit: (auditId: string) => void;
  toggleEmergencyMode: () => void;
  addLog: (action: string, details: string) => void;
  addNotification: (title: string, message: string, type: SystemNotification['type']) => void;
  markNotificationsRead: () => void;
  saveWidgetLayout: (widgets: DashboardWidget[]) => void;
  addVoiceLog: (cmd: string) => void;
}

const initialEmployees: Employee[] = [
  { id: 'emp-1', name: 'John Admin', email: 'admin@assetflow.ai', department: 'Executive', role: 'Admin', status: 'Active', badges: ['Zero Lost Assets', 'Top Asset Manager'] },
  { id: 'emp-2', name: 'Sarah Connor', email: 'sarah.c@assetflow.ai', department: 'Operations', role: 'Asset Manager', status: 'Active', badges: ['Top Asset Manager'] },
  { id: 'emp-3', name: 'Logan Vance', email: 'logan.v@assetflow.ai', department: 'Engineering', role: 'Department Head', status: 'Active', badges: ['Fastest Auditor'] },
  { id: 'emp-4', name: 'Alex Rivera', email: 'alex.r@assetflow.ai', department: 'Engineering', role: 'Employee', status: 'Active', badges: ['Most Active Employee'] },
  { id: 'emp-5', name: 'Emma Watson', email: 'emma.w@assetflow.ai', department: 'Marketing', role: 'Employee', status: 'Active', badges: [] },
  { id: 'emp-6', name: 'Bruce Wayne', email: 'bruce.w@assetflow.ai', department: 'Research', role: 'Department Head', status: 'Active', badges: ['Zero Lost Assets'] },
];

const initialDepartments: Department[] = [
  { id: 'dept-1', name: 'Executive', headId: 'emp-1', status: 'Active' },
  { id: 'dept-2', name: 'Operations', headId: 'emp-2', parentId: 'dept-1', status: 'Active' },
  { id: 'dept-3', name: 'Engineering', headId: 'emp-3', parentId: 'dept-1', status: 'Active' },
  { id: 'dept-4', name: 'Marketing', headId: 'emp-5', parentId: 'dept-2', status: 'Active' },
  { id: 'dept-5', name: 'Research', headId: 'emp-6', parentId: 'dept-3', status: 'Active' },
];

const initialCategories: AssetCategory[] = [
  { id: 'cat-1', name: 'Electronics', customFields: [{ name: 'Warranty Period (Months)', type: 'number' }, { name: 'OS Version', type: 'text' }] },
  { id: 'cat-2', name: 'Furniture', customFields: [{ name: 'Material Type', type: 'text' }, { name: 'Max Weight Capacity', type: 'number' }] },
  { id: 'cat-3', name: 'Vehicles', customFields: [{ name: 'Insurance Expiry', type: 'date' }, { name: 'Fuel Type', type: 'text' }] },
  { id: 'cat-4', name: 'Network Devices', customFields: [{ name: 'IP Address', type: 'text' }, { name: 'MAC Address', type: 'text' }] },
];

const initialAssets: Asset[] = [
  {
    id: 'AF-100',
    name: 'Quantum Blade Laptop Pro',
    tag: 'AF-EQ-100',
    category: 'Electronics',
    serialNumber: 'SN-QB-998822',
    purchaseDate: '2025-01-15',
    purchaseCost: 2499,
    condition: 'Excellent',
    location: 'HQ - Floor 3',
    department: 'Engineering',
    status: 'Allocated',
    currentHolderId: 'emp-4',
    isShared: false,
    gps: { lat: 37.7749, lng: -122.4194 },
    photo: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop',
    specifications: { 'OS Version': 'Windows 11 Enterprise', 'Processor': 'Intel Core Ultra 9', 'RAM': '64GB' },
    healthScore: 94,
    timeline: [
      { action: 'Purchased', date: '2025-01-15', user: 'Sarah Connor', details: 'Acquired brand new from vendor' },
      { action: 'Registered', date: '2025-01-16', user: 'Sarah Connor', details: 'Added to inventory system' },
      { action: 'Allocated', date: '2025-01-18', user: 'Sarah Connor', details: 'Assigned to Alex Rivera for development tasks' }
    ]
  },
  {
    id: 'PX-200',
    name: 'Nebula 3D Holographic Printer',
    tag: 'AF-EQ-200',
    category: 'Electronics',
    serialNumber: 'SN-N3D-33441',
    purchaseDate: '2024-06-10',
    purchaseCost: 6500,
    condition: 'Good',
    location: 'R&D Lab 1',
    department: 'Research',
    status: 'Available',
    isShared: true,
    specifications: { 'OS Version': 'NebulaOS v4.1', 'Resolution': '0.1mm Hologram' },
    healthScore: 82,
    timeline: [
      { action: 'Purchased', date: '2024-06-10', user: 'Sarah Connor' },
      { action: 'Registered', date: '2024-06-12', user: 'Sarah Connor' }
    ]
  },
  {
    id: 'VH-400',
    name: 'Tesla Cybertruck Enterprise Edition',
    tag: 'AF-VE-400',
    category: 'Vehicles',
    serialNumber: 'SN-TESLA-CYBER9',
    purchaseDate: '2025-03-01',
    purchaseCost: 89000,
    condition: 'Excellent',
    location: 'Basement Parking C',
    department: 'Operations',
    status: 'Reserved',
    isShared: true,
    specifications: { 'Fuel Type': 'Electric', 'Insurance Expiry': '2027-03-01' },
    healthScore: 98,
    timeline: [
      { action: 'Purchased', date: '2025-03-01', user: 'John Admin' },
      { action: 'Registered', date: '2025-03-02', user: 'John Admin' }
    ]
  },
  {
    id: 'PJ-500',
    name: 'HoloLens Laser Projector',
    tag: 'AF-EQ-500',
    category: 'Electronics',
    serialNumber: 'SN-HL-882200',
    purchaseDate: '2024-11-20',
    purchaseCost: 1200,
    condition: 'Needs Maintenance',
    location: 'Main Conference Room',
    department: 'Marketing',
    status: 'Under Maintenance',
    isShared: true,
    specifications: { 'OS Version': 'None', 'Lumen Output': '5000 ANSI' },
    healthScore: 55,
    timeline: [
      { action: 'Purchased', date: '2024-11-20', user: 'Sarah Connor' },
      { action: 'Registered', date: '2024-11-22', user: 'Sarah Connor' },
      { action: 'Maintenance', date: '2026-07-10', user: 'Logan Vance', details: 'Flickering lens reported. Laser engine check needed.' }
    ]
  },
  {
    id: 'NW-600',
    name: 'AeroNet Core Router 10G',
    tag: 'AF-NW-600',
    category: 'Network Devices',
    serialNumber: 'SN-AN-776655',
    purchaseDate: '2024-02-18',
    purchaseCost: 1500,
    condition: 'Good',
    location: 'Server Room Alpha',
    department: 'Engineering',
    status: 'Available',
    isShared: false,
    specifications: { 'IP Address': '10.0.0.1', 'MAC Address': '00:1A:2B:3C:4D:5E' },
    healthScore: 89,
    timeline: [
      { action: 'Purchased', date: '2024-02-18', user: 'John Admin' },
      { action: 'Registered', date: '2024-02-20', user: 'John Admin' }
    ]
  }
];

const initialBookings: ResourceBooking[] = [
  { id: 'b-1', resourceId: 'PX-200', resourceName: 'Nebula 3D Holographic Printer', bookedBy: 'Logan Vance', start: '2026-07-12T10:00:00.000Z', end: '2026-07-12T12:00:00.000Z', status: 'Ongoing' },
  { id: 'b-2', resourceId: 'VH-400', resourceName: 'Tesla Cybertruck', bookedBy: 'Sarah Connor', start: '2026-07-13T09:00:00.000Z', end: '2026-07-13T18:00:00.000Z', status: 'Upcoming' },
  { id: 'b-3', resourceId: 'meeting-room-a', resourceName: 'VisionOS Conference Room A', bookedBy: 'Alex Rivera', start: '2026-07-12T14:00:00.000Z', end: '2026-07-12T15:30:00.000Z', status: 'Upcoming' }
];

const initialMaintenance: MaintenanceTicket[] = [
  { id: 't-1', assetId: 'PJ-500', issue: 'Laser projection flickering and shutting off after 10 mins', status: 'Approved', priority: 'High', dateRaised: '2026-07-10', technician: 'Marcus Aurelius' },
  { id: 't-2', assetId: 'AF-100', issue: 'Fan making loud noise under compile stress', status: 'Pending', priority: 'Medium', dateRaised: '2026-07-12' }
];

const initialNotifications: SystemNotification[] = [
  { id: 'n-1', title: 'Asset Assigned', message: 'Laptop AF-100 has been successfully assigned to you.', type: 'success', date: '2026-07-12T08:00:00Z', read: false },
  { id: 'n-2', title: 'Maintenance Overdue', message: 'Projector PJ-500 requires critical firmware updates and lens swap.', type: 'warning', date: '2026-07-11T12:30:00Z', read: false },
  { id: 'n-3', title: 'New Transfer Request', message: 'Alex Rivera requested a transfer of Tesla Cybertruck.', type: 'info', date: '2026-07-12T08:45:00Z', read: true }
];

const initialWidgets: DashboardWidget[] = [
  { id: 'kpi-summary', title: "Today's Status Summary", visible: true, x: 0, y: 0, w: 12, h: 2 },
  { id: 'map-3d', title: 'Interactive 3D Floor Twin', visible: true, x: 0, y: 2, w: 8, h: 4 },
  { id: 'ai-assistant', title: 'Holographic AI JARVIS Helper', visible: true, x: 8, y: 2, w: 4, h: 4 },
  { id: 'analytics-charts', title: 'Asset Allocation & Health Radar', visible: true, x: 0, y: 6, w: 6, h: 3 },
  { id: 'maintenance-widget', title: 'Active Repairs Queue', visible: true, x: 6, y: 6, w: 6, h: 3 }
];

export const useAssetStore = create<AssetStoreState>()(
  persist(
    (set, get) => ({
      currentUser: initialEmployees[0], // Start as John Admin
      isAuthenticated: false,
      employees: initialEmployees,
      departments: initialDepartments,
      categories: initialCategories,
      assets: initialAssets,
      transfers: [],
      bookings: initialBookings,
      maintenanceTickets: initialMaintenance,
      audits: [],
      logs: [
        { id: 'log-1', user: 'System', role: 'System', action: 'Initialized Database', date: '2026-07-12', time: '08:50:00', ip: '127.0.0.1', details: 'Database systems verified. Mock ORM setup completed.' }
      ],
      notifications: initialNotifications,
      widgets: initialWidgets,
      emergencyMode: false,
      voiceLog: [],

      setCurrentUser: (role: UserRole) => {
        const matchingUser = get().employees.find((e) => e.role === role && e.status === 'Active');
        if (matchingUser) {
          set({ currentUser: matchingUser, isAuthenticated: true });
          get().addLog('Role Switched', `Logged in user switched scope to ${role}.`);
        }
      },

      logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('currentUser');
        set({ isAuthenticated: false });
        get().addLog('Logout', 'User signed out from Command Center.');
      },

      fetchInitialData: async () => {
        const token = localStorage.getItem('accessToken');
        if (!token) return;

        try {
          // Fetch Assets
          const assetsRes = await fetch('http://localhost:5000/api/assets', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (assetsRes.ok) {
            const assetsData = await assetsRes.json();
            const formattedAssets = assetsData.map((a: any) => ({
              ...a,
              category: a.category?.name || 'Electronics',
              department: a.department?.name || 'Engineering',
              currentHolderId: a.currentHolderId || undefined,
              expectedReturnDate: a.expectedReturnDate ? a.expectedReturnDate.split('T')[0] : undefined,
              specifications: typeof a.specifications === 'string' ? JSON.parse(a.specifications) : a.specifications
            }));
            set({ assets: formattedAssets });
          }

          // Fetch Bookings
          const bookingsRes = await fetch('http://localhost:5000/api/workflow/bookings', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (bookingsRes.ok) {
            const bookingsData = await bookingsRes.json();
            const formattedBookings = bookingsData.map((b: any) => ({
              ...b,
              bookedBy: b.bookedBy?.name || 'Staff'
            }));
            set({ bookings: formattedBookings });
          }

          // Fetch Maintenance
          const maintRes = await fetch('http://localhost:5000/api/workflow/maintenance', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (maintRes.ok) {
            const maintData = await maintRes.json();
            set({ maintenanceTickets: maintData });
          }

          // Fetch Audits
          const auditsRes = await fetch('http://localhost:5000/api/workflow/audits', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (auditsRes.ok) {
            const auditsData = await auditsRes.json();
            const formattedAudits = auditsData.map((aud: any) => {
              const checklistMap: Record<string, any> = {};
              aud.checklist?.forEach((item: any) => {
                checklistMap[item.assetId] = item.status;
              });
              return {
                id: aud.id,
                department: aud.department?.name || 'Operations',
                location: aud.location,
                startDate: aud.startDate ? aud.startDate.split('T')[0] : undefined,
                endDate: aud.endDate ? aud.endDate.split('T')[0] : undefined,
                date: aud.date.split('T')[0],
                auditors: aud.auditors,
                checklist: checklistMap,
                status: aud.status,
                discrepancies: aud.discrepancies
              };
            });
            set({ audits: formattedAudits });
          }
        } catch (err) {
          console.warn('Backend REST endpoints offline. Operating in PWA persistent mode.');
        }
      },

      promoteEmployee: (id: string, role: UserRole) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch('http://localhost:5000/api/auth/promote', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ employeeId: id, role: role.replace(/\s+/g, '') })
          }).catch(() => console.warn('Offline promote cached'));
        }

        set((state) => ({
          employees: state.employees.map((emp) =>
            emp.id === id ? { ...emp, role } : emp
          )
        }));
        const target = get().employees.find((e) => e.id === id);
        get().addLog('Employee Promoted', `Promoted ${target?.name} to ${role}`);
        get().addNotification('Role Promoted', `${target?.name} has been promoted to ${role}.`, 'success');
      },

      deactivateEmployee: (id: string) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch('http://localhost:5000/api/auth/deactivate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ employeeId: id })
          }).catch(() => console.warn('Offline deactivate cached'));
        }

        set((state) => ({
          employees: state.employees.map((emp) =>
            emp.id === id ? { ...emp, status: 'Deactivated' } : emp
          )
        }));
        const target = get().employees.find((e) => e.id === id);
        get().addLog('Employee Deactivated', `Deactivated employee ${target?.name}`);
      },

      addEmployee: (name: string, email: string, department: string) => {
        const newEmp: Employee = {
          id: `emp-${Date.now()}`,
          name,
          email,
          department,
          role: 'Employee',
          status: 'Active',
          badges: []
        };
        set((state) => ({ employees: [...state.employees, newEmp] }));
        get().addLog('Employee Joined', `New employee registered: ${name} (${email})`);
        get().addNotification('New Account Created', `${name} signed up as an employee.`, 'info');
      },

      addDepartment: (name: string, headId: string, parentId?: string) => {
        const newDept: Department = {
          id: `dept-${Date.now()}`,
          name,
          headId,
          parentId,
          status: 'Active'
        };
        set((state) => ({ departments: [...state.departments, newDept] }));
        get().addLog('Department Setup', `Created department ${name}`);
      },

      editDepartment: (id: string, name: string, headId: string, parentId?: string) => {
        set((state) => ({
          departments: state.departments.map((d) =>
            d.id === id ? { ...d, name, headId, parentId } : d
          )
        }));
        get().addLog('Department Updated', `Modified configurations for department ${name}`);
      },

      deactivateDepartment: (id: string) => {
        set((state) => ({
          departments: state.departments.map((d) =>
            d.id === id ? { ...d, status: 'Deactivated' } : d
          )
        }));
        const dept = get().departments.find((d) => d.id === id);
        get().addLog('Department Deactivated', `Disabled department ${dept?.name}`);
      },

      addCategory: (name: string, fields: { name: string; type: 'text' | 'number' | 'date' }[]) => {
        const newCat: AssetCategory = {
          id: `cat-${Date.now()}`,
          name,
          customFields: fields
        };
        set((state) => ({ categories: [...state.categories, newCat] }));
        get().addLog('Category Configured', `Created custom category template: ${name}`);
      },

      addAsset: (assetData) => {
        const assetId = `AF-${Math.floor(100 + Math.random() * 900)}`;
        const tag = `AF-${assetData.category.slice(0, 2).toUpperCase()}-${assetId.split('-')[1]}`;
        const newAsset: Asset = {
          ...assetData,
          id: assetId,
          tag,
          healthScore: 100,
          timeline: [
            { action: 'Registered', date: new Date().toISOString().split('T')[0], user: get().currentUser.name, details: 'Initialized in digital twin database.' }
          ]
        };

        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch('http://localhost:5000/api/assets', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              name: assetData.name,
              categoryName: assetData.category,
              serialNumber: assetData.serialNumber,
              purchaseDate: assetData.purchaseDate,
              purchaseCost: assetData.purchaseCost,
              condition: assetData.condition,
              location: assetData.location,
              departmentName: assetData.department,
              isShared: assetData.isShared,
              specifications: assetData.specifications
            })
          }).catch(() => console.warn('Offline asset registered'));
        }

        set((state) => ({ assets: [...state.assets, newAsset] }));
        get().addLog('Asset Registered', `Registered ${newAsset.name} (${assetId})`);
        get().addNotification('Asset Online', `${newAsset.name} asset passport is active.`, 'success');
      },

      updateAssetStatus: (id: string, status: Asset['status']) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch(`http://localhost:5000/api/assets/${id}/status`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
          }).catch(() => console.warn('Offline status updated'));
        }

        set((state) => ({
          assets: state.assets.map((asset) =>
            asset.id === id
              ? {
                ...asset,
                status,
                timeline: [...asset.timeline, { action: status, date: new Date().toISOString().split('T')[0], user: get().currentUser.name, details: `Status updated to ${status}` }]
              }
              : asset
          )
        }));
      },

      allocateAsset: (assetId: string, employeeId: string, expectedReturn: string, departmentId?: string) => {
        const asset = get().assets.find((a) => a.id === assetId);
        if (!asset) return { success: false, message: 'Asset not found.' };

        const emp = employeeId ? get().employees.find((e) => e.id === employeeId) : null;
        const dept = departmentId ? get().departments.find((d) => d.id === departmentId) : null;

        if (!emp && !dept) return { success: false, message: 'Employee or Department target is required.' };

        if (asset.status === 'Allocated') {
          const currentHolder = asset.currentHolderId ? get().employees.find((e) => e.id === asset.currentHolderId) : null;
          const holderName = currentHolder ? currentHolder.name : `Department: ${asset.department}`;
          return {
            success: false,
            message: `Conflict Detected: Asset is currently allocated to ${holderName}.`
          };
        }

        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch('http://localhost:5000/api/workflow/allocate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ assetId, employeeId: employeeId || undefined, departmentId: departmentId || undefined, expectedReturnDate: expectedReturn })
          }).catch(() => console.warn('Offline allocation cached'));
        }

        set((state) => ({
          assets: state.assets.map((a) =>
            a.id === assetId
              ? {
                ...a,
                status: 'Allocated',
                currentHolderId: employeeId || undefined,
                department: emp ? emp.department : (dept ? dept.name : a.department),
                expectedReturnDate: expectedReturn,
                timeline: [
                  ...a.timeline,
                  { action: 'Allocated', date: new Date().toISOString().split('T')[0], user: get().currentUser.name, details: `Assigned custody to ${emp ? emp.name : (dept ? `Department: ${dept.name}` : '')}. Return expected by ${expectedReturn}.` }
                ]
              }
              : a
          )
        }));

        const targetName = emp ? emp.name : (dept ? `Department ${dept.name}` : '');
        get().addLog('Asset Allocated', `Allocated ${asset.name} to ${targetName}`);
        get().addNotification('Asset Assigned', `${asset.name} has been assigned to ${targetName}.`, 'success');
        return { success: true };
      },

      requestTransfer: (assetId: string, targetEmployeeId: string, targetDept: string) => {
        const asset = get().assets.find((a) => a.id === assetId);
        if (!asset) return;

        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch('http://localhost:5000/api/workflow/transfer/request', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ assetId, targetEmployeeId })
          }).catch(() => console.warn('Offline transfer request cached'));
        }

        const newRequest: TransferRequest = {
          id: `tr-${Date.now()}`,
          assetId,
          requestedBy: get().currentUser.name,
          targetDepartment: targetDept,
          targetEmployeeId,
          status: 'Requested',
          stage: 'Dept Head',
          date: new Date().toISOString().split('T')[0]
        };

        set((state) => ({ transfers: [...state.transfers, newRequest] }));
        get().addLog('Transfer Initiated', `Requested transfer for asset ${asset.name} to Dept: ${targetDept}`);
        get().addNotification('Transfer Pending', `Transfer request for ${asset.name} requires approvals.`, 'info');
      },

      approveTransfer: (id: string) => {
        const transfers = get().transfers;
        const request = transfers.find((t) => t.id === id);
        if (!request) return;

        const asset = get().assets.find((a) => a.id === request.assetId);
        const targetEmp = get().employees.find((e) => e.id === request.targetEmployeeId);

        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch(`http://localhost:5000/api/workflow/transfer/${id}/approve`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }).catch(() => console.warn('Offline transfer approval cached'));
        }

        if (request.stage === 'Dept Head') {
          set((state) => ({
            transfers: state.transfers.map((t) =>
              t.id === id ? { ...t, stage: 'Asset Manager', status: 'Dept Head Approved' } : t
            )
          }));
          get().addLog('Transfer Approved', `Department Head approved transfer of ${asset?.name}`);
          get().addNotification('Transfer Progress', `Transfer approved by Dept Head. Pending Asset Manager check.`, 'info');
        } else if (request.stage === 'Asset Manager') {
          set((state) => ({
            transfers: state.transfers.map((t) =>
              t.id === id ? { ...t, stage: 'Done', status: 'Completed' } : t
            ),
            assets: state.assets.map((a) =>
              a.id === request.assetId
                ? {
                  ...a,
                  department: request.targetDepartment,
                  currentHolderId: request.targetEmployeeId,
                  status: 'Allocated',
                  timeline: [
                    ...a.timeline,
                    { action: 'Transferred', date: new Date().toISOString().split('T')[0], user: get().currentUser.name, details: `Transferred custody to ${targetEmp?.name} in ${request.targetDepartment}.` }
                  ]
                }
                : a
            )
          }));
          get().addLog('Transfer Completed', `Finalized asset custody transfer for ${asset?.name} to ${targetEmp?.name}`);
          get().addNotification('Transfer Completed', `Transfer of ${asset?.name} is complete.`, 'success');
        }
      },

      rejectTransfer: (id: string) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch(`http://localhost:5000/api/workflow/transfer/${id}/reject`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }).catch(() => console.warn('Offline transfer rejection cached'));
        }

        set((state) => ({
          transfers: state.transfers.map((t) =>
            t.id === id ? { ...t, status: 'Rejected' } : t
          )
        }));
        get().addLog('Transfer Rejected', `Declined transfer request ID ${id}`);
        get().addNotification('Transfer Rejected', `Transfer request has been denied.`, 'error');
      },

      addBooking: (bookingData) => {
        const bookings = get().bookings;
        const newStart = new Date(bookingData.start).getTime();
        const newEnd = new Date(bookingData.end).getTime();

        const conflict = bookings.find((b) => {
          if (b.resourceId !== bookingData.resourceId || b.status === 'Cancelled') return false;
          const bStart = new Date(b.start).getTime();
          const bEnd = new Date(b.end).getTime();
          return (newStart < bEnd && newEnd > bStart);
        });

        if (conflict) {
          return { success: false, error: `Overlap detected. Already booked by ${conflict.bookedBy} from ${new Date(conflict.start).toLocaleTimeString()} to ${new Date(conflict.end).toLocaleTimeString()}` };
        }

        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch('http://localhost:5000/api/workflow/bookings', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              resourceId: bookingData.resourceId,
              resourceName: bookingData.resourceName,
              start: bookingData.start,
              end: bookingData.end
            })
          }).catch(() => console.warn('Offline booking cached'));
        }

        const newBooking: ResourceBooking = {
          ...bookingData,
          id: `bk-${Date.now()}`,
          status: 'Upcoming'
        };

        set((state) => ({ bookings: [...state.bookings, newBooking] }));
        get().addLog('Resource Booked', `Booked ${bookingData.resourceName} for range ${bookingData.start} -> ${bookingData.end}`);
        get().addNotification('Booking Confirmed', `${bookingData.resourceName} is successfully reserved.`, 'success');
        return { success: true };
      },

      cancelBooking: (id: string) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch(`http://localhost:5000/api/workflow/bookings/${id}/cancel`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
          }).catch(() => console.warn('Offline booking cancel cached'));
        }

        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === id ? { ...b, status: 'Cancelled' } : b
          )
        }));
        const booking = get().bookings.find((b) => b.id === id);
        get().addLog('Booking Cancelled', `Cancelled scheduling for ${booking?.resourceName}`);
        get().addNotification('Booking Cancelled', `${booking?.resourceName} reservation is cancelled.`, 'warning');
      },

      addMaintenanceTicket: (assetId, issue, priority) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch('http://localhost:5000/api/workflow/maintenance', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ assetId, issue, priority })
          }).catch(() => console.warn('Offline maintenance ticket cached'));
        }

        const newTicket: MaintenanceTicket = {
          id: `t-${Date.now()}`,
          assetId,
          issue,
          status: 'Pending',
          priority,
          dateRaised: new Date().toISOString().split('T')[0]
        };

        set((state) => ({
          maintenanceTickets: [...state.maintenanceTickets, newTicket]
        }));

        const asset = get().assets.find((a) => a.id === assetId);
        get().addLog('Repair Request Opened', `Raised maintenance request for ${asset?.name}`);
        get().addNotification('Maintenance Scheduled', `Asset ${assetId} marked under repair workflow.`, 'warning');
      },

      updateMaintenanceStatus: (id, status, technician) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch(`http://localhost:5000/api/workflow/maintenance/${id}/status`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status, technician })
          }).catch(() => console.warn('Offline maintenance transition cached'));
        }

        set((state) => ({
          maintenanceTickets: state.maintenanceTickets.map((t) =>
            t.id === id ? { ...t, status, ...(technician ? { technician } : {}) } : t
          )
        }));

        const ticket = get().maintenanceTickets.find((t) => t.id === id);
        if (status === 'Approved' && ticket) {
          set((state) => ({
            assets: state.assets.map((a) =>
              a.id === ticket.assetId ? { ...a, status: 'Under Maintenance' } : a
            )
          }));
          const asset = get().assets.find((a) => a.id === ticket.assetId);
          get().addLog('Repair Approved', `Asset ${asset?.name} marked Under Maintenance on approval.`);
        }

        if (status === 'Resolved' && ticket) {
          set((state) => ({
            assets: state.assets.map((a) =>
              a.id === ticket.assetId ? { ...a, status: 'Available', healthScore: Math.min(100, a.healthScore + 20) } : a
            )
          }));
          const asset = get().assets.find((a) => a.id === ticket.assetId);
          get().addLog('Maintenance Resolved', `Asset ${asset?.name} repairs finalized and back in pool.`);
          get().addNotification('Maintenance Completed', `Asset ${ticket.assetId} is back online.`, 'success');
        }
      },

      returnAsset: (assetId, condition, checkInNotes) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch(`http://localhost:5000/api/assets/${assetId}/return`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ condition, checkInNotes })
          }).catch(() => console.warn('Offline return cached'));
        }

        set((state) => ({
          assets: state.assets.map((a) =>
            a.id === assetId
              ? {
                ...a,
                status: 'Available',
                currentHolderId: undefined,
                expectedReturnDate: undefined,
                condition,
                timeline: [
                  ...a.timeline,
                  { action: 'Returned', date: new Date().toISOString().split('T')[0], user: get().currentUser.name, details: `Returned to pool. Condition: ${condition}. Notes: ${checkInNotes}` }
                ]
              }
              : a
          )
        }));

        const asset = get().assets.find((a) => a.id === assetId);
        get().addLog('Asset Returned', `Returned ${asset?.name} to pool. Condition: ${condition}`);
        get().addNotification('Asset Returned', `${asset?.name} has been returned.`, 'success');
      },

      rescheduleBooking: (id, start, end) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch(`http://localhost:5000/api/workflow/bookings/${id}/reschedule`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ start, end })
          }).catch(() => console.warn('Offline reschedule cached'));
        }

        const booking = get().bookings.find((b) => b.id === id);
        if (!booking) return { success: false, error: 'Booking not found' };

        const conflict = get().bookings.find((b) => {
          if (b.id === id || b.resourceId !== booking.resourceId || b.status === 'Cancelled') return false;
          const bStart = new Date(b.start).getTime();
          const bEnd = new Date(b.end).getTime();
          const newStart = new Date(start).getTime();
          const newEnd = new Date(end).getTime();
          return (newStart < bEnd && newEnd > bStart);
        });

        if (conflict) {
          return { success: false, error: `Overlap detected. Booked by ${conflict.bookedBy}.` };
        }

        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === id ? { ...b, start, end, status: 'Upcoming' } : b
          )
        }));

        get().addLog('Booking Rescheduled', `Rescheduled ${booking.resourceName} to ${start} -> ${end}`);
        get().addNotification('Booking Rescheduled', `${booking.resourceName} is rescheduled.`, 'success');
        return { success: true };
      },

      createAudit: (dept, location, auditors, assetIds, startDate, endDate) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch('http://localhost:5000/api/workflow/audits', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ departmentName: dept, location, auditors, startDate, endDate })
          }).catch(() => console.warn('Offline audit creation cached'));
        }

        const checklist: Record<string, 'Unchecked'> = {};
        assetIds.forEach((id) => {
          checklist[id] = 'Unchecked';
        });

        const newAudit: AuditCycle = {
          id: `aud-${Date.now()}`,
          department: dept,
          location,
          startDate,
          endDate,
          date: new Date().toISOString().split('T')[0],
          auditors,
          checklist,
          status: 'Open',
          discrepancies: []
        };

        set((state) => ({ audits: [...state.audits, newAudit] }));
        get().addLog('Audit Formulated', `Initiated verification audit cycle for ${dept}`);
        get().addNotification('Audit Cycle Open', `Audit scheduled for ${dept} department.`, 'info');
      },

      updateAuditChecklist: (auditId, assetId, status) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch(`http://localhost:5000/api/workflow/audits/${auditId}/check`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ assetId, status })
          }).catch(() => console.warn('Offline checklist checked'));
        }

        set((state) => ({
          audits: state.audits.map((aud) => {
            if (aud.id !== auditId) return aud;
            const updatedChecklist = { ...aud.checklist, [assetId]: status };
            return {
              ...aud,
              checklist: updatedChecklist
            };
          })
        }));
      },

      closeAudit: (auditId) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          fetch(`http://localhost:5000/api/workflow/audits/${auditId}/close`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
          }).catch(() => console.warn('Offline audit closure cached'));
        }

        const audit = get().audits.find((a) => a.id === auditId);
        if (!audit) return;

        const discrepancies: string[] = [];
        const updatedChecklist = audit.checklist;

        Object.entries(updatedChecklist).forEach(([assetId, status]) => {
          if (status === 'Missing') {
            discrepancies.push(`Asset ${assetId} is Missing.`);
            get().updateAssetStatus(assetId, 'Lost');
          } else if (status === 'Damaged') {
            discrepancies.push(`Asset ${assetId} marked Damaged.`);
            set((state) => ({
              assets: state.assets.map((a) =>
                a.id === assetId ? { ...a, condition: 'Needs Maintenance', healthScore: Math.max(10, a.healthScore - 30) } : a
              )
            }));
          }
        });

        set((state) => ({
          audits: state.audits.map((a) =>
            a.id === auditId ? { ...a, status: 'Closed', discrepancies } : a
          )
        }));

        get().addLog('Audit Closed', `Completed audit cycle for ${audit.department}. Discrepancies: ${discrepancies.length}`);
        get().addNotification('Audit Concluded', `Audit for ${audit.department} has been archived.`, 'success');
      },

      toggleEmergencyMode: () => {
        const isEmergency = !get().emergencyMode;
        set({ emergencyMode: isEmergency });

        if (isEmergency) {
          set((state) => ({
            assets: state.assets.map((a) =>
              a.status === 'Available' || a.status === 'Reserved'
                ? { ...a, status: 'Reserved', timeline: [...a.timeline, { action: 'Frozen', date: new Date().toISOString().split('T')[0], user: get().currentUser.name, details: 'Lockdown active: Freezing allocations.' }] }
                : a
            )
          }));
          get().addLog('EMERGENCY LOCKDOWN', 'Admin triggered core security override. System resources frozen.');
          get().addNotification('LOCKDOWN ACTIVE', 'Emergency protocol active. Asset allocation is frozen.', 'error');
        } else {
          get().addLog('Emergency Revoked', 'Override credentials approved. Standard operations resumed.');
          get().addNotification('Lockdown Lifted', 'Operations restored to default status.', 'success');
        }
      },

      addLog: (action, details) => {
        const newLog: ActivityLog = {
          id: `log-${Date.now()}`,
          user: get().currentUser.name,
          role: get().currentUser.role,
          action,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString(),
          ip: `192.168.1.${Math.floor(10 + Math.random() * 200)}`,
          details
        };
        set((state) => ({ logs: [newLog, ...state.logs] }));
      },

      addNotification: (title, message, type) => {
        const newNotif: SystemNotification = {
          id: `n-${Date.now()}`,
          title,
          message,
          type,
          date: new Date().toISOString(),
          read: false
        };
        set((state) => ({ notifications: [newNotif, ...state.notifications] }));
      },

      markNotificationsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true }))
        }));
      },

      saveWidgetLayout: (widgets) => {
        set({ widgets });
      },

      addVoiceLog: (cmd) => {
        set((state) => ({ voiceLog: [cmd, ...state.voiceLog] }));
      }
    }),
    {
      name: 'assetflow-ai-storage'
    }
  )
);
