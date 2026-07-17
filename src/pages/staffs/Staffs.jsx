import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ModalBasic from '../../components/ModalBasic';
import { Search, RotateCcw } from 'lucide-react';
import { setFilters, clearFilters } from '../../features/staffs/staffSlice';
import DropdownClassic from '../../components/DropdownClassic';

// Components
import StaffTable from './components/StaffTable';
import AssignRoleModal from './components/AssignRoleModal';
import PaginationClassic from '../../components/PaginationClassic';
import axiosInstance from '../../services/axiosInstance';
import { getCoordinators } from '../../features/coordinators/coordinatorAPI';

function Staffs() {
    const dispatch = useDispatch();
    const { staffs, pagination, status, filters } = useSelector((state) => state.staffs);
    const { searchTerm, status: statusFilter } = filters;
    // Modal state
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const limit = 10;

    const [localSearchQuery, setLocalSearchQuery] = useState(searchTerm);

    const fetchData = useCallback(async () => {
        try {
            const params = {
                page: currentPage,
                limit: limit,
                full_name: searchTerm || undefined,
                status: statusFilter !== undefined ? statusFilter : undefined,
            };
            dispatch(getCoordinators(params));
        } catch (error) {
            console.error("Error fetching staffs:", error);
        }
    }, [dispatch, searchTerm, statusFilter, currentPage, limit]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        const handler = setTimeout(() => {
            dispatch(setFilters({ searchTerm: localSearchQuery }));
            setCurrentPage(1); // Reset page on search
        }, 500);

        return () => clearTimeout(handler);
    }, [localSearchQuery, dispatch]);

    const STATUS_OPTIONS = [
        { id: 'all', value: 'All Status' },
        { id: 1, value: 'Active' },
        { id: 2, value: 'Pending' },
        { id: 3, value: 'Blocked' },
    ];

    // Track the selected option id (matches DropdownClassic convention)
    const selectedStatusId = statusFilter === undefined ? 'all' : statusFilter;

    const handleStatusChange = (optionId) => {
        const val = optionId === 'all' ? undefined : optionId;
        dispatch(setFilters({ status: val }));
        setCurrentPage(1);
    };

    const handleClearFilters = () => {
        setLocalSearchQuery('');
        dispatch(clearFilters());
    };

    const handleAssignRoleClick = (staff) => {
        setSelectedStaff(staff);
        setAssignModalOpen(true);
    };

    const handleAssignRoleSubmit = async (selectedRoles) => {
        try {
            const userId = selectedStaff.id;

            // Get original role IDs for comparison
            const originalRoles = selectedStaff.roles || [];
            const originalIds = originalRoles.map(r => typeof r === 'object' ? r._id || r.id : r).filter(Boolean);

            // Determine what to add and what to remove
            const toAdd = selectedRoles.filter(id => !originalIds.includes(id));
            const toRemove = originalIds.filter(id => !selectedRoles.includes(id));

            // API calls for additions
            for (const roleId of toAdd) {
                await axiosInstance.post('/user-roles/assign', {
                    role_id: roleId,
                    user_id: userId
                });
            }

            // API calls for removals
            for (const roleId of toRemove) {
                await axiosInstance.post('/user-roles/remove', {
                    role_id: roleId,
                    user_id: userId
                });
            }

            fetchData();
            setAssignModalOpen(false);
        } catch (error) {
            console.error("Error updating roles:", error);
        }
    };

    const isLoading = status === 'loading';
    const isFiltered = searchTerm || statusFilter !== undefined;

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 font-sans">
            <style>
                {`
                @keyframes loading-bar {
                    0% { transform: translateX(-100%); width: 30%; }
                    50% { transform: translateX(50%); width: 30%; }
                    100% { transform: translateX(200%); width: 30%; }
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 5px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #e2e8f0;
                    border-radius: 10px;
                }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #334155;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #cbd5e1;
                }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #475569;
                }
                `}
            </style>
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                <main className="grow">
                    <div className="w-full">

                        {/* Page Header */}
                        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Staff Directory</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Manage and monitor your staff members and their roles</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => fetchData()}
                                    className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group active:scale-95"
                                    title="Refresh Data"
                                >
                                    <RotateCcw size={18} className={`text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 transition-colors ${isLoading ? 'animate-spin' : ''}`} />
                                </button>
                            </div>
                        </div>

                        {/* Filter Bar */}
                        <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center w-full mb-6 py-4 px-4 bg-white dark:bg-[#111c2e] border border-gray-100 dark:border-gray-800/40 rounded-2xl shadow-sm transition-all duration-300">
                            <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
                                <div className="w-full sm:w-80 relative group">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-transparent rounded-lg transition-colors">
                                        <Search className="text-gray-400" size={16} />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Search by name or email..."
                                        value={localSearchQuery}
                                        onChange={e => setLocalSearchQuery(e.target.value)}
                                        className="w-full pl-14 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 transition-all font-medium shadow-sm hover:shadow-md focus:ring-4 focus:ring-violet-500/10"
                                    />
                                </div>

                                <div className="w-full sm:w-auto">
                                    <DropdownClassic
                                        options={STATUS_OPTIONS}
                                        selected={selectedStatusId}
                                        setSelected={handleStatusChange}
                                    />
                                </div>
                            </div>

                            {isFiltered && (
                                <button
                                    onClick={handleClearFilters}
                                    className="text-sm font-bold text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-all group"
                                >
                                    <RotateCcw size={14} className="group-hover:rotate-[-45deg] transition-transform" />
                                    Clear Filters
                                </button>
                            )}
                        </div>

                        {/* Table */}
                        <div className="relative mt-6">
                            <div className="transition-opacity duration-300">
                                <StaffTable
                                    staffs={staffs}
                                    totalCount={pagination.total}
                                    onAssignRole={handleAssignRoleClick}
                                    isLoading={isLoading}
                                />
                            </div>

                            {/* Pagination Section */}
                            {staffs.length > 0 && (
                                <div className="mt-8 py-6 border-t border-gray-100 dark:border-gray-800">
                                    <PaginationClassic
                                        totalItems={pagination.total}
                                        itemsPerPage={limit}
                                        currentPage={currentPage}
                                        onPageChange={setCurrentPage}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </main>

                {/* Modals */}
                <ModalBasic id="assign-role-modal" modalOpen={assignModalOpen} setModalOpen={setAssignModalOpen} title="Manage Staff Roles">
                    <AssignRoleModal
                        selectedStaff={selectedStaff}
                        onSubmit={handleAssignRoleSubmit}
                        onCancel={() => setAssignModalOpen(false)}
                    />
                </ModalBasic>

            </div>
        </div>
    );
}

export default Staffs;
