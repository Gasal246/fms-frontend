export const INITIAL_PERMISSIONS = [
    { id: 'view_staffs', name: 'View Staffs', module: 'Staff Management', description: 'Can view list of staff members' },
    { id: 'manage_staffs', name: 'Manage Staffs', module: 'Staff Management', description: 'Can add, edit, or remove staff members' },
    { id: 'view_roles', name: 'View Roles', module: 'Role Management', description: 'Can view roles and permissions' },
    { id: 'manage_roles', name: 'Manage Roles', module: 'Role Management', description: 'Can create and edit roles' },
    { id: 'view_tenants', name: 'View Tenants', module: 'Tenant Management', description: 'Can view tenant related data' },
    { id: 'manage_tenants', name: 'Manage Tenants', module: 'Tenant Management', description: 'Can edit or remove tenants' },
    { id: 'view_attendance', name: 'View Attendance', module: 'Attendance', description: 'Can view attendance records' },
    { id: 'manage_attendance', name: 'Manage Attendance', module: 'Attendance', description: 'Can edit attendance details' },
];

export const INITIAL_ROLES = [
    {
        id: 'supervisor',
        name: 'Supervisor',
        description: 'Oversees operations and staff members',
        permissions: ['view_staffs', 'manage_staffs', 'view_tenants', 'view_attendance', 'manage_attendance'],
        createdAt: '2026-03-15T10:30:00Z',
    },
    {
        id: 'coordinator',
        name: 'Coordinator',
        description: 'Coordinates tasks and handles initial communications',
        permissions: ['view_staffs', 'view_tenants', 'manage_tenants', 'view_attendance'],
        createdAt: '2026-03-15T11:00:00Z',
    },
    {
        id: 'technician',
        name: 'Technician',
        description: 'Responsible for maintenance and technical jobs',
        permissions: ['view_tenants'],
        createdAt: '2026-03-15T12:00:00Z',
    },
    {
        id: 'service',
        name: 'Service Staff',
        description: 'General service and assistance staff',
        permissions: ['view_attendance'],
        createdAt: '2026-03-16T10:30:00Z',
    },
    {
        id: 'guard',
        name: 'Security Guard',
        description: 'Maintains security and checks in/out',
        permissions: ['view_attendance', 'manage_attendance'],
        createdAt: '2026-03-16T15:30:00Z',
    },

];

export const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
};
