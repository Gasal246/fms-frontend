export const STAFFS = [
    {
        id: "STF-001",
        name: "Alice Johnson",
        email: "alice@example.com",
        phone: "+1 234-567-8901",
        role: "Coordinator",
        site: "Site A",
        status: "Checked In",
        lastActionTime: "2023-11-20T08:15:00Z",
        avatar: "https://i.pravatar.cc/150?u=a042581f4e29026024d",
        totalHours: 4.5,
        historyLogs: [
            { id: 101, status: "Checked In", time: "2023-11-20T08:15:00Z" },
            { id: 102, status: "Checked Out", time: "2023-11-19T18:00:00Z" },
            { id: 103, status: "Checked In", time: "2023-11-19T09:00:00Z" },
            { id: 104, status: "Checked Out", time: "2023-11-18T17:30:00Z" }
        ]
    },
    {
        id: "STF-002",
        name: "Bob Smith",
        email: "bob@example.com",
        phone: "+1 234-567-8902",
        role: "Security",
        site: "Site A",
        status: "Checked Out",
        lastActionTime: "2023-11-19T17:00:00Z",
        avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
        totalHours: 8.0,
        historyLogs: [
            { id: 105, status: "Checked Out", time: "2023-11-19T17:00:00Z" },
            { id: 106, status: "Checked In", time: "2023-11-19T08:00:00Z" },
            { id: 107, status: "Checked Out", time: "2023-11-18T17:00:00Z" }
        ]
    },
    {
        id: "STF-003",
        name: "Charlie Brown",
        email: "charlie@example.com",
        phone: "+1 234-567-8903",
        role: "Maintenance",
        site: "Site B",
        status: "Checked In",
        lastActionTime: "2023-11-20T09:00:00Z",
        avatar: "https://i.pravatar.cc/150?u=a04258114e29026702d",
        totalHours: 3.0,
    }
];

export const TENANTS = [
    {
        id: "TNT-001",
        name: "David Miller",
        email: "david@example.com",
        phone: "+1 234-567-9001",
        room: "A-101",
        building: "Building 1",
        status: "Checked In",
        lastActionTime: "2023-11-20T07:30:00Z",
        avatar: "https://i.pravatar.cc/150?u=a04258114e29026701d",
        historyLogs: [
            { id: 201, status: "Checked In", time: "2023-11-20T07:30:00Z" },
            { id: 202, status: "Checked Out", time: "2023-11-19T22:00:00Z" },
            { id: 203, status: "Checked In", time: "2023-11-19T10:00:00Z" }
        ]
    },
    {
        id: "TNT-002",
        name: "Emma Wilson",
        email: "emma@example.com",
        phone: "+1 234-567-9002",
        room: "A-102",
        building: "Building 1",
        status: "Checked Out",
        lastActionTime: "2023-11-19T18:45:00Z",
        avatar: "https://i.pravatar.cc/150?u=a04258114e29026703d",
    },
    {
        id: "TNT-003",
        name: "Frank Thomas",
        email: "frank@example.com",
        phone: "+1 234-567-9003",
        room: "B-201",
        building: "Building 2",
        status: "Checked In",
        lastActionTime: "2023-11-20T08:00:00Z",
        avatar: "https://i.pravatar.cc/150?u=a04258114e29026708d",
    }
];

export const HISTORY = [
    { id: 1, personId: "STF-001", type: "Staff", action: "Check In", time: "2023-11-20T08:15:00Z" },
    { id: 2, personId: "STF-002", type: "Staff", action: "Check Out", time: "2023-11-19T17:00:00Z" },
    { id: 3, personId: "TNT-001", type: "Tenant", action: "Check In", time: "2023-11-20T07:30:00Z" }
];
