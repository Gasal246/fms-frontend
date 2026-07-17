import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Calendar, X, Clock, HelpCircle, User, MapPin, RotateCcw, List, LayoutGrid } from 'lucide-react';

// API
import { fetchBedHistory, fetchTenantBedHistory } from '../../services/bedHistoryAPI';
import { fetchTenants } from '../../features/tenants/tenantAPI';
import { fetchCamps } from '../../features/camps/campThunk';
import { fetchZones } from '../../features/zones/zoneThunk';
import { fetchBuildingsList } from '../../features/buildings/buildingThunk';
import { getRooms } from '../../features/rooms/roomAPI';

// Components
import DropdownClassic from '../../components/DropdownClassic';
import PaginationClassic from '../../components/PaginationClassic';
import ModalBasic from '../../components/ModalBasic';
import SingleDatePicker from '../../components/SingleDatePicker';
import { formatDate } from '../../utils/Utils';
import Image01 from '../../images/user-64-01.jpg';

function AllocationHistory() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Redux lookups
    const rawCamps = useSelector(state => state.camps?.camps || []);
    const rawZones = useSelector(state => state.zones?.zones || []);
    const rawBuildings = useSelector(state => state.buildings?.buildingsList || []);
    const { role, userId } = useSelector(state => state.auth);

    // Normalized lists
    const allSites = useMemo(() => rawCamps.map(c => ({ id: c.id || c._id, name: c.name || c.camp_name })), [rawCamps]);
    const allZones = useMemo(() => rawZones.map(z => ({ id: z.id || z._id, name: z.name || z.zone_name })), [rawZones]);
    const allBuildings = useMemo(() => rawBuildings.map(b => ({ id: b.id || b._id, name: b.name || b.building_name })), [rawBuildings]);

    // Local lists for filters
    const [searchedTenants, setSearchedTenants] = useState([]);
    const [selectedTenantDetails, setSelectedTenantDetails] = useState(null);
    const [searchedRooms, setSearchedRooms] = useState([]);
    const [selectedRoomDetails, setSelectedRoomDetails] = useState(null);
    const [historyItems, setHistoryItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const limit = 12;

    // Tenant history details modal state
    const [tenantFullHistory, setTenantFullHistory] = useState([]);
    const [loadingTenantHistory, setLoadingTenantHistory] = useState(false);

    // Filters state
    const [filterSite, setFilterSite] = useState(null);
    const [filterZone, setFilterZone] = useState(null);
    const [filterBuilding, setFilterBuilding] = useState(null);
    const [filterRoom, setFilterRoom] = useState(null);
    const [filterTenant, setFilterTenant] = useState(null);
    const [filterAssignedAt, setFilterAssignedAt] = useState('');
    const [filterUnassignedAt, setFilterUnassignedAt] = useState('');
    const [viewMode, setViewMode] = useState('list'); // 'list' | 'tiles'

    // Detail Modal state
    const maxDate = useMemo(() => {
        const d = new Date();
        d.setHours(23, 59, 59, 999);
        return d;
    }, []);

    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedHistory, setSelectedHistory] = useState(null);

    const searchTimeoutRef = useRef(null);
    const roomSearchTimeoutRef = useRef(null);

    // Fetch lookups on mount
    useEffect(() => {
        dispatch(fetchCamps({ limit: 200 }));
        dispatch(fetchZones({ limit: 200 }));
        dispatch(fetchBuildingsList({ limit: 200 }));

        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
            if (roomSearchTimeoutRef.current) {
                clearTimeout(roomSearchTimeoutRef.current);
            }
        };
    }, [dispatch]);

    const handleTenantSearch = useCallback((term) => {
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        if (!term || !term.trim()) {
            setSearchedTenants([]);
            return;
        }

        searchTimeoutRef.current = setTimeout(() => {
            const params = { limit: 20, search: term };
            if (role?.role_slug === 'ROLE_COMPANY' && userId) {
                params.company_id = userId;
            } else {
                params.company_id = 'all';
            }

            fetchTenants(params).then(data => {
                const list = data?.data || data?.items || data?.tenants || (Array.isArray(data) ? data : []);
                setSearchedTenants(list.map(t => ({
                    id: t.id || t._id,
                    name: t.name || t.full_name || 'Unknown',
                    phone: t.phone || '',
                    email: t.email || ''
                })));
            }).catch(err => {
                console.error("Failed to search tenants:", err);
            });
        }, 350);
    }, [role, userId]);

    const handleSelectTenant = useCallback((id) => {
        setFilterTenant(id);
        setCurrentPage(1);
        if (id) {
            const tenantObj = searchedTenants.find(t => t.id === id);
            if (tenantObj) {
                setSelectedTenantDetails(tenantObj);
            }
        } else {
            setSelectedTenantDetails(null);
        }
        // Clear search list so next open is clean
        setSearchedTenants([]);
    }, [searchedTenants]);

    const handleRoomSearch = useCallback((term) => {
        if (roomSearchTimeoutRef.current) {
            clearTimeout(roomSearchTimeoutRef.current);
        }

        if (!term || !term.trim()) {
            setSearchedRooms([]);
            return;
        }

        roomSearchTimeoutRef.current = setTimeout(() => {
            const params = { limit: 20, room_number: term };
            if (role?.role_slug === 'ROLE_COMPANY' && userId) {
                params.company_id = userId;
            } else {
                params.company_id = 'all';
            }

            getRooms(params).then(res => {
                const list = res.items || [];
                setSearchedRooms(list.map(r => ({ id: r.id || r._id, name: r.room_number || r.name || 'Unknown' })));
            }).catch(err => {
                console.error("Failed to search rooms:", err);
            });
        }, 350);
    }, [role, userId]);

    const handleSelectRoom = useCallback((id) => {
        setFilterRoom(id);
        setCurrentPage(1);
        if (id) {
            const roomObj = searchedRooms.find(r => r.id === id);
            if (roomObj) {
                setSelectedRoomDetails(roomObj);
            }
        } else {
            setSelectedRoomDetails(null);
        }
        setSearchedRooms([]);
    }, [searchedRooms]);

    // Fetch allocation history records whenever filters / page change
    const loadHistory = useCallback(() => {
        setLoading(true);
        const params = {
            page: currentPage,
            limit,
            camp_id: filterSite,
            zone_id: filterZone,
            building_id: filterBuilding,
            room_id: filterRoom,
            tenant_id: filterTenant,
            assigned_at: filterAssignedAt || undefined,
            unassigned_at: filterUnassignedAt || undefined
        };

        fetchBedHistory(params)
            .then(res => {
                setHistoryItems(res.items || []);
                setTotalItems(res.total || 0);
            })
            .catch(err => {
                console.error("Failed to fetch bed history:", err);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [currentPage, filterSite, filterZone, filterBuilding, filterRoom, filterTenant, filterAssignedAt, filterUnassignedAt]);

    useEffect(() => {
        const timer = setTimeout(() => {
            loadHistory();
        }, 100);
        return () => clearTimeout(timer);
    }, [loadHistory]);

    // Handlers
    const handleClearFilters = useCallback(() => {
        setFilterSite(null);
        setFilterZone(null);
        setFilterBuilding(null);
        setFilterRoom(null);
        setFilterTenant(null);
        setFilterAssignedAt('');
        setFilterUnassignedAt('');
        setSearchedTenants([]);
        setSelectedTenantDetails(null);
        setSearchedRooms([]);
        setSelectedRoomDetails(null);
        setCurrentPage(1);
    }, []);

    const handleReset = () => {
        handleClearFilters();
        loadHistory();
    };

    const hasActiveFilters = filterSite || filterZone || filterBuilding || filterRoom || filterTenant || filterAssignedAt || filterUnassignedAt;

    // Dropdown options
    const siteOptions = useMemo(() => [{ id: null, value: 'All Sites' }, ...allSites.map(s => ({ id: s.id, value: s.name }))], [allSites]);
    const zoneOptions = useMemo(() => [{ id: null, value: 'All Zones' }, ...allZones.map(z => ({ id: z.id, value: z.name }))], [allZones]);
    const buildingOptions = useMemo(() => [{ id: null, value: 'All Buildings' }, ...allBuildings.map(b => ({ id: b.id, value: b.name }))], [allBuildings]);

    const roomOptions = useMemo(() => {
        const optionsList = [{ id: null, value: 'All Rooms' }];

        searchedRooms.forEach(r => {
            optionsList.push({ id: r.id, value: r.name });
        });

        if (filterRoom) {
            const exists = optionsList.some(opt => opt.id === filterRoom);
            if (!exists) {
                const name = selectedRoomDetails?.name || 'Selected Room';
                optionsList.push({ id: filterRoom, value: name });
            }
        }
        return optionsList;
    }, [searchedRooms, filterRoom, selectedRoomDetails]);

    const tenantOptions = useMemo(() => {
        const optionsList = [{ id: null, value: 'All Tenants' }];

        searchedTenants.forEach(t => {
            optionsList.push({ id: t.id, value: t.name });
        });

        if (filterTenant) {
            const exists = optionsList.some(opt => opt.id === filterTenant);
            if (!exists) {
                const name = selectedTenantDetails?.name || 'Selected Tenant';
                optionsList.push({ id: filterTenant, value: name });
            }
        }
        return optionsList;
    }, [searchedTenants, filterTenant, selectedTenantDetails]);

    const processedHistoryItems = useMemo(() => {
        const seen = new Set();
        return historyItems.filter(item => {
            const tId = item.tenant_id?._id || item.tenant_id?.id;
            if (!tId) return true;
            if (seen.has(tId)) return false;
            seen.add(tId);
            return true;
        });
    }, [historyItems]);

    const handleViewDetail = (item) => {
        setSelectedHistory(item);
        setTenantFullHistory([]);
        setLoadingTenantHistory(true);
        setDetailModalOpen(true);

        const tenantId = item.tenant_id?._id || item.tenant_id?.id;
        if (tenantId) {
            fetchTenantBedHistory(tenantId)
                .then(data => {
                    setTenantFullHistory(data || []);
                })
                .catch(err => {
                    console.error("Failed to fetch tenant bed history:", err);
                })
                .finally(() => {
                    setLoadingTenantHistory(false);
                });
        } else {
            setLoadingTenantHistory(false);
        }
    };

    // Date display helper
    const formatDisplayDate = (d) => {
        if (!d) return 'Present';
        return formatDate(d);
    };

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 font-sans">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                <main className="grow">
                    <div className="w-full">
                        {/* Page Header */}
                        <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => navigate('/client/tenants')}
                                    className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-violet-500 transition-colors shadow-sm"
                                    title="Back to Tenants"
                                >
                                    <ArrowLeft size={18} className="text-gray-500 dark:text-gray-400" />
                                </button>
                                <div>
                                    <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold flex items-center gap-2">

                                        Tenant Allocation History
                                    </h1>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
                                        View and track histories of check-in, check-out, and bed allocation logs
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Sticky Search & Filter Section */}
                        <div className="sticky top-0 z-20 backdrop-blur-md -mx-6 md:-mx-8 px-6 md:px-8 py-3 mb-6 border-b border-gray-200/60 dark:border-gray-700/40 transition-all duration-300">
                            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center w-full justify-between">
                                {/* Dropdowns Grid */}
                                <div className="grid grid-cols-2 md:flex md:flex-wrap items-center gap-2 w-full lg:w-auto">
                                    <DropdownClassic
                                        options={siteOptions}
                                        selected={filterSite}
                                        setSelected={(id) => { setFilterSite(id); setCurrentPage(1); }}
                                    />
                                    <DropdownClassic
                                        options={zoneOptions}
                                        selected={filterZone}
                                        setSelected={(id) => { setFilterZone(id); setCurrentPage(1); }}
                                    />
                                    <DropdownClassic
                                        options={buildingOptions}
                                        selected={filterBuilding}
                                        setSelected={(id) => { setFilterBuilding(id); setCurrentPage(1); }}
                                    />
                                    <DropdownClassic
                                        options={roomOptions}
                                        selected={filterRoom}
                                        setSelected={handleSelectRoom}
                                        hasSearch={true}
                                        maxHeight="max-h-48"
                                        onSearchChange={handleRoomSearch}
                                    />
                                    <DropdownClassic
                                        options={tenantOptions}
                                        selected={filterTenant}
                                        setSelected={handleSelectTenant}
                                        hasSearch={true}
                                        maxHeight="max-h-48"
                                        onSearchChange={handleTenantSearch}
                                    />

                                    {/* Check-In Date Selector */}
                                    <SingleDatePicker
                                        date={filterAssignedAt}
                                        setDate={(d) => { setFilterAssignedAt(d || ''); setCurrentPage(1); }}
                                        placeholder="Check-In Date"
                                        className="w-full sm:w-auto"
                                        maxDate={maxDate}
                                    />

                                    {/* Check-Out Date Selector */}
                                    <SingleDatePicker
                                        date={filterUnassignedAt}
                                        setDate={(d) => { setFilterUnassignedAt(d || ''); setCurrentPage(1); }}
                                        placeholder="Check-Out Date"
                                        className="w-full sm:w-auto"
                                        maxDate={maxDate}
                                    />
                                </div>

                                <div className="flex items-center gap-2 self-center lg:self-auto shrink-0">
                                    {/* Reset/Refresh Button */}
                                    <button
                                        onClick={handleReset}
                                        className="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 text-gray-400 dark:text-gray-500 hover:text-violet-500 dark:hover:text-violet-400 hover:border-violet-500/30 hover:shadow-md transition-all duration-300"
                                        title="Reset all filters and refresh"
                                    >
                                        <RotateCcw size={18} />
                                    </button>

                                    {/* Layout Mode Selector (List/Tiles) */}
                                    <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl p-1 shrink-0 h-10 shadow-sm">
                                        <button
                                            onClick={() => setViewMode('list')}
                                            className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                            title="List View"
                                        >
                                            <List size={16} />
                                        </button>
                                        <button
                                            onClick={() => setViewMode('tiles')}
                                            className={`p-1.5 rounded-lg transition-all ${viewMode === 'tiles' ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-500' : 'text-gray-400 hover:text-gray-600'}`}
                                            title="Grid View"
                                        >
                                            <LayoutGrid size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Loading / Data Grid */}
                        {loading ? (
                            viewMode === 'list' ? (
                                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/60 dark:border-gray-700/40 overflow-hidden animate-fade-in">
                                    <div className="overflow-x-auto w-full">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-gray-50/75 dark:bg-gray-700/40 border-b border-gray-100 dark:border-gray-700/60 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                    <th className="px-6 py-4">Tenant</th>
                                                    <th className="px-6 py-4">Allocated Location</th>
                                                    <th className="px-6 py-4">Check-In Date</th>
                                                    <th className="px-6 py-4">Check-Out Date</th>
                                                    <th className="px-6 py-4 text-center">Status</th>
                                                    <th className="px-6 py-4 text-right">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                                                {[...Array(6)].map((_, i) => (
                                                    <tr key={i} className="animate-pulse hover:bg-transparent">
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0"></div>
                                                                <div className="flex flex-col gap-1.5 w-full">
                                                                    <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                                                                    <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded w-20"></div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex flex-col gap-1.5">
                                                                <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                                                                <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded w-48"></div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4"><div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-20"></div></td>
                                                        <td className="px-6 py-4"><div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-20"></div></td>
                                                        <td className="px-6 py-4 flex justify-center"><div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-20"></div></td>
                                                        <td className="px-6 py-4 text-right">
                                                            <div className="flex justify-end">
                                                                <div className="w-16 h-7 rounded-lg bg-gray-200 dark:bg-gray-700"></div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ) : (
                                <div className="animate-fade-in grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                    {[...Array(8)].map((_, i) => (
                                        <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/60 dark:border-gray-700/40 p-5 shadow-xs animate-pulse flex flex-col justify-between">
                                            <div className="space-y-4">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-11 h-11 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0"></div>
                                                        <div className="flex flex-col gap-1.5 w-full">
                                                            <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                                                            <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded w-16"></div>
                                                        </div>
                                                    </div>
                                                    <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-full w-16"></div>
                                                </div>
                                                <div className="bg-gray-50/50 dark:bg-gray-800/30 rounded-xl p-3 space-y-2">
                                                    <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                                                    <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                                                    <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4 border-t border-gray-100 dark:border-gray-700/60 pt-3">
                                                    <div className="space-y-1.5">
                                                        <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                                                        <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                                                        <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700/60 flex justify-end">
                                                <div className="h-7 bg-gray-200 dark:bg-gray-700 rounded-lg w-full"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )
                        ) : viewMode === 'list' ? (
                            /* ═══ TABLE VIEW ═══ */
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/60 dark:border-gray-700/40 overflow-hidden animate-fade-in">
                                <div className="overflow-x-auto w-full">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-gray-50/75 dark:bg-gray-700/40 border-b border-gray-100 dark:border-gray-700/60 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                <th className="px-6 py-4">Tenant</th>
                                                <th className="px-6 py-4">Allocated Location</th>
                                                <th className="px-6 py-4">Check-In Date</th>
                                                <th className="px-6 py-4">Check-Out Date</th>
                                                <th className="px-6 py-4 text-center">Status</th>
                                                <th className="px-6 py-4 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                                            {processedHistoryItems.map((item) => {
                                                const tenant = item.tenant_id || {};
                                                const room = item.room_id || {};
                                                const bed = item.bed_id || {};
                                                const camp = item.camp_id || {};
                                                const zone = item.zone_name || {};
                                                const building = item.building_id || {};

                                                const isActive = !item.unassigned_at;

                                                return (
                                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-all duration-200 group">
                                                        {/* Tenant details */}
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-3">
                                                                <img
                                                                    src={tenant.avatar || Image01}
                                                                    alt={tenant.name || 'Tenant'}
                                                                    className="w-10 h-10 rounded-full object-cover ring-2 ring-gray-100 dark:ring-gray-700 shrink-0"
                                                                />
                                                                <div className="min-w-0">
                                                                    <div className="font-semibold text-sm text-gray-800 dark:text-gray-100 truncate">
                                                                        {tenant.name || 'Unknown Tenant'}
                                                                    </div>
                                                                    <div className="text-xs text-gray-400 dark:text-gray-500 truncate">
                                                                        {tenant.phone || tenant.email || 'No Contact'}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        {/* Allocated Location Path */}
                                                        <td className="px-6 py-4">
                                                            <div className="flex flex-col gap-0.5">
                                                                <div className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                                                                    Room {room.room_number || 'N/A'} — Bed {bed.bed_number || 'N/A'}
                                                                </div>
                                                                <div className="text-xs text-gray-400 dark:text-gray-500 truncate max-w-[280px]" title={`${camp.name || camp.camp_name || ''} > ${zone.zone_name || ''} > ${building.building_name || ''} > Floor ${room.floor !== undefined && room.floor !== null ? room.floor : 'N/A'}`}>
                                                                    {camp.name || camp.camp_name || 'Site'} &gt; {zone.zone_name || 'Zone'} &gt; {building.building_name || 'Building'} &gt; Floor {room.floor !== undefined && room.floor !== null ? room.floor : 'N/A'}
                                                                </div>
                                                            </div>
                                                        </td>

                                                        {/* Check-In */}
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300 font-medium">
                                                            {formatDisplayDate(item.assigned_at)}
                                                        </td>

                                                        {/* Check-Out */}
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300 font-medium">
                                                            {formatDisplayDate(item.unassigned_at)}
                                                        </td>

                                                        {/* Status */}
                                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${isActive
                                                                    ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200/30 dark:border-emerald-500/20'
                                                                    : 'bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 border border-gray-200/20 dark:border-gray-700/30'
                                                                }`}>
                                                                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                                                                {isActive ? 'Active' : 'Completed'}
                                                            </span>
                                                        </td>

                                                        {/* Action */}
                                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                                            <button
                                                                onClick={() => handleViewDetail(item)}
                                                                className="px-3 py-1.5 bg-violet-50 hover:bg-violet-100 dark:bg-violet-500/10 dark:hover:bg-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-bold rounded-lg transition-colors"
                                                            >
                                                                View Log
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}

                                            {processedHistoryItems.length === 0 && (
                                                <tr>
                                                    <td colSpan="6" className="text-center py-16 text-gray-400 dark:text-gray-500">
                                                        <HelpCircle className="mx-auto mb-3 text-gray-300 dark:text-gray-600" size={32} />
                                                        <div className="text-base font-semibold mb-1">No allocation history logs found</div>
                                                        <div className="text-xs">Adjust your lookup filters or select another date.</div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            /* ═══ TILES/CARD VIEW ═══ */
                            <div className="animate-fade-in">
                                {processedHistoryItems.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/60 dark:border-gray-700/40 text-gray-400 dark:text-gray-500">
                                        <HelpCircle className="mx-auto mb-3 text-gray-300 dark:text-gray-600" size={32} />
                                        <div className="text-base font-semibold mb-1">No allocation history logs found</div>
                                        <div className="text-xs">Adjust your lookup filters or select another date.</div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                        {processedHistoryItems.map((item) => {
                                            const tenant = item.tenant_id || {};
                                            const room = item.room_id || {};
                                            const bed = item.bed_id || {};
                                            const camp = item.camp_id || {};
                                            const zone = item.zone_name || {};
                                            const building = item.building_id || {};
                                            const isActive = !item.unassigned_at;

                                            return (
                                                <div key={item.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/60 dark:border-gray-700/40 p-5 shadow-xs hover:shadow-md hover:border-violet-500/20 dark:hover:border-violet-500/20 transition-all duration-300 flex flex-col justify-between group">
                                                    <div className="space-y-4">
                                                        {/* Top row: Tenant and Status */}
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div className="flex items-center gap-3">
                                                                <img
                                                                    src={tenant.avatar || Image01}
                                                                    alt={tenant.name || 'Tenant'}
                                                                    className="w-11 h-11 rounded-full object-cover ring-2 ring-gray-100 dark:ring-gray-700 shrink-0"
                                                                />
                                                                <div className="min-w-0">
                                                                    <h3 className="font-bold text-sm text-gray-800 dark:text-gray-100 truncate">
                                                                        {tenant.name || 'Unknown Tenant'}
                                                                    </h3>
                                                                    <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
                                                                        {tenant.phone || tenant.email || 'No Contact'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${isActive
                                                                ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200/30 dark:border-emerald-500/20'
                                                                : 'bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 border border-gray-200/20 dark:border-gray-700/30'
                                                            }`}>
                                                                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                                                                {isActive ? 'Active' : 'Completed'}
                                                            </span>
                                                        </div>

                                                        {/* Middle: Location Path details */}
                                                        <div className="bg-gray-50/50 dark:bg-gray-800/30 rounded-xl p-3 space-y-1">
                                                            <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                                                                Allocated Location
                                                            </div>
                                                            <div className="text-sm font-bold text-gray-800 dark:text-gray-100">
                                                                Room {room.room_number || 'N/A'} — Bed {bed.bed_number || 'N/A'}
                                                            </div>
                                                            <div className="text-xs text-gray-400 dark:text-gray-500 truncate" title={`${camp.name || camp.camp_name || ''} > ${zone.zone_name || ''} > ${building.building_name || ''} > Floor ${room.floor !== undefined && room.floor !== null ? room.floor : 'N/A'}`}>
                                                                {camp.name || camp.camp_name || 'Site'} &gt; {zone.zone_name || 'Zone'} &gt; {building.building_name || 'Building'} &gt; Floor {room.floor !== undefined && room.floor !== null ? room.floor : 'N/A'}
                                                            </div>
                                                        </div>

                                                        {/* Dates Block */}
                                                        <div className="grid grid-cols-2 gap-4 text-xs border-t border-gray-100 dark:border-gray-700/60 pt-3">
                                                            <div>
                                                                <span className="text-gray-400 dark:text-gray-500 block font-medium mb-0.5">Check-In Date</span>
                                                                <span className="font-bold text-gray-700 dark:text-gray-200">{formatDisplayDate(item.assigned_at)}</span>
                                                            </div>
                                                            <div>
                                                                <span className="text-gray-400 dark:text-gray-500 block font-medium mb-0.5">Check-Out Date</span>
                                                                <span className="font-bold text-gray-700 dark:text-gray-200">{formatDisplayDate(item.unassigned_at)}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* View Log Button */}
                                                    <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700/60 flex justify-end">
                                                        <button
                                                            onClick={() => handleViewDetail(item)}
                                                            className="px-3.5 py-1.5 bg-violet-50 hover:bg-violet-100 dark:bg-violet-500/10 dark:hover:bg-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-bold rounded-lg transition-colors w-full text-center"
                                                        >
                                                            View Log
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Pagination Section */}
                        {!loading && processedHistoryItems.length > 0 && (
                            <div className="mt-8 py-6 border-t border-gray-100 dark:border-gray-800">
                                <PaginationClassic
                                    totalItems={totalItems}
                                    itemsPerPage={limit}
                                    currentPage={currentPage}
                                    onPageChange={setCurrentPage}
                                />
                            </div>
                        )}
                    </div>
                </main>
                {/* Detail Modal */}
                <ModalBasic id="history-detail-modal" modalOpen={detailModalOpen} setModalOpen={setDetailModalOpen} title="Allocation Log Details" maxWidth="max-w-4xl">
                    {selectedHistory && (
                        <div className="px-5 py-4 font-sans text-sm text-gray-700 dark:text-gray-200 space-y-6">
                            {/* Tenant Column (Top) */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 pb-1 border-b border-gray-100 dark:border-gray-800">
                                    <User size={13} className="text-violet-500" /> Tenant Details
                                </h4>
                                <div className="bg-gray-50/50 dark:bg-gray-800/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-6">
                                    <div className="flex items-center gap-4">
                                        <div className="relative shrink-0">
                                            <img
                                                src={selectedHistory.tenant_id?.avatar || Image01}
                                                alt={selectedHistory.tenant_id?.name || 'Tenant'}
                                                className="w-16 h-16 rounded-full object-cover ring-4 ring-violet-500/20 shadow-sm"
                                            />
                                            <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-gray-800 rounded-full" />
                                        </div>
                                        <div>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 dark:bg-violet-900/30 text-violet-800 dark:text-violet-400 mb-1">
                                                {selectedHistory.tenant_id?.type || 'Tenant'}
                                            </span>
                                            <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100 leading-snug">
                                                {selectedHistory.tenant_id?.name || 'N/A'}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-8 gap-y-2 text-xs w-full sm:w-auto">
                                        <div className="sm:border-l border-gray-100 dark:border-gray-800 sm:pl-6 py-0.5">
                                            <span className="text-gray-400 dark:text-gray-500 block font-medium mb-0.5">Phone Number</span>
                                            <span className="font-bold text-gray-700 dark:text-gray-200">{selectedHistory.tenant_id?.phone || 'N/A'}</span>
                                        </div>
                                        <div className="sm:border-l border-gray-100 dark:border-gray-800 sm:pl-6 py-0.5">
                                            <span className="text-gray-400 dark:text-gray-500 block font-medium mb-0.5">Email Address</span>
                                            <span className="font-bold text-gray-700 dark:text-gray-200 truncate max-w-[180px]" title={selectedHistory.tenant_id?.email || 'N/A'}>
                                                {selectedHistory.tenant_id?.email || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="sm:border-l border-gray-100 dark:border-gray-800 sm:pl-6 py-0.5">
                                            <span className="text-gray-400 dark:text-gray-500 block font-medium mb-0.5">Gender</span>
                                            <span className="font-bold text-gray-700 dark:text-gray-200 capitalize">{selectedHistory.tenant_id?.gender || 'N/A'}</span>
                                        </div>
                                        {selectedHistory.tenant_id?.company_name && (
                                            <div className="sm:border-l border-gray-100 dark:border-gray-800 sm:pl-6 py-0.5">
                                                <span className="text-gray-400 dark:text-gray-500 block font-medium mb-0.5">Business / Company</span>
                                                <span className="font-bold text-gray-700 dark:text-gray-200">{selectedHistory.tenant_id?.company_name}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* History Log List Table Column (Under) */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 pb-1 border-b border-gray-100 dark:border-gray-800">
                                    <Clock size={13} className="text-violet-500" /> Bed Allocation History
                                </h4>

                                {loadingTenantHistory ? (
                                    <div className="flex flex-col items-center justify-center py-20">
                                        <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                                        <div className="text-xs text-gray-400 dark:text-gray-500">Loading allocation history...</div>
                                    </div>
                                ) : tenantFullHistory.length === 0 ? (
                                    <div className="text-center py-16 text-xs text-gray-400">
                                        No history logs found for this tenant.
                                    </div>
                                ) : (
                                    <div className="rounded-2xl overflow-hidden max-h-[300px] overflow-y-auto overflow-x-auto pr-0 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700">
                                        <table className="w-full text-left border-collapse">
                                            <thead className="sticky top-0 z-10">
                                                <tr className="bg-gray-50/90 dark:bg-gray-700/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-700/60 text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                    <th className="px-4 py-3">Room — Bed</th>
                                                    <th className="px-4 py-3">Location</th>
                                                    <th className="px-4 py-3">Check-In Date</th>
                                                    <th className="px-4 py-3">Check-Out Date</th>
                                                    <th className="px-4 py-3 text-center">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60 text-xs">
                                                {tenantFullHistory.map((log) => {
                                                    const logRoom = log.room_id || {};
                                                    const logBed = log.bed_id || {};
                                                    const logCamp = log.camp_id || {};
                                                    const logZone = log.zone_id || {};
                                                    const logBuilding = log.building_id || {};
                                                    const logIsActive = !log.unassigned_at;

                                                    return (
                                                        <tr key={log.id || log._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-all duration-150">
                                                            {/* Room & Bed */}
                                                            <td className="px-4 py-3.5 font-bold text-gray-800 dark:text-gray-100 whitespace-nowrap">
                                                                {logRoom.room_number || 'N/A'} —  {logBed.bed_number || 'N/A'}
                                                            </td>

                                                            {/* Location path */}
                                                            <td className="px-4 py-3.5 text-gray-500 dark:text-gray-400">
                                                                <div className="truncate max-w-[280px]" title={`${logCamp.name || logCamp.camp_name || ''} > ${logZone.zone_name || logZone.name || 'N/A'} > ${logBuilding.building_name || logBuilding.name || 'N/A'} > Floor ${logRoom.floor !== undefined && logRoom.floor !== null ? logRoom.floor : 'N/A'}`}>
                                                                    {logCamp.name || logCamp.camp_name || 'N/A'} &gt; {logZone.zone_name || logZone.name || 'N/A'} &gt; {logBuilding.building_name || logBuilding.name || 'N/A'} &gt; Floor {logRoom.floor !== undefined && logRoom.floor !== null ? logRoom.floor : 'N/A'}
                                                                </div>
                                                            </td>

                                                            {/* Check-In Date */}
                                                            <td className="px-4 py-3.5 whitespace-nowrap text-gray-700 dark:text-gray-300 font-semibold">
                                                                {formatDisplayDate(log.assigned_at)}
                                                            </td>

                                                            {/* Check-Out Date */}
                                                            <td className="px-4 py-3.5 whitespace-nowrap text-gray-700 dark:text-gray-300 font-semibold">
                                                                {formatDisplayDate(log.unassigned_at)}
                                                            </td>

                                                            {/* Status */}
                                                            <td className="px-4 py-3.5 whitespace-nowrap text-center">
                                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${logIsActive
                                                                        ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200/20'
                                                                        : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200/20'
                                                                    }`}>
                                                                    <span className={`w-1.5 h-1.5 rounded-full ${logIsActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                                                                    {logIsActive ? 'Active' : 'Completed'}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex justify-end gap-2 text-sm font-medium">
                            <button
                                onClick={() => setDetailModalOpen(false)}
                                className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800/60 rounded-lg transition-colors border border-gray-200 dark:border-gray-700"
                            >
                                Close Details
                            </button>
                        </div>
                    </div>
                </ModalBasic>
            </div>
        </div>
    );
}

export default AllocationHistory;
