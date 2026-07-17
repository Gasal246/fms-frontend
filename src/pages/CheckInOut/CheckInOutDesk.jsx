import { useState, useMemo, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Search,
    CheckCircle2,
    LogOut,
    Filter,
    Clock,
    UserCheck,
    Users,
    Building2,
    Calendar,
    ChevronDown,
    RotateCcw
} from 'lucide-react';
import moment from 'moment';
import DropdownClassic from '../../components/DropdownClassic';
import AttendanceNoteModal from '../../components/AttendanceNoteModal';
import ModalBasic from '../../components/ModalBasic';
import TenantDetail from '../tenants/components/TenantDetail';
import { useToast } from '../../context/ToastContext';

import { useDispatch, useSelector } from 'react-redux';
import { getTenants, getBasicTenantById, mapTenantToFrontend } from '../../features/tenants/tenantSlice';
import { fetchCoordinators } from '../../features/coordinators/coordinatorThunk';
import { fetchTechnicians } from '../../features/technicians/technicianThunk';
import { checkInUser, checkOutUser, fetchAttendance } from '../../features/attendance/attendanceThunk';

const TAB_TENANTS = 'tenants';
const TAB_STAFFS = 'staffs';

function CheckInOutDesk() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const toast = useToast();

    // Selectors for base users
    const { tenants } = useSelector(state => state.tenants);
    const { coordinators } = useSelector(state => state.coordinators);
    const { technicians } = useSelector(state => state.technicians);
    const { tenantRecords, staffRecords } = useSelector(state => state.attendance);
    const { selectedRole } = useSelector((state) => state.auth);

    const isCoordinator = selectedRole?.role_slug === 'ROLE_COORDINATOR';

    const [activeTab, setActiveTab] = useState(TAB_TENANTS);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilterIndex, setStatusFilterIndex] = useState(0);
    const [dateFilterIndex, setDateFilterIndex] = useState(0);

    const [noteModalOpen, setNoteModalOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [actionType, setActionType] = useState('checkIn'); // 'checkIn' | 'checkOut'

    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedTenant, setSelectedTenant] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 12;

    const filterOptions = [
        { id: 0, value: 'All Status', filterValue: 'All' },
        { id: 1, value: 'Checked In', filterValue: 'Checked In' },
        { id: 2, value: 'Checked Out', filterValue: 'Checked Out' }
    ];

    const dateOptions = [
        { id: 0, value: 'Today', filterValue: 'Today' },
        { id: 1, value: 'Yesterday', filterValue: 'Yesterday' },
        { id: 2, value: 'All History', filterValue: 'All History' }
    ];

    // Fetch base data
    useEffect(() => {
        dispatch(getTenants({ limit: 200 }));
        dispatch(fetchCoordinators({ limit: 100 }));
        dispatch(fetchTechnicians({ limit: 100 }));
    }, [dispatch]);

    // Fetch BOTH tenant and staff attendance whenever date changes
    useEffect(() => {
        const currentDateValue = dateOptions[dateFilterIndex]?.filterValue || 'Today';
        let filterDate = moment();
        if (currentDateValue === 'Yesterday') filterDate = moment().subtract(1, 'days');

        const dateStr = currentDateValue === 'All History' ? undefined : filterDate.format('YYYY-MM-DD');

        dispatch(fetchAttendance({ user_type: 'tenant', date: dateStr, limit: 500 }));
        dispatch(fetchAttendance({ user_type: 'staff', date: dateStr, limit: 500 }));
    }, [dispatch, dateFilterIndex]);

    const handleRefresh = () => {
        setSearchQuery('');
        setStatusFilterIndex(0);
        setDateFilterIndex(0);

        dispatch(getTenants({ limit: 200 }));
        dispatch(fetchCoordinators({ limit: 100 }));
        dispatch(fetchTechnicians({ limit: 100 }));

        // Fetch today's attendance directly since we reset the filter
        const dateStr = moment().format('YYYY-MM-DD');

        dispatch(fetchAttendance({ user_type: 'tenant', date: dateStr, limit: 500 }));
        dispatch(fetchAttendance({ user_type: 'staff', date: dateStr, limit: 500 }));
    };

    const handleDateFilterChange = (index) => {
        const selectedValue = dateOptions[index]?.filterValue;
        if (selectedValue === 'All History') {
            navigate(`/client/attendance?type=${activeTab === TAB_TENANTS ? 'tenant' : 'staff'}`);
        } else {
            setDateFilterIndex(index);
        }
    };

    const handleViewDetail = async (item) => {
        if (!item) return;
        const tenantId = item.id || item._id;
        setSelectedTenant(item);
        setDetailModalOpen(true);
        try {
            const fetched = await dispatch(getBasicTenantById(tenantId)).unwrap();
            setSelectedTenant({
                ...fetched,
                client: fetched.company_id ? fetched.client_name : fetched.company_name,
                company_name: fetched.company_id ? fetched.company_name : 'Own User',
                type: fetched.company_id ? 'Client' : 'Individual',
                compliance_score: item.compliance_score,
            });
        } catch (err) {
            console.error("Failed to fetch tenant details:", err);
            toast.error(typeof err === 'string' ? err : (err?.message || "Failed to fetch tenant details."));
            setDetailModalOpen(false);
        }
    };

    // Format tenants
    const formattedTenants = useMemo(() => {
        return tenants.map(t => {
            const record = tenantRecords?.find(r => r.user_id === (t._id || t.id));
            const isCheckedIn = record && !record.check_out;
            return {
                ...t,
                id: t._id || t.id,
                name: t.name || t.full_name || 'Unknown',
                avatar: t.image || t.user_image || t.avatar || null,
                phone: t.phone || 'No Phone',
                companyName: t.company_name || 'Own User',
                companyId: t.company_id || t.company?._id || t.company?.id || null,
                status: isCheckedIn ? 'Checked In' : 'Checked Out',
                lastActionTime: record ? (record.check_out || record.check_in) : t.createdAt,
                internalLogId: record?.id,
            };
        });
    }, [tenants, tenantRecords]);

    // Format staffs (Coordinators + Technicians)
    const formattedStaffs = useMemo(() => {
        const combined = [...coordinators, ...technicians];
        return combined.map(s => {
            const record = staffRecords?.find(r => r.user_id === (s._id || s.id));
            const isCheckedIn = record && !record.check_out;

            // Determine role/type label
            let roleLabel = 'Staff';
            if (coordinators.some(c => (c._id || c.id) === (s._id || s.id))) roleLabel = 'Coordinator';
            else if (technicians.some(tech => (tech._id || tech.id) === (s._id || s.id))) roleLabel = 'Technician';

            // Determine name
            let name = s.full_name || s.name || 'Unknown';
            const isTech = technicians.some(tech => (tech._id || tech.id) === (s._id || s.id));
            if (isTech) name = s.name || 'Unknown';

            return {
                ...s,
                id: s._id || s.id,
                name: name,
                avatar: s.profile_picture || s.avatar || null,
                phone: s.phone || 'No Phone',
                role: s.role?.name || s.role || roleLabel,
                site: s.site?.name || s.site || 'Main Site',
                status: isCheckedIn ? 'Checked In' : 'Checked Out',
                lastActionTime: record ? (record.check_out || record.check_in) : s.createdAt,
                totalHours: record?.total_hours ? record.total_hours.toFixed(2) : '0',
                internalLogId: record?.id,
            };
        });
    }, [coordinators, technicians, staffRecords]);

    // Stats
    const stats = useMemo(() => {
        const tIn = formattedTenants.filter(t => t.status === 'Checked In').length;
        const tOut = formattedTenants.length - tIn;
        const sIn = formattedStaffs.filter(s => s.status === 'Checked In').length;
        const sOut = formattedStaffs.length - sIn;

        return { tIn, tOut, sIn, sOut };
    }, [formattedTenants, formattedStaffs]);

    const activeData = activeTab === TAB_TENANTS ? formattedTenants : formattedStaffs;

    const filteredData = useMemo(() => {
        const currentFilterValue = filterOptions[statusFilterIndex]?.filterValue || 'All';

        let expandedData = activeData.map(item => ({ ...item, logOrigin: 'main' }));

        return expandedData.filter(item => {
            const name = item.name || '';
            const matchesSearch = (name || '').toLowerCase().includes((searchQuery || '').toLowerCase()) ||
                String(item.id).toLowerCase().includes((searchQuery || '').toLowerCase());
            const matchesStatus = currentFilterValue === 'All' ? true : item.status === currentFilterValue;
            return matchesSearch && matchesStatus;
        });
    }, [activeData, searchQuery, statusFilterIndex]);

    // Reset pagination when data dependencies change
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, searchQuery, statusFilterIndex, dateFilterIndex]);

    const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
    const paginatedData = useMemo(() => {
        const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredData.slice(startIdx, startIdx + ITEMS_PER_PAGE);
    }, [filteredData, currentPage]);

    const handleToggleStatus = (id) => {
        const item = activeData.find(x => x.id === id);
        if (!item) return;

        setSelectedUserId(id);
        setActionType(item.status === 'Checked In' ? 'checkOut' : 'checkIn');
        setNoteModalOpen(true);
    };

    const handleNoteSubmit = async (reason) => {
        if (!selectedUserId) return;

        try {
            if (actionType === 'checkOut') {
                await dispatch(checkOutUser({
                    user_id: selectedUserId,
                    user_type: activeTab === TAB_TENANTS ? 'tenant' : 'staff',
                    is_manual: true,
                    notes: reason,
                })).unwrap();
            } else {
                await dispatch(checkInUser({
                    user_id: selectedUserId,
                    user_type: activeTab === TAB_TENANTS ? 'tenant' : 'staff',
                    is_manual: true,
                    notes: reason,
                })).unwrap();
            }

            setNoteModalOpen(false);
            setSelectedUserId(null);

            // Refresh attendance
            const currentDateValue = dateOptions[dateFilterIndex]?.filterValue || 'Today';
            let filterDate = moment();
            if (currentDateValue === 'Yesterday') filterDate = moment().subtract(1, 'days');
            const dateStr = currentDateValue === 'All History' ? undefined : filterDate.format('YYYY-MM-DD');

            dispatch(fetchAttendance({ user_type: 'tenant', date: dateStr, limit: 500 }));
            dispatch(fetchAttendance({ user_type: 'staff', date: dateStr, limit: 500 }));

            toast.success(actionType === 'checkOut' ? 'Checked out successfully' : 'Checked in successfully');
        } catch (error) {
            console.error('Action failed:', error);
            toast.error(typeof error === 'string' ? error : (error?.message || 'Failed to update attendance'));
        }
    };

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 font-sans">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                {/* Header Section */}
                <div className="mb-8 hidden sm:block">
                    <h1 className="text-3xl md:text-4xl text-gray-900 dark:text-white font-extrabold tracking-tight mb-2">Check-in & Check-out Desk</h1>
                    <p className="text-base text-gray-500 dark:text-gray-400 font-medium">Monitor and manage the flow of tenants and staff members effortlessly.</p>
                </div>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {/* Stat Card 1 */}
                    <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 flex items-center justify-between transition-all hover:shadow-md">
                        <div>
                            <p className="text-[10px] sm:text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Tenants In</p>
                            <h3 className="text-xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">{stats.tIn}</h3>
                        </div>
                        <div className="w-8 h-8 sm:w-12 sm:h-12 bg-emerald-50 dark:bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                            <UserCheck className="w-6 h-6" />
                        </div>
                    </div>
                    {/* Stat Card 2 */}
                    <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 flex items-center justify-between transition-all hover:shadow-md">
                        <div>
                            <p className="text-[10px] sm:text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Tenants Out</p>
                            <h3 className="text-xl sm:text-3xl font-bold text-amber-500 dark:text-amber-400">{stats.tOut}</h3>
                        </div>
                        <div className="w-8 h-8 sm:w-12 sm:h-12 bg-amber-50 dark:bg-amber-500/10 rounded-full flex items-center justify-center text-amber-500 dark:text-amber-400">
                            <LogOut className="w-6 h-6" />
                        </div>
                    </div>
                    {/* Stat Card 3 */}
                    {!isCoordinator && (
                        <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 flex items-center justify-between transition-all hover:shadow-md">
                            <div>
                                <p className="text-[10px] sm:text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Staff In</p>
                                <h3 className="text-xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400">{stats.sIn}</h3>
                            </div>
                            <div className="w-8 h-8 sm:w-12 sm:h-12 bg-blue-50 dark:bg-blue-500/10 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
                                <Users className="w-6 h-6" />
                            </div>
                        </div>
                    )}
                    {/* Stat Card 4 */}
                    {!isCoordinator && (
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 flex items-center justify-between transition-all hover:shadow-md">
                            <div>
                                <p className="text-[10px] sm:text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Staff Out</p>
                                <h3 className="text-xl sm:text-3xl font-bold text-rose-500 dark:text-rose-400">{stats.sOut}</h3>
                            </div>
                            <div className="w-8 h-8 sm:w-12 sm:h-12 bg-rose-50 dark:bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500 dark:text-rose-400">
                                <LogOut className="w-6 h-6" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Main Control Area */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200/60 dark:border-gray-700/50 overflow-hidden">

                    {/* Navigation Tabs */}
                    <div className="border-b border-gray-200 dark:border-gray-700">
                        <nav className="flex space-x-1 px-4 py-3" aria-label="Tabs">
                            <button
                                onClick={() => setActiveTab(TAB_TENANTS)}
                                className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === TAB_TENANTS
                                    ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400'
                                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/50 dark:hover:text-gray-200'
                                    }`}
                            >
                                <Users className="w-4 h-4 mr-2" />
                                Tenants Monitoring
                            </button>
                            {!isCoordinator && (
                                <button
                                    onClick={() => setActiveTab(TAB_STAFFS)}
                                    className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === TAB_STAFFS
                                        ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400'
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/50 dark:hover:text-gray-200'
                                        }`}
                                >
                                    <UserCheck className="w-4 h-4 mr-2" />
                                    Staff Attendance
                                </button>
                            )}
                        </nav>
                    </div>

                    {/* Filters & Actions */}
                    <div className="p-5 flex flex-col md:flex-row gap-4 items-center justify-between bg-gray-50/50 dark:bg-gray-800/30">
                        <div className="relative w-full md:w-96">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="w-5 h-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder={`Search ${activeTab} by name or ID...`}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm focus:ring-violet-500 focus:border-violet-500 sm:text-sm py-2.5"
                            />
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button
                                onClick={handleRefresh}
                                className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group active:scale-95"
                                title="Refresh Data"
                            >
                                <RotateCcw size={18} className="text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 transition-colors" />
                            </button>

                            <div className="flex z-20 items-center bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm pr-1 py-1">
                                <div className="pl-3 pr-2 hidden sm:block">
                                    <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                                </div>
                                <DropdownClassic
                                    options={filterOptions}
                                    selected={statusFilterIndex}
                                    setSelected={setStatusFilterIndex}
                                />
                            </div>

                            <div className="flex z-20 items-center bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm pr-1 py-1">
                                <div className="pl-3 pr-2 hidden sm:block">
                                    <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                                </div>
                                <DropdownClassic
                                    options={dateOptions}
                                    selected={dateFilterIndex}
                                    setSelected={handleDateFilterChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Table View */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-800/80">
                                <tr>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        ID / Person
                                    </th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        {activeTab === TAB_TENANTS ? 'Company Name' : 'Role / Site'}
                                    </th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Current Status
                                    </th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Last Activity
                                    </th>
                                    {activeTab === TAB_STAFFS && (
                                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Total Hours (Today)
                                        </th>
                                    )}
                                    <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Quick Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {paginatedData.map((item, idx) => {
                                    const inStatus = item.status === 'Checked In';
                                    const rowKey = `${item.id}-${item.internalLogId || 'main'}-${idx}`;
                                    return (
                                        <tr key={rowKey} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors group">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10">
                                                        {item.avatar ? (
                                                            <img className="h-10 w-10 rounded-full object-cover shadow-sm border border-gray-100 dark:border-gray-700" src={item.avatar} alt={item.name} />
                                                        ) : (
                                                            <div className="h-10 w-10 rounded-full flex items-center justify-center bg-violet-100 dark:bg-violet-500/20 border border-gray-100 dark:border-gray-700 shadow-sm">
                                                                <span className="text-sm font-bold text-violet-600 dark:text-violet-400 select-none">
                                                                    {item.name?.charAt(0).toUpperCase() || '?'}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="ml-4">
                                                        {activeTab === TAB_TENANTS ? (
                                                            <button 
                                                                onClick={() => handleViewDetail(item)}
                                                                className="text-sm font-bold text-gray-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-400 transition-colors text-left truncate max-w-[200px]"
                                                            >
                                                                {item.name}
                                                            </button>
                                                        ) : (
                                                            <div className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[200px]">
                                                                {item.name}
                                                            </div>
                                                        )}
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                                            {item.phone}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold">
                                                    {activeTab === TAB_TENANTS ? (
                                                        item.companyName === 'Own User' ? (
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-500/20">
                                                                Own User
                                                            </span>
                                                        ) : (
                                                            <Link
                                                                to={`/client/companies/${item.companyId}`}
                                                                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 hover:text-indigo-800 hover:border-indigo-300 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20 dark:hover:bg-indigo-500/20 transition-colors"
                                                            >
                                                                {item.companyName}
                                                            </Link>
                                                        )
                                                    ) : (
                                                        <span className="text-gray-900 dark:text-white">{item.role}</span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 flex items-center">
                                                    <Building2 className="w-3 h-3 mr-1 inline" />
                                                    {activeTab === TAB_TENANTS ? 'Tenant' : item.site}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${inStatus
                                                    ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                                                    : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                                                    }`}>
                                                    <span className={`w-2 h-2 rounded-full mr-2 ${inStatus ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900 dark:text-white font-medium flex items-center">
                                                    <Clock className="w-4 h-4 mr-2 text-gray-400" />
                                                    {moment(item.lastActionTime).format('hh:mm A')}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 ml-6">
                                                    {moment(item.lastActionTime).format('MMM D, YYYY')}
                                                </div>
                                            </td>
                                            {activeTab === TAB_STAFFS && (
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                                                        {item.totalHours} hrs
                                                    </span>
                                                </td>
                                            )}
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                {item.logOrigin === 'history' ? (
                                                    <span className="text-xs text-gray-400 font-normal italic">Historical log</span>
                                                ) : (
                                                    <button
                                                        onClick={() => handleToggleStatus(item.id)}
                                                        disabled={dateFilterIndex !== 0}
                                                        className={`inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm ${dateFilterIndex !== 0
                                                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed dark:bg-gray-800 dark:border-gray-700 dark:text-gray-500 shadow-none'
                                                            : inStatus
                                                                ? 'bg-white dark:bg-gray-800 text-amber-600 dark:text-amber-400 border border-gray-200 dark:border-gray-600 hover:bg-amber-50 dark:hover:bg-amber-500/10 hover:border-amber-300 dark:hover:border-amber-500/50'
                                                                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-500/20'
                                                            }`}
                                                    >
                                                        {inStatus ? (
                                                            <>
                                                                <LogOut className="w-4 h-4 mr-2" />
                                                                Force Check Out
                                                            </>
                                                        ) : (
                                                            <>
                                                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                                                Check In Now
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {filteredData.length === 0 && (
                                    <tr>
                                        <td colSpan={activeTab === TAB_STAFFS ? 6 : 5} className="px-6 py-12 text-center">
                                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                                                <Search className="w-6 h-6 text-gray-400" />
                                            </div>
                                            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-1">No results found</h3>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">We couldn't find anything matching your search.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {/* Pagination Footer */}
                    {totalPages > 1 && (
                        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                Showing <span className="font-semibold text-gray-900 dark:text-white">{((currentPage - 1) * ITEMS_PER_PAGE) + 1}</span> to <span className="font-semibold text-gray-900 dark:text-white">{Math.min(currentPage * ITEMS_PER_PAGE, filteredData.length)}</span> of <span className="font-semibold text-gray-900 dark:text-white">{filteredData.length}</span> results
                            </div>
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors shadow-sm ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-800 dark:text-gray-600 border border-transparent' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600'}`}
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors shadow-sm ${currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-800 dark:text-gray-600 border border-transparent' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600'}`}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Attendance Note Modal */}
            <AttendanceNoteModal
                isOpen={noteModalOpen}
                onClose={() => {
                    setNoteModalOpen(false);
                    setSelectedUserId(null);
                }}
                onSubmit={handleNoteSubmit}
                title={actionType === 'checkIn' ? 'Reason for Manual Check-In' : 'Reason for Manual Check-Out'}
                actionLabel={actionType === 'checkIn' ? 'Check In' : 'Check Out'}
            />

            {/* Tenant Detail Modal */}
            <ModalBasic
                modalOpen={detailModalOpen}
                setModalOpen={(val) => {
                    setDetailModalOpen(val);
                    if (!val) setSelectedTenant(null);
                }}
                title="Tenant Profile"
            >
                <TenantDetail
                    tenant={selectedTenant}
                    onStatusChange={() => {
                        handleRefresh();
                    }}
                />
            </ModalBasic>
        </div>
    );
}

export default CheckInOutDesk;
