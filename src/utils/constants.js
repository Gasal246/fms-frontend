export const ROLES = {
    ROLE_CLIENT_ADMIN: "ROLE_CLIENT_ADMIN",
    ROLE_CLIENT: "ROLE_CLIENT",
    ROLE_COMPANY: "ROLE_COMPANY",
    ROLE_COORDINATOR: "ROLE_COORDINATOR",
    ROLE_ACCOUNTANT: "ROLE_ACCOUNTANT",
    ROLE_INVESTOR: "ROLE_INVESTOR",
    ROLE_KITCHEN_MANAGER: "ROLE_KITCHEN_MANAGER",
    ROLE_STORE_MANAGER: "ROLE_STORE_MANAGER",
    ROLE_PLANT_MANAGER: "ROLE_PLANT_MANAGER",
    ROLE_WATER_SUPPLIER: "ROLE_WATER_SUPPLIER",
    ROLE_TECHNICIAN: "ROLE_TECHNICIAN",
};

export const ROLE_LABELS = {
    [ROLES.ROLE_CLIENT_ADMIN]: "Client Admin",
    [ROLES.ROLE_CLIENT]: "Client",
    [ROLES.ROLE_COMPANY]: "Company",
    [ROLES.ROLE_COORDINATOR]: "Coordinator",
    [ROLES.ROLE_ACCOUNTANT]: "Accountant",
    [ROLES.ROLE_INVESTOR]: "Investor",
    [ROLES.ROLE_KITCHEN_MANAGER]: "Kitchen Manager",
    [ROLES.ROLE_STORE_MANAGER]: "Store Manager",
    [ROLES.ROLE_PLANT_MANAGER]: "Plant Manager",
    [ROLES.ROLE_WATER_SUPPLIER]: "Water Supplier",
    [ROLES.ROLE_TECHNICIAN]: "Technician",
};

export const SUBSCRIPTION_TYPES = [
    { value: "ONE-TIME", label: "ONE-TIME" },
    { value: "SUBSCRIPTION", label: "SUBSCRIPTION" }
];

export const COMMISSION_TYPES = [
    { value: "commission", label: "Commission" },
    { value: "direct", label: "Direct" }
];

export const MEAL_TYPES = [
    { value: "Veg", label: "Veg" },
    { value: "Non-veg", label: "Non-veg" }
];

export const DEFAULT_MEAL_COMBO_DATA = {
    package_items: {
        day_1: [],
        day_2: [],
        day_3: [],
        day_4: [],
        day_5: [],
        day_6: [],
        day_7: [],
    },
};

export const STAFF_ROLES = [
    { id: 'supervisor', name: 'Supervisor' },
    { id: 'coordinator', name: 'Coordinator' },
    { id: 'technician', name: 'Technician' },
    { id: 'service', name: 'Service Staff' },
    { id: 'guard', name: 'Security Guard' }
];

export const EMPTY_FORM = {
    name: '',
    email: '',
    phone: '',
    type: 'Individual',
    businessName: '',
    client: '',
    allocated: false,
    gender: '',
    contract_end_date: '',
};

// Structural constants for cascading dropdowns (placeholders until Redux is fully integrated)
export const SITES = [];
export const ZONES = [];
export const BUILDINGS = [];
export const ROOMS = [];
export const BEDS = [];
