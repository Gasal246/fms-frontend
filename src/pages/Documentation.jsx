import React from 'react';


function Documentation() {
    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 font-sans p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">System Documentation</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">Comprehensive guide to using the FMD Management System.</p>
                </div>

                <div className="space-y-6">
                    {/* General Setup */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700/60">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">1. Getting Started</h2>
                        <p className="text-gray-600 dark:text-gray-300 mb-3">
                            Welcome to the Facilities Management Dashboard (FMD). This system provides end-to-end management for accommodations, tenants, client companies, and on-site staff.
                        </p>
                        <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                            <li>Navigate through the modules using the sidebar on the left.</li>
                            <li>Use the dashboard for a high-level overview of occupancy and activity.</li>
                            <li>Toggle dark/light mode from the top right profile dropdown.</li>
                        </ul>
                    </div>

                    {/* Sites and Rooms */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700/60">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">2. Sites & Rooms Management</h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-medium text-gray-800 dark:text-gray-200">Sites & Buildings</h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">Manage the hierarchy of physical locations. Create sites, then add buildings to those sites. Each building contains a set of rooms.</p>
                            </div>
                            <div>
                                <h3 className="font-medium text-gray-800 dark:text-gray-200">Rooms</h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">Define room capacities, assign beds, and track occupancy status (Available, Occupied, Maintenance). Room details provide an overview of current tenants.</p>
                            </div>
                        </div>
                    </div>

                    {/* Tenants and Companies */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700/60">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">3. Tenants & Companies</h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-medium text-gray-800 dark:text-gray-200">Tenants</h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">Manage individual profiles for people staying at the facilities. You can assign tenants to specific beds within a room.</p>
                            </div>
                            <div>
                                <h3 className="font-medium text-gray-800 dark:text-gray-200">Client Companies</h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">Group tenants by their employer or sponsoring company. You can allocate specific rooms to a company and manage their dedicated workforce.</p>
                            </div>
                        </div>
                    </div>

                    {/* Staff */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700/60">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">4. Staff Management</h2>
                        <p className="text-gray-600 dark:text-gray-300 mb-3 text-sm">
                            Manage your on-ground workforce. Ensure proper site coverage and track their access to the system.
                        </p>
                        <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 text-sm">
                            <li><strong>Coordinators:</strong> Manage specific assigned sites. They can be assigned to a single site at a time.</li>
                            <li><strong>Technicians:</strong> Field workers who can be assigned to multiple sites simultaneously for maintenance duties.</li>
                            <li><strong>Attendance:</strong> Track daily logs and check-in/out records for all site staff.</li>
                        </ul>
                    </div>

                    {/* Roles & Permissions */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700/60">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">5. Roles & Permissions</h2>
                        <p className="text-gray-600 dark:text-gray-300 text-sm">
                            The system utilizes Role-Based Access Control (RBAC). Admin users can create custom roles and assign granular permissions (e.g., view_tenant, create_room, edit_staff) to control exactly what data different user groups can interact with.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Documentation;
