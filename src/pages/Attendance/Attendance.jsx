import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAttendance, fetchUserSummary } from '../../features/attendance/attendanceThunk';
import { clearUserSummary } from '../../features/attendance/attendanceSlice';
import AttendanceTable from './components/AttendanceTable';
import AttendanceSummaryModal from './components/AttendanceSummaryModal';
import ModalBasic from '../../components/ModalBasic';
import DropdownClassic from '../../components/DropdownClassic';
import { Search, RotateCcw, Calendar as CalendarIcon, Filter, Info } from 'lucide-react';
import { Calendar } from '../../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/popover';
import { format, parseISO } from 'date-fns';
import { getTenants } from '../../features/tenants/tenantThunk';
import { fetchCoordinators } from '../../features/coordinators/coordinatorThunk';
import { fetchTechnicians } from '../../features/technicians/technicianThunk';

const statusOptions = [
    { id: 0, value: 'All Status', filterValue: 'all' },
    { id: 1, value: 'Present', filterValue: 'present' },
    { id: 2, value: 'Absent', filterValue: 'absent' }
];

function Attendance() {
    const dispatch = useDispatch();
    const { records, total, loading } = useSelector((state) => state.attendance);
    const { tenants } = useSelector((state) => state.tenants);
    const { coordinators } = useSelector((state) => state.coordinators);
    const { technicians } = useSelector((state) => state.technicians);

    const { selectedRole } = useSelector((state) => state.auth);

    // URL Params
    const [searchParams] = useSearchParams();
    const isCoordinator = selectedRole?.role_slug === 'ROLE_COORDINATOR';
    let userTypeParam = searchParams.get('type') || 'staff';
    
    // Force tenant view for coordinators
    if (isCoordinator && userTypeParam === 'staff') {
        userTypeParam = 'tenant';
    }

    // Filters state
    const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
    const [statusFilter, setStatusFilter] = useState('all');

    const statusFilterIndex = statusOptions.findIndex(o => o.filterValue === statusFilter);

    // Modal state
    const [summaryModalOpen, setSummaryModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [notesModalOpen, setNotesModalOpen] = useState(false);
    const [activeNotes, setActiveNotes] = useState('');

    const fetchData = useCallback(() => {
        const params = {
            user_type: userTypeParam,
            date: dateFilter,
            page: 1,
            limit: 100, // Or implement pagination
        };

        if (statusFilter !== 'all') {
            params.status = statusFilter;
        }

        dispatch(fetchAttendance(params));
    }, [dispatch, dateFilter, statusFilter, userTypeParam]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        dispatch(getTenants({ limit: 100 }));
        dispatch(fetchCoordinators({ limit: 100 }));
        dispatch(fetchTechnicians({ limit: 100 }));
    }, [dispatch]);

    const enrichedRecords = records.map(record => {
        let user_name = record.user_id;
        let user_type_label = userTypeParam;

        if (userTypeParam === 'tenant') {
            const t = tenants.find(t => (t._id || t.id) === record.user_id);
            if (t) user_name = t.name || t.full_name;
        } else {
            // Check both coordinators and technicians for "staff" type
            const c = coordinators.find(c => (c._id || c.id) === record.user_id);
            if (c) {
                user_name = c.full_name || c.name;
            } else {
                const tech = technicians.find(tech => (tech._id || tech.id) === record.user_id);
                if (tech) user_name = tech.name;
            }
        }

        return {
            ...record,
            user_name,
            user_type_label
        };
    });

    const handleClearFilters = () => {
        setDateFilter(new Date().toISOString().split('T')[0]);
        setStatusFilter('all');
    };

    const handleRowClick = (record) => {
        setSelectedUser(record);
        dispatch(fetchUserSummary({ user_id: record.user_id, date: dateFilter }));
        setSummaryModalOpen(true);
    };

    const handleCloseModal = () => {
        setSummaryModalOpen(false);
        setSelectedUser(null);
        dispatch(clearUserSummary());
    };

    const isFiltered = statusFilter !== 'all' || dateFilter !== new Date().toISOString().split('T')[0];

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 font-sans">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                <main className="grow">
                    <div className="w-full">
                        {/* Page Header */}
                        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold capitalize">{userTypeParam} Attendance</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Monitor {userTypeParam} check-in and check-out records</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={fetchData}
                                    className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group active:scale-95"
                                    title="Refresh Data"
                                >
                                    <RotateCcw size={18} className={`text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 transition-colors ${loading ? 'animate-spin' : ''}`} />
                                </button>
                            </div>
                        </div>

                        {/* Filter Bar */}
                        <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center w-full mb-6 py-4 px-4 bg-white dark:bg-[#111c2e] border border-gray-100 dark:border-gray-800/40 rounded-2xl shadow-sm transition-all duration-300">
                            <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
                                {/* Date Filter */}
                                <div className="flex z-20 items-center bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm pr-1 py-1 w-full sm:w-64">
                                    <div className="pl-3 pr-2 hidden sm:block">
                                        <CalendarIcon className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                                    </div>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <button className="w-full text-left py-1.5 px-3 bg-transparent border-none text-sm font-medium text-gray-700 dark:text-gray-300 focus:ring-0 cursor-pointer outline-none truncate">
                                                {format(parseISO(dateFilter), "dd-MM-yyyy")}
                                            </button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 shadow-lg rounded-xl" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={parseISO(dateFilter)}
                                                onSelect={(date) => {
                                                    if (date) {
                                                        const offsetDate = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
                                                        setDateFilter(offsetDate.toISOString().split('T')[0]);
                                                    }
                                                }}
                                                defaultMonth={parseISO(dateFilter)}
                                                disabled={(date) => date > new Date()}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                {/* Status Filter */}
                                <div className="flex z-20 items-center bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm pr-1 py-1 w-full sm:w-56">
                                    <div className="pl-3 pr-2 hidden sm:block">
                                        <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                                    </div>
                                    <DropdownClassic
                                        options={statusOptions}
                                        selected={statusFilterIndex === -1 ? 0 : statusFilterIndex}
                                        setSelected={(idx) => setStatusFilter(statusOptions[idx].filterValue)}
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
                                <AttendanceTable
                                    records={enrichedRecords}
                                    isLoading={loading}
                                    onRowClick={handleRowClick}
                                    onManualClick={(notes) => {
                                        setActiveNotes(notes);
                                        setNotesModalOpen(true);
                                    }}
                                />
                            </div>

                            {/* Data Count */}
                            <div className="mt-4 px-2 flex items-center justify-between">
                                <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                                    Showing <span className="text-gray-900 dark:text-gray-100 font-bold px-1">{records.length}</span> records
                                </span>
                            </div>
                        </div>
                    </div>
                </main>

                <ModalBasic id="attendance-summary-modal" modalOpen={summaryModalOpen} setModalOpen={handleCloseModal} title="Attendance Summary">
                    <AttendanceSummaryModal
                        date={dateFilter}
                    />
                </ModalBasic>

                <ModalBasic id="attendance-notes-modal" modalOpen={notesModalOpen} setModalOpen={setNotesModalOpen} title="Manual Entry Reason">
                    <div className="px-5 py-6">
                        <div className="flex items-start gap-3.5 p-4 rounded-xl bg-amber-50/50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/20 shadow-sm animate-fade-in">
                            <div className="p-1.5 bg-amber-100 dark:bg-amber-500/10 rounded-lg text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                                <Info size={16} />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-amber-800 dark:text-amber-400 mb-1">Manual Attendance Note</h4>
                                <p className="text-sm text-amber-700 dark:text-amber-500/80 font-medium whitespace-pre-line leading-relaxed">
                                    {activeNotes}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800/80 flex justify-end">
                        <button
                            onClick={() => setNotesModalOpen(false)}
                            className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300 text-sm font-medium"
                        >
                            Close
                        </button>
                    </div>
                </ModalBasic>
            </div>
        </div>
    );
}

export default Attendance;
