
export const MENUITEMS = [
    {
        menutitle: "",
        menutitleaccess: true,
        Items: [
            {
                path: `/`,
                icon: "Home",
                type: "link",
                active: false,
                title: "Dashboard",
            },
            {
                path: `/client/apm`,
                companyPath: `/company/apm`,
                icon: "Boxes",
                type: "link",
                active: false,
                title: "APM Module",
                allowedRoles: ["ROLE_CLIENT_ADMIN", "ROLE_COMPANY"],
            },

            // Tenants
            {
                icon: "Users",
                type: "folder",
                active: false,
                title: "Tenants",
                subTitle: "client-tenants",
                permission: "view_tenant",
                options: [
                    {
                        path: `/client/tenants`,
                        icon: "Users",
                        type: "link",
                        active: false,
                        title: "All Tenants",
                    },
                    {
                        path: `/client/tenants/blocked`,
                        icon: "ShieldAlert",
                        type: "link",
                        active: false,
                        title: "Blocked Tenants",
                    },
                    {
                        path: `/client/tenants/history`,
                        icon: "History",
                        type: "link",
                        active: false,
                        title: "Allocation History",
                    },
                    {
                        path: `/client/tenants/import`,
                        icon: "Upload",
                        type: "link",
                        active: false,
                        title: "Bulk Import",
                    }
                ]
            },
            {
                icon: "Building2",
                type: "folder",
                active: false,
                title: "Companies",
                subTitle: "client/companies",
                options: [
                    {
                        path: `/client/companies`,
                        icon: "Building2",
                        type: "link",
                        active: false,
                        title: "All Companies",
                    },
                    {
                        path: `/client/companies/tenants`,
                        icon: "Users",
                        type: "link",
                        active: false,
                        title: "Company Tenants",
                    },
                    {
                        path: `/client/companies/rooms`,
                        icon: "Bed",
                        type: "link",
                        active: false,
                        title: "Company Rooms",
                    }
                ]
            },
            {
                icon: "FileText",
                type: "folder",
                active: false,
                title: "Contracts",
                subTitle: "client-contracts",
                permission: "view_contract",
                options: [
                    {
                        path: `/client/contracts`,
                        icon: "FileText",
                        type: "link",
                        active: false,
                        title: "All Contracts",
                    },
                    {
                        path: `/client/contracts/approvals`,
                        icon: "Inbox",
                        type: "link",
                        active: false,
                        title: "Approvals Inbox",
                    }
                ]
            },
            // Client Admin
            {
                path: "/client/sites",
                icon: "LayoutGrid",
                type: "link",
                active: false,
                title: "Sites",
                permission: "view_room",
            },
            {
                path: "/client/buildings",
                icon: "Building2",
                type: "link",
                active: false,
                title: "Buildings",
                permission: "view_room",
            },
            {
                path: `/client/rooms`,
                icon: "Bed",
                type: "link",
                active: false,
                title: "Rooms",
                permission: "view_room",
            },
            {
                path: `/client/rooms/bulk-allocation`,
                icon: "Users",
                type: "link",
                active: false,
                title: "Bulk Allocation",
                permission: "view_room",
            },
            {
                icon: "UsersRound",
                type: "folder",
                active: false,
                title: "Staff",
                subTitle: "client-staffs",
                permission: "view_staff",
                options: [
                    {
                        path: `/client/coordinators`,
                        icon: "Users",
                        type: "link",
                        active: false,
                        title: "Coordinators",
                        permission: "view_staff",
                    },
                    {
                        path: `/client/technicians`,
                        icon: "Hammer",
                        type: "link",
                        active: false,
                        title: "Technicians",
                        permission: "view_staff",
                    },
                ],
            },
            {
                icon: "CalendarDays",
                type: "folder",
                active: false,
                title: "Attendance",
                subTitle: "client-attendance",
                permission: "view_tenant",
                options: [
                    {
                        path: `/client/check-in-out`,
                        icon: "Clock",
                        type: "link",
                        active: false,
                        title: "Attendance Desk",
                        permission: "view_tenant",
                    },
                    {
                        path: `/client/attendance?type=tenant`,
                        icon: "Users",
                        type: "link",
                        active: false,
                        title: "Tenant Attendance",
                        permission: "view_tenant",
                    },
                    {
                        path: `/client/attendance?type=staff`,
                        icon: "Clock",
                        type: "link",
                        active: false,
                        title: "Staff Attendance",
                        permission: "view_staff",
                        restrictFrom: ["ROLE_COORDINATOR"],
                    },

                ],
            },
            {
                path: `/client/guests`,
                icon: "UserCheck",
                type: "link",
                active: false,
                title: "Guests",
                permission: "view_tenant",
            },
            {
                icon: "Settings",
                type: "folder",
                active: false,
                title: "Settings",
                subTitle: "settings",
                options: [
                    {
                        path: `/client/profile`,
                        icon: "User",
                        type: "link",
                        active: false,
                        title: "User Profile",
                    },
                    {
                        path: `/client/roles`,
                        icon: "ShieldAlert",
                        type: "link",
                        active: false,
                        title: "Roles & Permissions",
                        permission: "view_role",
                    },
                    {
                        path: `/client/country_states`,
                        icon: "Globe",
                        type: "link",
                        active: false,
                        title: "Country States",
                    },
                    {
                        path: `/client/custom-fields`,
                        icon: "Sliders",
                        type: "link",
                        active: false,
                        title: "Custom Fields",
                    }
                ],
            },
        ],
    },
];
