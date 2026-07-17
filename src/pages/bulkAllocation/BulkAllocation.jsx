import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCamps } from '../../features/camps/campAPI';
import { getZones } from '../../features/zones/zoneAPI';
import { getBuildings } from '../../features/buildings/buildingAPI';
import { getRooms } from '../../features/rooms/roomAPI';
import { fetchTenants, fetchBasicTenantById } from '../../features/tenants/tenantAPI';
import { getBeds } from '../../features/beds/bedAPI';
import { getCompanies } from '../../features/companies/companyThunk';
import {
    Loader2, CheckCircle2, AlertCircle, ArrowLeft,
    BedDouble, Check, X, Users
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import RoomSelectStep from './components/RoomSelectStep';
import TenantSelectStep from './components/TenantSelectStep';
import ReviewStep from './components/ReviewStep';
import ModalBasic from '../../components/ModalBasic';
import TenantDetail from '../tenants/components/TenantDetail';
import { fetchStatuses } from '../../features/statuses/statusThunk';

const parseArray = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data.data) {
        if (Array.isArray(data.data)) return data.data;
        if (data.data.items && Array.isArray(data.data.items)) return data.data.items;
        if (data.data.data && Array.isArray(data.data.data)) return data.data.data;
    }
    if (data.items && Array.isArray(data.items)) return data.items;
    if (data.zones && Array.isArray(data.zones)) return data.zones;
    if (data.buildings && Array.isArray(data.buildings)) return data.buildings;
    if (data.camps && Array.isArray(data.camps)) return data.camps;
    return [];
};

