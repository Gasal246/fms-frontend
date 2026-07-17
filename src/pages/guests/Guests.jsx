import { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    UserCheck, Plus, Search, X, RefreshCw, Eye, Clock, LogIn, LogOut,
    AlertCircle, Loader2, Check, Calendar, MapPin, User, Info
} from 'lucide-react';
import ModalBasic from '../../components/ModalBasic';
import DropdownClassic from '../../components/DropdownClassic';
import PaginationClassic from '../../components/PaginationClassic';
import SingleDatePicker from '../../components/SingleDatePicker';
import moment from 'moment';
import { useToast } from '../../context/ToastContext';
import DateTimePicker from '../../components/DateTimePicker';

import { fetchGuests, createGuest, editGuest } from '../../features/guests/guestThunk';
import { fetchCamps } from '../../features/camps/campThunk';
import { fetchZones } from '../../features/zones/zoneThunk';
import { fetchCoordinators } from '../../features/coordinators/coordinatorThunk';
import { getTenants } from '../../features/tenants/tenantThunk';

const PURPOSES = ['Site Inspection', 'Contractor Meeting', 'Equipment Delivery', 'Safety Audit', 'Vendor Presentation', 'Family Visit', 'Compliance Review', 'IT Maintenance', 'Other'];

const EMPTY_FORM = {
    Guest_name: '',
    Purpose: '',
    Camp_id: '',
    Zone_id: '',
    Hosted_by: '',
    Entry_time: '',
    Expected_exit_time: '',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getGuestStatus(guest) {
    if (!guest.Entry_time) return 'Pending';
    if (guest.Entry_time && !guest.Exit_time) return 'On Site';
    return 'Checked Out';
}

function getStatusBadge(status) {
    switch (status) {
        case 'On Site':
            return 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
        case 'Checked Out':
            return 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400';
        case 'Pending':
            return 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400';
        default:
            return 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400';
    }
}

// ─── Main Component ──────────────────────────────────────────────────────────
function Guests() {
    const dispatch = useDispatch();
    const toast = useToast();
    
    // Select selectors
    const { userId, selectedRole } = useSelector((state) => state.auth);
    const reduxGuests = useSelector((state) => state.guests.guests) || [];
    const reduxCamps = useSelector((state) => state.camps.camps) || [];
    const reduxZones = useSelector((state) => state.zones.zones) || [];
    const reduxCoordinators = useSelector((state) => state.coordinators.coordinators) || [];
    const reduxTenants = useSelector((state) => state.tenants.tenants) || [];

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [campFilter, setCampFilter] = useState('');
    const [dateFilterType, setDateFilterType] = useState('today');
    const [customDateValue, setCustomDateValue] = useState(moment().format('YYYY-MM-DD'));
    const [currentPage, setCurrentPage] = useState(1);
    const limit = 10;

    const dateFilter = useMemo(() => {
        if (dateFilterType === 'today') return moment().format('YYYY-MM-DD');
        if (dateFilterType === 'yesterday') return moment().subtract(1, 'day').format('YYYY-MM-DD');
        if (dateFilterType === 'custom') return customDateValue;
        return '';
    }, [dateFilterType, customDateValue]);

    // Modals
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedGuest, setSelectedGuest] = useState(null);
    const [form, setForm] = useState({ ...EMPTY_FORM });
    const [formError, setFormError] = useState('');
    const [customPurpose, setCustomPurpose] = useState('');
    const [hostSearch, setHostSearch] = useState('');

    // Fetch lookup lists and guests on mount
    useEffect(() => {
        dispatch(fetchGuests({ limit: 1000 }));
        dispatch(fetchCamps({ limit: 200 }));
        dispatch(fetchZones({ limit: 200 }));
        dispatch(fetchCoordinators({ limit: 200 }));
        dispatch(getTenants({ limit: 200 }));
    }, [dispatch]);

    // Map lookups to dropdown structures
    const campOptions = useMemo(() => {
        return reduxCamps.map(c => ({ id: c._id || c.id, value: c.camp_name || c.name || 'Unknown Camp' }));
    }, [reduxCamps]);

    const zoneOptions = useMemo(() => {
        let list = reduxZones || [];
        return list.map(z => ({ id: z._id || z.id, value: z.zone_name || z.name || 'Unknown Zone' }));
    }, [reduxZones]);

    const combinedHosts = useMemo(() => {
        const coords = reduxCoordinators.map(c => ({
            id: c._id || c.id,
            name: c.full_name || c.name || 'Unknown',
            role: 'Coordinator',
            phone: c.phone || ''
        }));
        const tenants = reduxTenants.map(t => ({
            id: t._id || t.id,
            name: t.name || 'Unknown',
            role: 'Tenant',
            phone: t.phone || ''
        }));
        return [...coords, ...tenants];
    }, [reduxCoordinators, reduxTenants]);

    const hostOptions = useMemo(() => {
        const query = hostSearch.trim().toLowerCase();
        // Only allow Tenant role in the form dropdown selection
        const onlyTenants = combinedHosts.filter(h => h.role === 'Tenant');

        if (!query) {
            // Show only first 5 tenants by default
            const initialList = onlyTenants.slice(0, 5).map(h => ({
                id: h.id,
                value: h.name,
                phone: h.phone
            }));
            return [{ id: '', value: '— Select Host —' }, ...initialList];
        }
        const filtered = onlyTenants.filter(h =>
            h.name.toLowerCase().includes(query) ||
            (h.phone && h.phone.toString().toLowerCase().includes(query))
        );
        return filtered.map(h => ({
            id: h.id,
            value: h.name,
            phone: h.phone
        }));
    }, [combinedHosts, hostSearch]);

    const resolvedSelectedGuest = useMemo(() => {
        if (!selectedGuest) return null;
        const gCampId = typeof selectedGuest.Camp_id === 'object' ? selectedGuest.Camp_id?._id || selectedGuest.Camp_id?.id : selectedGuest.Camp_id;
        const campObj = reduxCamps.find(c => String(c._id || c.id) === String(gCampId));
        const campName = campObj?.camp_name || campObj?.name || selectedGuest.Camp_name || '—';

        const gZoneId = typeof selectedGuest.Zone_id === 'object' ? selectedGuest.Zone_id?._id || selectedGuest.Zone_id?.id : selectedGuest.Zone_id;
        const zoneObj = reduxZones.find(z => String(z._id || z.id) === String(gZoneId));
        const zoneName = zoneObj?.zone_name || zoneObj?.name || selectedGuest.Zone_name || '—';

        const hostObj = combinedHosts.find(h => String(h.id) === String(selectedGuest.Hosted_by));
        const hostName = hostObj?.name || selectedGuest.Hosted_by_name || '—';
        const hostRole = hostObj?.role || (selectedGuest.Hosted_by_role || (selectedGuest.Hosted_by_model === 'coordinator' ? 'Coordinator' : (selectedGuest.Hosted_by_model === 'user_register' ? 'Tenant' : 'N/A')));

        return {
            ...selectedGuest,
            Camp_name: campName,
            Zone_name: zoneName,
            Hosted_by_name: hostName,
            Hosted_by_model: hostRole
        };
    }, [selectedGuest, reduxCamps, reduxZones, combinedHosts]);

    // Filtered guests
    const filteredGuests = useMemo(() => {
        let result = [...reduxGuests];
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(g =>
                g.Guest_name?.toLowerCase().includes(q) ||
                g.Purpose?.toLowerCase().includes(q) ||
                g.Hosted_by_name?.toLowerCase().includes(q) ||
                g.Camp_name?.toLowerCase().includes(q)
            );
        }
        if (statusFilter) {
            result = result.filter(g => getGuestStatus(g) === statusFilter);
        }
        if (campFilter) {
            result = result.filter(g => {
                const campId = typeof g.Camp_id === 'object' ? g.Camp_id?._id || g.Camp_id?.id : g.Camp_id;
                return String(campId) === String(campFilter);
            });
        }
        if (dateFilter) {
            result = result.filter(g => {
                if (!g.Entry_time) return false;
                return moment.utc(g.Entry_time).format('YYYY-MM-DD') === dateFilter;
            });
        }
        return result;
    }, [reduxGuests, searchQuery, statusFilter, campFilter, dateFilter]);

    // Paginated
    const paginatedGuests = useMemo(() => {
        const start = (currentPage - 1) * limit;
        return filteredGuests.slice(start, start + limit);
    }, [filteredGuests, currentPage]);

    const handleSearchChange = (v) => { setSearchQuery(v); setCurrentPage(1); };
    const handleStatusFilterChange = (v) => { setStatusFilter(v); setCurrentPage(1); };
    const handleCampFilterChange = (v) => { setCampFilter(v); setCurrentPage(1); };
    const handleDateFilterTypeChange = (v) => { setDateFilterType(v); setCurrentPage(1); };
    const handleCustomDateChange = (v) => { setCustomDateValue(v); setCurrentPage(1); };

    // Stats
    const totalOnSite = reduxGuests.filter(g => getGuestStatus(g) === 'On Site').length;
    const totalCheckedOut = reduxGuests.filter(g => getGuestStatus(g) === 'Checked Out').length;
    const totalToday = reduxGuests.filter(g => {
        if (!g.Entry_time) return false;
        return moment.utc(g.Entry_time).format('YYYY-MM-DD') === moment().format('YYYY-MM-DD');
    }).length;

    const handleFormCampChange = (campId) => {
        setForm(f => ({ ...f, Camp_id: campId, Zone_id: '' }));
        if (campId) {
            dispatch(fetchZones({ camp_id: campId, limit: 200 }));
        } else {
            dispatch(fetchZones({ limit: 200 }));
        }
    };

    // Create guest
    const handleCreate = async () => {
        const finalPurpose = form.Purpose === 'Other' ? customPurpose : form.Purpose;
        if (!form.Guest_name || !finalPurpose || !form.Camp_id || !form.Hosted_by) {
            setFormError('Guest name, purpose, camp, and host are required.');
            return;
        }
        setFormError('');
        const hostObj = combinedHosts.find(h => h.id === form.Hosted_by);
        const payload = {
            Camp_id: form.Camp_id,
            Zone_id: form.Zone_id || null,
            Client_id: '6830a1b2c3d4e5f6a7b80201', // Standard Client ID placeholder
            Guest_name: form.Guest_name,
            Purpose: finalPurpose,
            Hosted_by: form.Hosted_by,
            Hosted_by_model: hostObj?.role === 'Coordinator' ? 'coordinator' : 'user_register',
            Created_by: userId || '6830a1b2c3d4e5f6a7b80501',
            Created_by_model: selectedRole?.role_slug === 'coordinator' ? 'coordinator' : 'coordinator',
            Entry_time: form.Entry_time ? form.Entry_time : new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString(),
            Expected_exit_time: form.Expected_exit_time ? form.Expected_exit_time : null,
            Exit_time: null,
            status: 'Checked-In'
        };

        try {
            await dispatch(createGuest(payload)).unwrap();
            toast.success('Guest registered successfully');
            setForm({ ...EMPTY_FORM });
            setCustomPurpose('');
            setAddModalOpen(false);
        } catch (err) {
            const msg = typeof err === 'string' ? err : (err?.message || 'Failed to register guest.');
            setFormError(msg);
            toast.error(msg);
        }
    };

    // View detail
    const handleViewDetail = (guest) => {
        setSelectedGuest(guest);
        setDetailModalOpen(true);
    };

    // Quick check-out
    const handleCheckOut = async (guestId) => {
        try {
            await dispatch(editGuest({
                id: guestId,
                data: {
                    Exit_time: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString(),
                    status: 'Checked-Out'
                }
            })).unwrap();
            toast.success('Guest checked out successfully');
        } catch (err) {
            console.error("Failed to check out guest:", err);
            toast.error(err?.message || 'Failed to check out guest.');
        }
    };

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                {/* ── Page Header ──────────────────────────────────────────── */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                                <UserCheck size={20} className="text-violet-500" />
                            </div>
                            <div>
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Guest Management</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                                    Track and manage all guest entries across camp sites
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            id="add-guest-btn"
                            onClick={() => { setForm({ ...EMPTY_FORM }); setCustomPurpose(''); setFormError(''); setHostSearch(''); dispatch(fetchZones({ limit: 200 })); setAddModalOpen(true); }}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <Plus size={16} />
                            Register Guest
                        </button>
                    </div>
                </div>

                {/* ── Summary Cards ──────────────────────────────────────── */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                <LogIn size={18} className="text-emerald-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Currently On Site</p>
                                <p className="text-2xl font-black text-gray-900 dark:text-white">{totalOnSite}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gray-500/10 flex items-center justify-center">
                                <LogOut size={18} className="text-gray-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Checked Out</p>
                                <p className="text-2xl font-black text-gray-900 dark:text-white">{totalCheckedOut}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                                <Calendar size={18} className="text-violet-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Visits Today</p>
                                <p className="text-2xl font-black text-gray-900 dark:text-white">{totalToday}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Filter Bar ───────────────────────────────────────────── */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <div className="relative flex-1">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            id="guest-search"
                            type="text"
                            placeholder="Search guests…"
                            value={searchQuery}
                            onChange={e => handleSearchChange(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                        />
                        {searchQuery && (
                            <button onClick={() => handleSearchChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    <DropdownClassic
                        options={[
                            { id: '', value: 'All Status' },
                            { id: 'On Site', value: 'On Site' },
                            { id: 'Checked Out', value: 'Checked Out' },
                            { id: 'Pending', value: 'Pending' },
                        ]}
                        selected={statusFilter}
                        setSelected={handleStatusFilterChange}
                    />
                    <DropdownClassic
                        options={[
                            { id: '', value: 'All Camps' },
                            ...campOptions,
                        ]}
                        selected={campFilter}
                        setSelected={handleCampFilterChange}
                    />
                    <DropdownClassic
                        options={[
                            { id: 'today', value: 'Today' },
                            { id: 'yesterday', value: 'Yesterday' },
                            { id: 'custom', value: 'Custom Date' },
                            { id: 'all', value: 'All Dates' }
                        ]}
                        selected={dateFilterType}
                        setSelected={handleDateFilterTypeChange}
                    />
                    {dateFilterType === 'custom' && (
                        <SingleDatePicker
                            date={customDateValue}
                            setDate={handleCustomDateChange}
                            placeholder="Select Date"
                            className="w-full sm:w-auto"
                        />
                    )}
                    <button
                        onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('');
                            setCampFilter('');
                            setDateFilterType('today');
                            setCustomDateValue(moment().format('YYYY-MM-DD'));
                            setCurrentPage(1);
                        }}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        <RefreshCw size={14} />
                        Reset
                    </button>
                </div>

                {/* ── Table ────────────────────────────────────────────────── */}
                {paginatedGuests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-gray-400 dark:text-gray-500">
                        <UserCheck size={40} className="mb-3 opacity-40" />
                        <p className="text-base font-medium">No guests found</p>
                        <p className="text-sm mt-1">Register a guest to get started</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 dark:border-gray-700/50">
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Guest</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Purpose</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Camp / Zone</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Hosted By</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Entry</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Exit</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedGuests.map((guest, i) => {
                                        const status = getGuestStatus(guest);
                                        
                                        // Resolve Camp Name dynamically
                                        const gCampId = typeof guest.Camp_id === 'object' ? guest.Camp_id?._id || guest.Camp_id?.id : guest.Camp_id;
                                        const campObj = reduxCamps.find(c => String(c._id || c.id) === String(gCampId));
                                        const campName = campObj?.camp_name || campObj?.name || guest.Camp_name || '—';
                                        
                                        // Resolve Zone Name dynamically
                                        const gZoneId = typeof guest.Zone_id === 'object' ? guest.Zone_id?._id || guest.Zone_id?.id : guest.Zone_id;
                                        const zoneObj = reduxZones.find(z => String(z._id || z.id) === String(gZoneId));
                                        const zoneName = zoneObj?.zone_name || zoneObj?.name || guest.Zone_name || '';

                                        // Resolve Hosted By dynamically
                                        const hostObj = combinedHosts.find(h => String(h.id) === String(guest.Hosted_by));
                                        const hostName = hostObj?.name || guest.Hosted_by_name || '—';
                                        const hostRole = hostObj?.role || (guest.Hosted_by_role || (guest.Hosted_by_model === 'coordinator' ? 'Coordinator' : (guest.Hosted_by_model === 'user_register' ? 'Tenant' : '')));

                                        return (
                                            <tr
                                                key={guest._id}
                                                className={`border-b border-gray-50 dark:border-gray-700/30 transition-colors hover:bg-gray-50/50 dark:hover:bg-gray-700/20 ${i === paginatedGuests.length - 1 ? 'border-b-0' : ''}`}
                                            >
                                                {/* Guest Name */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-xl bg-violet-500/10 flex items-center justify-center shrink-0">
                                                            <User size={15} className="text-violet-500" />
                                                        </div>
                                                        <div>
                                                            <button
                                                                onClick={() => handleViewDetail(guest)}
                                                                className="font-semibold text-gray-800 dark:text-gray-100 text-sm hover:text-violet-600 dark:hover:text-violet-400 transition-colors text-left"
                                                            >
                                                                {guest.Guest_name}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </td>
                                                {/* Purpose */}
                                                <td className="px-5 py-4">
                                                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-medium">
                                                        {guest.Purpose}
                                                    </span>
                                                </td>
                                                {/* Camp / Zone */}
                                                <td className="px-5 py-4">
                                                    <div className="text-gray-700 dark:text-gray-300 text-sm">{campName}</div>
                                                    {zoneName && <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{zoneName}</div>}
                                                </td>
                                                {/* Hosted By */}
                                                <td className="px-5 py-4">
                                                    {hostName !== '—' ? (
                                                        <div>
                                                            <div className="text-gray-700 dark:text-gray-300 text-sm font-medium">{hostName}</div>
                                                            {hostRole && (
                                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold mt-0.5 ${
                                                                    hostRole === 'Coordinator'
                                                                        ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400'
                                                                        : 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                                                }`}>
                                                                    {hostRole}
                                                                </span>
                                                            )}
                                                        </div>
                                                    ) : '—'}
                                                </td>
                                                {/* Entry */}
                                                <td className="px-5 py-4 text-gray-600 dark:text-gray-300 text-sm">
                                                    {guest.Entry_time ? moment.utc(guest.Entry_time).format('DD MMM, hh:mm A') : '—'}
                                                </td>
                                                {/* Exit */}
                                                <td className="px-5 py-4 text-gray-600 dark:text-gray-300 text-sm">
                                                    {guest.Exit_time ? moment.utc(guest.Exit_time).format('DD MMM, hh:mm A') : '—'}
                                                </td>
                                                {/* Status */}
                                                <td className="px-5 py-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadge(status)}`}>
                                                        {status === 'On Site' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                                                        {status}
                                                    </span>
                                                </td>
                                                {/* Actions */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-1.5">
                                                        <button
                                                            onClick={() => handleViewDetail(guest)}
                                                            title="View Details"
                                                            className="p-1.5 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-500/10 text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                                                        >
                                                            <Eye size={14} />
                                                        </button>
                                                        {status === 'On Site' && (
                                                            <button
                                                                onClick={() => handleCheckOut(guest._id)}
                                                                title="Check Out"
                                                                className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-500/10 text-gray-500 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                                                            >
                                                                <LogOut size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ── Pagination ───────────────────────────────────────────── */}
                {filteredGuests.length > limit && (
                    <div className="mt-8 py-6 border-t border-gray-100 dark:border-gray-800">
                        <PaginationClassic
                            totalItems={filteredGuests.length}
                            itemsPerPage={limit}
                            currentPage={currentPage}
                            onPageChange={setCurrentPage}
                        />
                    </div>
                )}
            </div>

            {/* ═══ MODAL: Register Guest ═══════════════════════════════════════ */}
            <ModalBasic id="add-guest-modal" modalOpen={addModalOpen} setModalOpen={setAddModalOpen} title="Register New Guest">
                <div className="px-5 py-5 space-y-4">
                    {formError && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium">
                            <AlertCircle size={14} className="shrink-0" />
                            {formError}
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                            Guest Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={form.Guest_name}
                            onChange={e => setForm(f => ({ ...f, Guest_name: e.target.value }))}
                            placeholder="e.g. Abdullah Al-Faisal"
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                            Purpose <span className="text-rose-500">*</span>
                        </label>
                        <DropdownClassic
                            options={[
                                { id: '', value: '— Select Purpose —' },
                                ...PURPOSES.map(p => ({ id: p, value: p })),
                            ]}
                            selected={form.Purpose}
                            setSelected={(val) => setForm(f => ({ ...f, Purpose: val }))}
                        />
                    </div>

                    {form.Purpose === 'Other' && (
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                                Specify Custom Purpose <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={customPurpose}
                                onChange={e => setCustomPurpose(e.target.value)}
                                placeholder="Enter custom purpose"
                                className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition-all"
                            />
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                                Camp <span className="text-rose-500">*</span>
                            </label>
                            <DropdownClassic
                                options={[
                                    { id: '', value: '— Select Camp —' },
                                    ...campOptions,
                                ]}
                                selected={form.Camp_id}
                                setSelected={handleFormCampChange}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                                Zone
                            </label>
                            <DropdownClassic
                                options={[
                                    { id: '', value: '— Select Zone —' },
                                    ...zoneOptions,
                                ]}
                                selected={form.Zone_id}
                                setSelected={(val) => setForm(f => ({ ...f, Zone_id: val }))}
                                disabled={!form.Camp_id}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                            Hosted By <span className="text-rose-500">*</span>
                        </label>
                        <DropdownClassic
                            options={hostOptions}
                            selected={form.Hosted_by}
                            setSelected={(val) => setForm(f => ({ ...f, Hosted_by: val }))}
                            hasSearch={true}
                            onSearchChange={setHostSearch}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                                Entry Time
                            </label>
                            <DateTimePicker
                                value={form.Entry_time}
                                onChange={(val) => setForm(f => ({ ...f, Entry_time: val }))}
                                placeholder="Select entry date & time"
                                side="top"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                                Expected Exit Time
                            </label>
                            <DateTimePicker
                                value={form.Expected_exit_time}
                                onChange={(val) => setForm(f => ({ ...f, Expected_exit_time: val }))}
                                placeholder="Select expected exit date & time"
                                side="top"
                            />
                        </div>
                    </div>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setAddModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button onClick={handleCreate} className="btn bg-violet-500 hover:bg-violet-600 text-white text-sm shadow-lg shadow-violet-500/20">
                        <Check size={14} className="mr-1" /> Register Guest
                    </button>
                </div>
            </ModalBasic>

            {/* ═══ MODAL: Guest Detail ═══════════════════════════════════════ */}
            <ModalBasic id="guest-detail-modal" modalOpen={detailModalOpen} setModalOpen={setDetailModalOpen} title="Guest Details">
                {resolvedSelectedGuest && (
                    <>
                        <div className="px-5 py-5 space-y-5">
                            {/* Header */}
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                                    <User size={28} className="text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">{resolvedSelectedGuest.Guest_name}</h3>
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold mt-1 ${getStatusBadge(getGuestStatus(resolvedSelectedGuest))}`}>
                                        {getGuestStatus(resolvedSelectedGuest) === 'On Site' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                                        {getGuestStatus(resolvedSelectedGuest)}
                                    </span>
                                </div>
                            </div>

                            {/* Detail Grid */}
                            <div className="grid grid-cols-2 gap-4">
                                <DetailItem icon={Info} label="Purpose" value={resolvedSelectedGuest.Purpose} />
                                <DetailItem icon={MapPin} label="Camp" value={resolvedSelectedGuest.Camp_name} />
                                <DetailItem icon={MapPin} label="Zone" value={resolvedSelectedGuest.Zone_name || '—'} />
                                <DetailItem icon={User} label="Hosted By" value={
                                    resolvedSelectedGuest.Hosted_by_name !== '—'
                                        ? `${resolvedSelectedGuest.Hosted_by_name} (${resolvedSelectedGuest.Hosted_by_model || 'N/A'})`
                                        : '—'
                                } />
                                <DetailItem icon={Clock} label="Expected Exit" value={resolvedSelectedGuest.Expected_exit_time ? moment.utc(resolvedSelectedGuest.Expected_exit_time).format('DD MMM YYYY, hh:mm A') : '—'} />
                                <DetailItem icon={LogIn} label="Entry Time" value={resolvedSelectedGuest.Entry_time ? moment.utc(resolvedSelectedGuest.Entry_time).format('DD MMM YYYY, hh:mm A') : '—'} />
                                <DetailItem icon={LogOut} label="Exit Time" value={resolvedSelectedGuest.Exit_time ? moment.utc(resolvedSelectedGuest.Exit_time).format('DD MMM YYYY, hh:mm A') : '—'} />
                                <DetailItem icon={User} label="Created By" value={resolvedSelectedGuest.Created_by_name || '—'} />
                                {resolvedSelectedGuest.Entry_time && resolvedSelectedGuest.Exit_time && (
                                    <DetailItem icon={Clock} label="Duration" value={
                                        moment.duration(moment.utc(resolvedSelectedGuest.Exit_time).diff(moment.utc(resolvedSelectedGuest.Entry_time))).humanize()
                                    } />
                                )}
                            </div>
                        </div>
                        <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                            {getGuestStatus(resolvedSelectedGuest) === 'On Site' && (
                                <button
                                    onClick={() => {
                                        handleCheckOut(resolvedSelectedGuest._id);
                                        setSelectedGuest(prev => ({ ...prev, Exit_time: new Date().toISOString() }));
                                    }}
                                    className="btn bg-amber-500 hover:bg-amber-600 text-white text-sm shadow-lg shadow-amber-500/20"
                                >
                                    <LogOut size={14} className="mr-1" /> Check Out
                                </button>
                            )}
                            <button onClick={() => setDetailModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                                Close
                            </button>
                        </div>
                    </>
                )}
            </ModalBasic>
        </div>
    );
}

// Small reusable detail row
function DetailItem({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center shrink-0 mt-0.5">
                <Icon size={13} className="text-gray-400 dark:text-gray-500" />
            </div>
            <div>
                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest leading-none mb-1">{label}</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 leading-tight">{value}</p>
            </div>
        </div>
    );
}

export default Guests;