function BulkAllocation() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const toast = useToast();

    // Step: 1 = Rooms, 2 = Tenants, 3 = Review
    const [step, setStep] = useState(1);
    const [activeJob, setActiveJob] = useState(null);

    // Room filter states
    const [siteId, setSiteId] = useState('');
    const [zoneId, setZoneId] = useState('');
    const [buildingId, setBuildingId] = useState('');
    const [companyFilterId, setCompanyFilterId] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [roomStatusFilterId, setRoomStatusFilterId] = useState('All');

    // Tenant detail modal state
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedTenantForDetail, setSelectedTenantForDetail] = useState(null);
    const [tenantDetailLoading, setTenantDetailLoading] = useState(false);
    const [tenantSearchQuery, setTenantSearchQuery] = useState('');
    const [showOnlySelected, setShowOnlySelected] = useState(false);

    // Tenant filter states
    const [tenantFilterSiteId, setTenantFilterSiteId] = useState('');
    const [tenantFilterZoneId, setTenantFilterZoneId] = useState('');
    const [tenantFilterBuildingId, setTenantFilterBuildingId] = useState('');
    const [tenantFilterRoomId, setTenantFilterRoomId] = useState('');
    const [tenantFilterStatus, setTenantFilterStatus] = useState('');
    const [tenantFilterCompanyId, setTenantFilterCompanyId] = useState('');
    const [tenantZones, setTenantZones] = useState([]);
    const [tenantBuildings, setTenantBuildings] = useState([]);

    // Allocation config
    const [assignmentDate, setAssignmentDate] = useState(() => new Date().toISOString().split('T')[0]);

    // Selections
    const [selectedRooms, setSelectedRooms] = useState([]);
    const [selectedTenants, setSelectedTenants] = useState([]);

    // Snapshot of selected rooms when transitioning to step 2
    const [roomsSnapshot, setRoomsSnapshot] = useState(null);

    // Comparison helper for room lists
    const areRoomListsEqual = (listA, listB) => {
        if (!listA || !listB) return false;
        if (listA.length !== listB.length) return false;
        const idsA = listA.map(r => r.id || r._id).sort();
        const idsB = listB.map(r => r.id || r._id).sort();
        return idsA.every((id, idx) => id === idsB[idx]);
    };

    // Effect to clear selected tenants if rooms are modified after being on step 2
    useEffect(() => {
        if (roomsSnapshot !== null) {
            const equal = areRoomListsEqual(selectedRooms, roomsSnapshot);
            if (!equal) {
                setSelectedTenants([]);
                setRoomsSnapshot(null);
            }
        }
    }, [selectedRooms, roomsSnapshot]);

    // Data
    const [camps, setCamps] = useState([]);
    const [zones, setZones] = useState([]);
    const [buildings, setBuildings] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [tenants, setTenants] = useState([]);
    const { companies } = useSelector(state => state.companies || { companies: [] });
    const { statuses: serverStatuses } = useSelector(state => state.statuses || { statuses: [] });

    // Map room status options for status filter dropdown
    const roomStatusOptions = useMemo(() => [
        { id: 'All', value: 'Filter by Status' },
        ...serverStatuses.map(status => ({
            id: status.id || status._id,
            value: status.name || status.status_name || 'Unnamed Status'
        }))
    ], [serverStatuses]);

    const handleViewTenantDetail = useCallback(async (tenantId) => {
        setDetailModalOpen(true);
        setTenantDetailLoading(true);
        setSelectedTenantForDetail(null);
        try {
            const fetched = await fetchBasicTenantById(tenantId);
            if (fetched) {
                // Map properties matching Tenants.jsx
                const formatted = {
                    ...fetched,
                    client: fetched.company_id ? (fetched.client_name || fetched.company_name) : fetched.company_name,
                    company_name: fetched.company_id ? fetched.company_name : 'Own User',
                    type: fetched.company_id ? 'Client' : 'Individual',
                    compliance_score: fetched.compliance_score ?? 100
                };
                setSelectedTenantForDetail(formatted);
            }
        } catch (e) {
            console.error("Failed to fetch tenant basic info:", e);
            toast.error("Failed to load tenant details.");
        } finally {
            setTenantDetailLoading(false);
        }
    }, [toast]);

    // Pagination
    const [roomPage, setRoomPage] = useState(1);
    const [tenantPage, setTenantPage] = useState(1);
    const roomLimit = 15;
    const tenantLimit = 10;

    // Loaders
    const [loadingRooms, setLoadingRooms] = useState(false);
    const [loadingTenants, setLoadingTenants] = useState(false);
    const [isMatching, setIsMatching] = useState(false);
    const [error, setError] = useState('');

    // Modal state
    const [showSelectedRoomsDetail, setShowSelectedRoomsDetail] = useState(false);
    const [viewBedsRoom, setViewBedsRoom] = useState(null);
    const [roomBeds, setRoomBeds] = useState([]);
    const [loadingBeds, setLoadingBeds] = useState(false);
    const [pendingConfirmation, setPendingConfirmation] = useState(null);

    const resetWizard = useCallback(() => {
        setStep(1);
        setSelectedRooms([]);
        setSelectedTenants([]);
        setRoomsSnapshot(null);
        setRoomStatusFilterId('All');
    }, []);

    useEffect(() => {
        window.addEventListener('bulk_allocation_completed', resetWizard);
        return () => window.removeEventListener('bulk_allocation_completed', resetWizard);
    }, [resetWizard]);

    // ─── Active job watcher ────────────────────────────────────────────────────
    useEffect(() => {
        const checkJob = () => {
            const stored = localStorage.getItem('active_allocation_job');
            if (stored) {
                try { setActiveJob(JSON.parse(stored)); }
                catch (e) { console.error('Failed to parse stored allocation job:', e); }
            } else {
                setActiveJob(null);
            }
        };
        window.addEventListener('active_allocation_job_changed', checkJob);
        checkJob();
        return () => window.removeEventListener('active_allocation_job_changed', checkJob);
    }, []);

    // ─── Initial data ──────────────────────────────────────────────────────────
    useEffect(() => {
        getCamps().then(res => setCamps(parseArray(res))).catch(console.error);
        dispatch(getCompanies({ limit: 1000 }));
        dispatch(fetchStatuses({ limit: 200 }));
    }, [dispatch]);

    // Cascading filters
    useEffect(() => {
        if (siteId) {
            getZones({ camp_id: siteId }).then(res => setZones(parseArray(res)));
            setZoneId('');
            setBuildingId('');
        } else {
            setZones([]);
            setBuildings([]);
        }
        setRoomPage(1);
    }, [siteId]);

    useEffect(() => {
        if (siteId && zoneId) {
            getBuildings({ camp_id: siteId, zone_id: zoneId }).then(res => setBuildings(parseArray(res)));
            setBuildingId('');
        } else {
            setBuildings([]);
        }
        setRoomPage(1);
    }, [siteId, zoneId]);

    useEffect(() => { setRoomPage(1); }, [buildingId, companyFilterId]);

    // Cascading filters for tenant selection
    useEffect(() => {
        if (tenantFilterSiteId) {
            getZones({ camp_id: tenantFilterSiteId }).then(res => setTenantZones(parseArray(res)));
            setTenantFilterZoneId('');
            setTenantFilterBuildingId('');
            setTenantFilterRoomId('');
        } else {
            setTenantZones([]);
            setTenantBuildings([]);
            setTenantFilterZoneId('');
            setTenantFilterBuildingId('');
            setTenantFilterRoomId('');
        }
        setTenantPage(1);
    }, [tenantFilterSiteId]);

    useEffect(() => {
        if (tenantFilterSiteId && tenantFilterZoneId) {
            getBuildings({ camp_id: tenantFilterSiteId, zone_id: tenantFilterZoneId }).then(res => setTenantBuildings(parseArray(res)));
            setTenantFilterBuildingId('');
            setTenantFilterRoomId('');
        } else {
            setTenantBuildings([]);
            setTenantFilterBuildingId('');
            setTenantFilterRoomId('');
        }
        setTenantPage(1);
    }, [tenantFilterSiteId, tenantFilterZoneId]);

    useEffect(() => {
        setTenantPage(1);
    }, [tenantFilterBuildingId, tenantFilterRoomId, tenantFilterStatus, tenantFilterCompanyId]);

    // ─── Room fetch ────────────────────────────────────────────────────────────
    const fetchRoomsList = useCallback(() => {
        if (activeJob) return;
        setLoadingRooms(true);
        getRooms({ status: 1, limit: 1000, camp_id: siteId || undefined, zone_id: zoneId || undefined, building_id: buildingId || undefined })
            .then(res => {
                const list = parseArray(res);
                setRooms(list.filter(r => (r.available_space !== undefined ? r.available_space : r.occupancy) > 0));
            })
            .catch(console.error)
            .finally(() => setLoadingRooms(false));
    }, [siteId, zoneId, buildingId, activeJob]);

    useEffect(() => { fetchRoomsList(); }, [fetchRoomsList]);

    // ─── Tenant fetch — only when entering step 2 ─────────────────────────────
    const fetchTenantsList = useCallback(() => {
        if (activeJob) { setTenants([]); setSelectedTenants([]); return; }
        setLoadingTenants(true);
        setTenantPage(1);
        fetchTenants({ allocation_status: false, status: 1, limit: 1000 })
            .then(res => setTenants(parseArray(res)))
            .catch(console.error)
            .finally(() => setLoadingTenants(false));
    }, [activeJob]);

    useEffect(() => {
        if (step === 2) fetchTenantsList();
    }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

    // ─── Derived / filtered lists ──────────────────────────────────────────────
    const filteredRooms = useMemo(() => rooms.filter(room => {
        const matchesSearch = searchTerm ? room.room_number?.toLowerCase().includes(searchTerm.toLowerCase()) : true;
        const matchesCompany = companyFilterId ? (room.company_id?.id || room.company_id?._id) === companyFilterId : true;
        const matchesStatus = roomStatusFilterId && roomStatusFilterId !== 'All' ? (room.room_status?.id || room.room_status?._id || room.room_status) === roomStatusFilterId : true;
        const isSelected = selectedRooms.some(r => (r.id || r._id) === (room.id || room._id));
        return matchesSearch && matchesCompany && matchesStatus && (showOnlySelected ? isSelected : true);
    }), [rooms, searchTerm, companyFilterId, roomStatusFilterId, showOnlySelected, selectedRooms]);

    const filteredTenants = useMemo(() => tenants.filter(t => {
        const matchesSearch = (() => {
            if (!tenantSearchQuery) return true;
            const q = tenantSearchQuery.toLowerCase();
            return t.name?.toLowerCase().includes(q) || t.email?.toLowerCase().includes(q) ||
                t.phone?.toLowerCase().includes(q) || String(t.uuid || '').includes(q) ||
                String(t.employee_id || '').toLowerCase().includes(q);
        })();

        const matchesSite = (() => {
            if (!tenantFilterSiteId) return true;
            const tCampId = t.camp_id?.id || t.camp_id?._id || t.camp_id;
            return tCampId === tenantFilterSiteId;
        })();

        const matchesZone = (() => {
            if (!tenantFilterZoneId) return true;
            const tZoneId = t.zone_id?.id || t.zone_id?._id || t.zone_id;
            return tZoneId === tenantFilterZoneId;
        })();

        const matchesBuilding = (() => {
            if (!tenantFilterBuildingId) return true;
            const tBuildingId = t.building_id?.id || t.building_id?._id || t.building_id;
            return tBuildingId === tenantFilterBuildingId;
        })();

        const matchesRoom = (() => {
            if (!tenantFilterRoomId) return true;
            const tRoomId = t.room_id?.id || t.room_id?._id || t.room_id;
            return tRoomId === tenantFilterRoomId;
        })();

        const matchesStatus = (() => {
            if (!tenantFilterStatus) return true;
            return Number(t.status) === Number(tenantFilterStatus);
        })();

        const matchesCompany = (() => {
            if (!tenantFilterCompanyId) return true;
            const tCompanyId = t.company_id?.id || t.company_id?._id || t.company_id;
            return tCompanyId === tenantFilterCompanyId;
        })();

        return matchesSearch && matchesSite && matchesZone && matchesBuilding && matchesRoom && matchesStatus && matchesCompany;
    }), [tenants, tenantSearchQuery, tenantFilterSiteId, tenantFilterZoneId, tenantFilterBuildingId, tenantFilterRoomId, tenantFilterStatus, tenantFilterCompanyId]);

    const paginatedRooms = useMemo(() => filteredRooms.slice((roomPage - 1) * roomLimit, roomPage * roomLimit), [filteredRooms, roomPage]);
    const paginatedTenants = useMemo(() => filteredTenants.slice((tenantPage - 1) * tenantLimit, tenantPage * tenantLimit), [filteredTenants, tenantPage]);

    const totalAvailableBeds = useMemo(() =>
        selectedRooms.reduce((sum, r) => sum + (r.available_space !== undefined ? r.available_space : r.occupancy || 0), 0),
        [selectedRooms]);

    const targetCompany = useMemo(() => selectedRooms.length > 0 ? (selectedRooms[0].company_id || null) : null, [selectedRooms]);

    const companyValidationError = useMemo(() => {
        if (selectedRooms.length <= 1) return null;
        const ids = selectedRooms.map(r => r.company_id?.id || r.company_id?._id || null);
        return new Set(ids).size > 1 ? 'Rooms from different companies or owner status cannot be selected together.' : null;
    }, [selectedRooms]);

    // ─── Room type mismatch check ──────────────────────────────────────────────
    const checkRoomTypeMismatch = useCallback((tenant) => {
        if (selectedRooms.length === 0) return false;
        const activeTypes = Array.from(new Set(selectedRooms.map(r => r.room_type || r.type || 'Standard')));
        const hasSpecial = activeTypes.some(t => t && t !== 'Standard' && t !== 'N/A');
        if (!hasSpecial) return false;
        const tState = (tenant.country_state || '').toLowerCase();
        const tNat = (tenant.nationality || '').toLowerCase();
        return !activeTypes.some(rType => {
            const rt = rType.toLowerCase();
            if (rt === 'standard' || rt === 'n/a') return true;
            if (tState.includes(rt) || tNat.includes(rt)) return true;
            if (rt === 'malayalam' && (tState.includes('kerala') || tState.includes('kl'))) return true;
            if (rt === 'hindi' && (tNat.includes('india') || tState.includes('up') || tState.includes('bihar') || tState.includes('delhi'))) return true;
            return false;
        });
    }, [selectedRooms]);

    // ─── Toggles ───────────────────────────────────────────────────────────────
    const handleRoomToggle = (room) => {
        const id = room.id || room._id;
        setSelectedRooms(prev => prev.some(r => (r.id || r._id) === id) ? prev.filter(r => (r.id || r._id) !== id) : [...prev, room]);
    };

    const handleTenantToggle = (tenant) => {
        const id = tenant.id || tenant._id;
        if (tenant.passport_verification_status !== 'Verified') {
            toast.error("Passport document must be verified before room allocation.");
            return;
        }

        const isCurrentlySelected = selectedTenants.some(t => (t.id || t._id) === id);
        if (!isCurrentlySelected && targetCompany) {
            const targetCompanyId = targetCompany.id || targetCompany._id;
            const tenantCompanyId = tenant.company_id?.id || tenant.company_id?._id || tenant.company_id;

            if (tenantCompanyId !== targetCompanyId) {
                const hasNoCompany = !tenantCompanyId;
                setPendingConfirmation({
                    type: 'single',
                    title: hasNoCompany ? 'Assign Tenant to Company?' : 'Move Tenant to Different Company?',
                    message: hasNoCompany
                        ? `"${tenant.name}" currently has no company assigned. Selecting them will automatically assign them to "${targetCompany.company_name}" when the allocation is processed. Do you want to proceed?`
                        : `"${tenant.name}" belongs to a different company. Selecting them will automatically move them to "${targetCompany.company_name}" when the allocation is processed. Do you want to proceed?`,
                    onConfirm: () => {
                        setSelectedTenants(prev => {
                            if (prev.length >= totalAvailableBeds) {
                                toast.error(`Selection limit reached. Max ${totalAvailableBeds} tenants.`);
                                return prev;
                            }
                            return [...prev, tenant];
                        });
                        setPendingConfirmation(null);
                    },
                    onCancel: () => {
                        setPendingConfirmation(null);
                    }
                });
                return;
            }
        }

        setSelectedTenants(prev => {
            if (prev.some(t => (t.id || t._id) === id)) return prev.filter(t => (t.id || t._id) !== id);
            if (prev.length >= totalAvailableBeds) {
                toast.error(`Selection limit reached. Max ${totalAvailableBeds} tenants.`);
                return prev;
            }
            return [...prev, tenant];
        });
    };

    const handleSelectAllRooms = (e) => setSelectedRooms(e.target.checked ? filteredRooms : []);

    const handleSelectAllTenants = (e) => {
        if (e.target.checked) {
            const selectable = filteredTenants.filter(t => t.passport_verification_status === 'Verified');

            if (targetCompany) {
                const targetCompanyId = targetCompany.id || targetCompany._id;
                const mismatchedTenants = selectable.filter(t => {
                    const tenantCompanyId = t.company_id?.id || t.company_id?._id || t.company_id;
                    return tenantCompanyId !== targetCompanyId;
                });

                if (mismatchedTenants.length > 0) {
                    setPendingConfirmation({
                        type: 'all',
                        title: 'Move Multiple Tenants?',
                        message: `Some selected tenants do not belong to "${targetCompany.company_name}". Do you want to select them and automatically move them to this company?`,
                        onConfirm: () => {
                            setSelectedTenants(selectable.slice(0, totalAvailableBeds));
                            setPendingConfirmation(null);
                        },
                        onCancel: () => {
                            const matched = selectable.filter(t => {
                                const tenantCompanyId = t.company_id?.id || t.company_id?._id || t.company_id;
                                return tenantCompanyId === targetCompanyId;
                            });
                            setSelectedTenants(matched.slice(0, totalAvailableBeds));
                            setPendingConfirmation(null);
                        }
                    });
                    return;
                }
            }
            setSelectedTenants(selectable.slice(0, totalAvailableBeds));
        } else {
            setSelectedTenants([]);
        }
    };

    // ─── Bulk assign ───────────────────────────────────────────────────────────
    const handleAssignBulk = async () => {
        if (!selectedTenants.length || !selectedRooms.length) return;
        setIsMatching(true);
        setError('');
        try {
            console.log("Selected Rooms:", selectedRooms);
            console.log("Selected Tenants:", selectedTenants);

            const results = await Promise.all(
                selectedRooms.map(room => {
                    const rId = room.id || room._id;
                    console.log("Fetching beds for room ID:", rId);
                    return getBeds({ room_id: rId, limit: 100 });
                })
            );

            console.log("Raw getBeds API results:", results);

            const availableBeds = results.flatMap((res, idx) => {
                const room = selectedRooms[idx];
                const bedsArray = parseArray(res);
                console.log(`Parsed beds for room ${room.room_number || idx}:`, bedsArray);
                const filtered = bedsArray.filter(b => b.status === 'available' || !b.tenant_id);
                console.log(`Filtered available beds for room ${room.room_number || idx}:`, filtered);
                return filtered.map(bed => ({ ...bed, room_id: room }));
            });

            console.log("Total availableBeds combined:", availableBeds);
            if (availableBeds.length < selectedTenants.length) {
                console.log("available beds", availableBeds.length);
                console.log("selected tenants", selectedTenants.length);
                throw new Error(`Not enough available beds. Available: ${availableBeds.length}, Required: ${selectedTenants.length}`);
            }
            const assignments = selectedTenants.map((t, idx) => {
                const bed = availableBeds[idx];
                return { tenantId: t.id || t._id, tenantName: t.name, bedId: bed.id || bed._id, roomId: bed.room_id?.id || bed.room_id?._id || bed.room_id, bedNumber: bed.bed_number, room: bed.room_id };
            });
            const newJob = {
                id: 'allocation_job_' + Date.now(),
                status: 'Processing',
                processed: 0,
                total: assignments.length,
                selectedCompany: targetCompany || { company_name: 'Owner (Non-Company)' },
                assignments, assignmentDate, adminOverride: true, errorMessage: null, loading: false
            };
            localStorage.setItem('active_allocation_job', JSON.stringify(newJob));
            window.dispatchEvent(new Event('active_allocation_job_changed'));
            toast.success('Bulk allocation task scheduled successfully!');
        } catch (e) {
            console.error(e);
            setError(e.message || 'Failed to match available beds. Please try again.');
        } finally {
            setIsMatching(false);
        }
    };

    // ─── Active job UI ─────────────────────────────────────────────────────────
    if (activeJob) {
        const pct = Math.min(Math.round((activeJob.processed / activeJob.total) * 100), 100);
        return (
            <div className="max-w-[1920px] mx-auto p-6 md:p-8 animate-fade-in text-gray-800 dark:text-gray-100 font-sans min-h-screen transition-colors duration-200">
                <div className="mb-8 flex items-center gap-3">
                    <button onClick={() => navigate('/client/rooms')} className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 shadow-xs hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                        <ArrowLeft size={16} />
                    </button>
                    <div>
                        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-white font-bold">Allocation Progress</h1>
                        <p className="text-sm text-gray-400 mt-0.5">Bulk tenant-room allocation task is currently running in the background.</p>
                    </div>
                </div>

                <div className="max-w-xl mx-auto bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-3xl p-8 shadow-xl space-y-6">
                    {/* Locked Target Entity Card */}
                    <div className="bg-gray-50/50 dark:bg-gray-900/40 p-5 rounded-2xl border border-gray-100 dark:border-gray-800/80 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                            <Users size={22} />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Locked Target Entity</span>
                            <strong className="text-base text-gray-800 dark:text-white truncate mt-0.5">
                                {activeJob.selectedCompany?.company_name || 'Owner (Non-Company) Tenants'}
                            </strong>
                            <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                Total Allocations Scheduled: <span className="font-bold text-gray-700 dark:text-gray-200">{activeJob.total}</span>
                            </span>
                        </div>
                    </div>

                    {/* Progress Bar and Status */}
                    <div className="bg-gray-50/30 dark:bg-gray-900/20 p-5 rounded-2xl border border-gray-150/50 dark:border-gray-800/50 space-y-4">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                {activeJob.status === 'Processing' && (
                                    <div className="flex items-center gap-2.5">
                                        <div className="relative flex h-2.5 w-2.5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-violet-500"></span>
                                        </div>
                                        <span className="text-sm font-bold text-violet-600 dark:text-violet-400">Allocating Beds...</span>
                                    </div>
                                )}
                                {activeJob.status === 'Completed' && (
                                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-450 font-bold">
                                        <CheckCircle2 size={16} className="text-emerald-500" />
                                        <span className="text-sm">Allocation Completed!</span>
                                    </div>
                                )}
                                {activeJob.status === 'Failed' && (
                                    <div className="flex items-center gap-2 text-rose-500 font-bold">
                                        <AlertCircle size={16} />
                                        <span className="text-sm">Allocation Failed</span>
                                    </div>
                                )}
                            </div>
                            <span className="px-2.5 py-0.5 rounded-full bg-violet-50 dark:bg-violet-500/10 text-xs font-bold text-violet-600 dark:text-violet-400">
                                {pct}% Done ({activeJob.processed}/{activeJob.total})
                            </span>
                        </div>

                        <div className="w-full h-3 bg-gray-100 dark:bg-gray-850 rounded-full overflow-hidden relative">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ease-out relative ${activeJob.status === 'Failed'
                                        ? 'bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]'
                                        : activeJob.status === 'Completed'
                                            ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                                            : 'bg-gradient-to-r from-violet-500 to-indigo-500 shadow-[0_0_8px_rgba(139,92,246,0.4)] animate-pulse'
                                    }`}
                                style={{ width: `${pct}%` }}
                            />
                        </div>
                    </div>

                    {activeJob.status === 'Failed' && activeJob.errorMessage && (
                        <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 p-4 rounded-xl flex items-start gap-3">
                            <AlertCircle className="text-rose-500 shrink-0 mt-0.5" size={18} />
                            <div>
                                <h4 className="text-sm font-semibold text-rose-700 dark:text-rose-400">Queue Stopped Due to Error</h4>
                                <p className="text-xs text-rose-600 dark:text-rose-300 mt-1">{activeJob.errorMessage}</p>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-150 dark:border-gray-700/60">
                        {(activeJob.status === 'Completed' || activeJob.status === 'Failed') && (
                            <button
                                onClick={() => {
                                    localStorage.removeItem('active_allocation_job');
                                    window.dispatchEvent(new Event('active_allocation_job_changed'));
                                    setActiveJob(null);
                                    resetWizard();
                                }}
                                className="px-5 py-2.5 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-xl transition-all border border-gray-200 dark:border-gray-700 shadow-xs hover:border-gray-300 dark:hover:border-gray-650"
                            >
                                Clear & Restart
                            </button>
                        )}
                        <button onClick={() => navigate('/client/rooms')} className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl transition-all shadow-md hover:-translate-y-0.5 active:translate-y-0">
                            Return to Rooms
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // ─── Main wizard UI ────────────────────────────────────────────────────────
    const stepConfig = [
        { label: 'Select Rooms' },
        { label: 'Select Tenants' },
        { label: 'Review & Confirm' },
    ];

    return (
        <div className="max-w-[1920px] mx-auto p-6 md:p-8 animate-fade-in text-slate-800 dark:text-slate-100 h-screen flex flex-col overflow-hidden relative font-sans transition-colors duration-200">

            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-6 shrink-0 border-b border-slate-200 dark:border-slate-800/40 pb-5">
                <div>
                    <h1 className="text-2xl md:text-3xl text-slate-850 dark:text-white font-bold">Bulk Tenant Allocation</h1>
                    <p className="text-xs font-semibold text-slate-400 mt-0.5">Allocate multiple tenants to multiple rooms in one go</p>
                </div>

                {/* Step tracker */}
                <div className="flex items-center gap-4 bg-slate-50/50 dark:bg-slate-900/35 px-5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs shrink-0 select-none">
                    {stepConfig.map((s, i) => {
                        const n = i + 1;
                        const isActive = step === n;
                        const isDone = step > n;
                        return (
                            <React.Fragment key={n}>
                                {i > 0 && <div className="w-8 h-px bg-slate-200 dark:bg-slate-850 shrink-0" />}
                                <div className={`flex items-center gap-2 text-xs ${isActive ? 'text-slate-800 dark:text-white font-bold' : isDone ? 'text-green-600 dark:text-green-450 font-semibold' : 'text-slate-400 dark:text-slate-500 font-medium'}`}>
                                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${isActive ? 'bg-violet-600 text-white font-bold shadow-xs shadow-violet-650/15' : isDone ? 'bg-green-500 text-white' : 'border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-550'}`}>
                                        {isDone ? <Check size={10} strokeWidth={3} /> : n}
                                    </span>
                                    {s.label}
                                </div>
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>

            {/* Carousel */}
            <div className="flex-1 overflow-hidden relative w-full min-h-0">
                <div
                    className="h-full flex transition-transform duration-500 ease-in-out"
                    style={{ width: '300%', transform: `translateX(-${(step - 1) * 33.333}%)` }}
                >
                    <RoomSelectStep
                        onCancel={resetWizard}
                        onNext={() => {
                            setRoomsSnapshot([...selectedRooms]);
                            setStep(2);
                        }}
                        camps={camps} zones={zones} buildings={buildings} companies={companies}
                        siteId={siteId} setSiteId={setSiteId}
                        zoneId={zoneId} setZoneId={setZoneId}
                        buildingId={buildingId} setBuildingId={setBuildingId}
                        companyFilterId={companyFilterId} setCompanyFilterId={setCompanyFilterId}
                        roomStatuses={roomStatusOptions}
                        selectedRoomStatusId={roomStatusFilterId}
                        setSelectedRoomStatusId={setRoomStatusFilterId}
                        searchTerm={searchTerm} setSearchTerm={setSearchTerm}
                        showOnlySelected={showOnlySelected} setShowOnlySelected={setShowOnlySelected}
                        onRefresh={fetchRoomsList}
                        loadingRooms={loadingRooms}
                        filteredRooms={filteredRooms}
                        paginatedRooms={paginatedRooms}
                        roomPage={roomPage} setRoomPage={setRoomPage}
                        roomLimit={roomLimit}
                        selectedRooms={selectedRooms} setSelectedRooms={setSelectedRooms}
                        handleRoomToggle={handleRoomToggle}
                        handleSelectAllRooms={handleSelectAllRooms}
                        companyValidationError={companyValidationError}
                        totalAvailableBeds={totalAvailableBeds}
                        targetCompany={targetCompany}
                    />

                    <TenantSelectStep
                        onCancel={resetWizard}
                        onBack={() => setStep(1)}
                        onNext={() => setStep(3)}
                        loadingTenants={loadingTenants}
                        filteredTenants={filteredTenants}
                        paginatedTenants={paginatedTenants}
                        tenantPage={tenantPage} setTenantPage={setTenantPage}
                        tenantLimit={tenantLimit}
                        tenantSearchQuery={tenantSearchQuery} setTenantSearchQuery={setTenantSearchQuery}
                        selectedTenants={selectedTenants} setSelectedTenants={setSelectedTenants}
                        handleTenantToggle={handleTenantToggle}
                        handleSelectAllTenants={handleSelectAllTenants}
                        totalAvailableBeds={totalAvailableBeds}
                        targetCompany={targetCompany}
                        selectedRooms={selectedRooms}
                        checkRoomTypeMismatch={checkRoomTypeMismatch}
                        camps={camps}
                        tenantFilterSiteId={tenantFilterSiteId}
                        setTenantFilterSiteId={setTenantFilterSiteId}
                        tenantFilterStatus={tenantFilterStatus}
                        setTenantFilterStatus={setTenantFilterStatus}
                        tenantFilterCompanyId={tenantFilterCompanyId}
                        setTenantFilterCompanyId={setTenantFilterCompanyId}
                        companies={companies}
                        onViewTenantDetail={handleViewTenantDetail}
                    />

                    <ReviewStep
                        onCancel={resetWizard}
                        onBack={() => setStep(2)}
                        onSubmit={handleAssignBulk}
                        isMatching={isMatching}
                        error={error}
                        selectedRooms={selectedRooms}
                        selectedTenants={selectedTenants}
                        totalAvailableBeds={totalAvailableBeds}
                        targetCompany={targetCompany}
                        assignmentDate={assignmentDate} setAssignmentDate={setAssignmentDate}
                    />
                </div>
            </div>

            {/* Selected rooms detail overlay */}
            {showSelectedRoomsDetail && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl flex flex-col max-h-[75vh]">
                        <div className="flex justify-between items-center border-b border-gray-800 pb-3 mb-4 shrink-0">
                            <div>
                                <h3 className="text-sm font-extrabold text-white">Selected Rooms Detail</h3>
                                <p className="text-[10px] text-gray-500 mt-0.5">All currently selected rooms</p>
                            </div>
                            <button onClick={() => setShowSelectedRoomsDetail(false)} className="p-1 rounded-full hover:bg-gray-800 text-gray-550 transition-colors">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto min-h-0 space-y-2 pr-1">
                            {selectedRooms.map(room => (
                                <div
                                    key={room.id || room._id}
                                    className="p-3 border border-gray-800 bg-slate-900/40 rounded-xl flex items-center justify-between text-xs hover:border-violet-500/30 transition-all cursor-pointer font-medium"
                                    onClick={() => { setShowSelectedRoomsDetail(false); navigate(`/client/rooms/${room.id || room._id}`); }}
                                >
                                    <div>
                                        <strong className="text-white text-sm">Room {room.room_number}</strong>
                                        <span className="text-[10px] text-gray-500 block mt-0.5 font-medium">Block {room.building_id?.building_name || '—'} - Floor {room.floor || 0} ({room.company_id?.company_name || 'Owner Room'})</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-emerald-500 font-extrabold text-xs block">{room.available_space} Beds</span>
                                        <span className="text-[10px] text-blue-400 hover:underline">View Beds</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-3 border-t border-gray-800 flex justify-end shrink-0">
                            <button onClick={() => setShowSelectedRoomsDetail(false)} className="px-4 py-2 bg-gray-800 text-gray-300 text-xs font-bold rounded-xl hover:bg-gray-700 transition-all shadow-sm">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* View beds overlay */}
            {viewBedsRoom && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl flex flex-col max-h-[80vh] font-medium">
                        <div className="flex justify-between items-center border-b border-gray-800 pb-3 mb-4 shrink-0">
                            <div>
                                <h3 className="text-xs font-extrabold text-white">Beds in Room {viewBedsRoom.room_number}</h3>
                                <p className="text-[9px] text-gray-500 mt-0.5">Block {viewBedsRoom.building_id?.building_name || '—'} - Floor {viewBedsRoom.floor || 0}</p>
                            </div>
                            <button onClick={() => setViewBedsRoom(null)} className="p-1 rounded-full hover:bg-gray-800 text-gray-550 transition-colors">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto min-h-0 space-y-2.5 pr-1">
                            {loadingBeds ? (
                                <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-500 font-bold">
                                    <Loader2 className="animate-spin text-indigo-500" size={24} />
                                    <span className="text-xs">Loading beds status...</span>
                                </div>
                            ) : roomBeds.length === 0 ? (
                                <div className="text-center py-12 text-xs italic text-gray-500">No beds registered in this room.</div>
                            ) : (
                                roomBeds.map(bed => (
                                    <div key={bed.id || bed._id} className="p-3 border border-gray-800 rounded-2xl flex items-center justify-between text-xs bg-slate-900/40">
                                        <div className="flex items-center gap-2">
                                            <BedDouble size={14} className="text-indigo-500" />
                                            <span className="font-bold text-gray-300">Bed {bed.bed_number}</span>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${bed.status === 'available' || !bed.tenant_id ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' : 'bg-rose-500/10 text-rose-500 border border-rose-500/10'}`}>
                                            {bed.status === 'available' || !bed.tenant_id ? 'Available' : 'Occupied'}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="mt-4 pt-3 border-t border-gray-800 flex justify-end shrink-0">
                            <button onClick={() => setViewBedsRoom(null)} className="px-4 py-2 bg-gray-800 text-gray-300 text-xs font-bold rounded-xl hover:bg-gray-700 transition-all shadow-sm">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Custom Mismatch Confirmation Modal */}
            {pendingConfirmation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-[2px] animate-fade-in select-none">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-150 dark:border-gray-700/60 shadow-2xl max-w-lg w-full p-6 transform transition-all scale-100 duration-350">
                        <div className="flex items-start gap-4 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center shrink-0">
                                <AlertCircle className="text-amber-600 dark:text-amber-400" size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-800 dark:text-white leading-snug">
                                    {pendingConfirmation.title}
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2.5 leading-relaxed font-medium">
                                    {pendingConfirmation.message}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                onClick={pendingConfirmation.onCancel}
                                className="btn border border-gray-205 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/60 text-gray-500 dark:text-gray-400 px-4 py-2 text-xs font-bold transition-all active:scale-95 rounded-xl bg-transparent"
                            >
                                {pendingConfirmation.type === 'all' ? 'Select Matched Only' : 'Cancel'}
                            </button>
                            <button
                                onClick={pendingConfirmation.onConfirm}
                                className="btn bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 text-xs font-bold transition-all active:scale-95 shadow-sm rounded-xl border border-transparent"
                            >
                                {pendingConfirmation.type === 'all' ? 'Select All & Move' : 'Proceed'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Detailed Tenant Info Modal */}
            <ModalBasic id="detail-tenant-modal" modalOpen={detailModalOpen} setModalOpen={setDetailModalOpen} title="Detailed Information">
                {tenantDetailLoading ? (
                    <div className="flex flex-col justify-center items-center h-48 gap-2">
                        <Loader2 className="animate-spin text-indigo-500" size={24} />
                        <span className="text-xs text-gray-400">Loading tenant details...</span>
                    </div>
                ) : (
                    <TenantDetail tenant={selectedTenantForDetail} showAssignment={false} />
                )}
                <div className="px-5 py-4 border-t border-gray-150 dark:border-gray-800">
                    <div className="flex justify-end gap-2 text-sm font-medium">
                        <button onClick={() => setDetailModalOpen(false)} className="px-4 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-xl transition-all border border-gray-200 dark:border-gray-700 shadow-xs hover:border-gray-300 dark:hover:border-gray-650 cursor-pointer">
                            Close Details
                        </button>
                        {selectedTenantForDetail && (
                            <button
                                onClick={() => {
                                    setDetailModalOpen(false);
                                    navigate(`/client/tenants/${selectedTenantForDetail.id || selectedTenantForDetail._id}`);
                                }}
                                className="px-4 py-2 bg-violet-600 hover:bg-violet-750 text-white text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                            >
                                View Full Profile
                            </button>
                        )}
                    </div>
                </div>
            </ModalBasic>
        </div>
    );
}

export default BulkAllocation;
