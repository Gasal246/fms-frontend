import { useState, useMemo, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getTenants, createTenant, editTenant, removeTenant, clearTenantError, getTenantById, getBasicTenantById, mapTenantToFrontend, setFilters as setTenantFilters } from '../../features/tenants/tenantSlice';
import { fetchCamps } from '../../features/camps/campThunk';
import { fetchZones } from '../../features/zones/zoneThunk';
import { fetchBuildingsList } from '../../features/buildings/buildingThunk';
import { fetchRooms } from '../../features/rooms/roomThunk';
import { fetchBeds } from '../../features/beds/bedThunk';
import { setFilters } from '../../features/rooms/roomSlice';
import { getCompanies } from '../../features/companies/companyThunk';
import ModalBasic from '../../components/ModalBasic';
import { AlertTriangle, BedDouble, DoorOpen, ArrowRight, Plus, RotateCcw, Search } from 'lucide-react';

const BED_TYPE_LABELS = {
    SINGLE_BED: "Single Bed",
    BUNK_UPPER: "Bunk Bed - Upper",
    BUNK_LOWER: "Bunk Bed - Lower"
};

// Data
import { EMPTY_FORM } from '../../utils/constants';

// Components
import TenantFilters from './components/TenantFilters';
import TenantTabs from './components/TenantTabs';
import TenantTable from './components/TenantTable';
import TenantCard from './components/TenantCard';
import TenantForm from './components/TenantForm';
import TenantDetail from './components/TenantDetail';
import AssignForm from './components/AssignForm';
import PaginationClassic from '../../components/PaginationClassic';
import AvatarUpload from '../../components/upload/AvatarUpload';
import { useToast } from '../../context/ToastContext';

// Hooks
import { usePermissions } from '../../hooks/usePermissions';

const INITIAL_ONBOARDING_FORM = {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    nationality: '',
    gender: '',
    dob: '',
    company_id: '',
    camp_id: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    type: 'individual',
    allocated: false,
    employee_id: '',
};

const calculateAge = (dobString) => {
    if (!dobString) return 0;
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
};


// ─── Main Component ───────────────────────────────────────────
function Tenants() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const toast = useToast();
    const { tenants: reduxTenants, total, status, error: tenantError } = useSelector(state => state.tenants);
    const { beds: tenantBeds } = useSelector(state => state.beds);
    const { role, userId } = useSelector(state => state.auth);
    const selectedTenantBed = (tenantBeds && tenantBeds.length > 0) ? tenantBeds[0] : null;
    // ─── Real data from Redux ──────────────────────────────────
    const rawCamps = useSelector(state => state.camps?.camps || []);
    const rawZones = useSelector(state => state.zones?.zones || []);
    const rawBuildings = useSelector(state => state.buildings?.buildingsList || []);
    const rawRooms = useSelector(state => state.rooms?.rooms || []);

    // Normalise to { id, name } shape used by TenantFilters / DropdownClassic
    const allSites = useMemo(() => rawCamps.map(c => ({ id: c.id || c._id, name: c.name || c.camp_name })), [rawCamps]);
    const allZones = useMemo(() => rawZones.map(z => ({ id: z.id || z._id, name: z.name || z.zone_name })), [rawZones]);

    const allBuildings = useMemo(() => rawBuildings.map(b => ({ id: b.id || b._id, name: b.name || b.building_name })), [rawBuildings]);
    const allRooms = useMemo(() => rawRooms.map(r => ({ id: r.id || r._id, name: r.name || r.room_number || r.room_name, buildingId: r.buildingId || r.building_id })), [rawRooms]);

    const { filters: tenantFilters } = useSelector(state => state.tenants);
    const {
        currentPage = 1,
        searchQuery = '',
        activeTab = 'all',
        filterSite = null,
        filterZone = null,
        filterBuilding = null,
        filterRoom = null,
        filterStatus = null,
        filterCompany = null,
        viewMode = 'list',
        sortField = 'createdAt',
        sortDir = 'desc',
    } = tenantFilters || {};

    const limit = 12;

    const setCurrentPage = useCallback((val) => dispatch(setTenantFilters({ currentPage: val })), [dispatch]);
    const setViewMode = useCallback((val) => dispatch(setTenantFilters({ viewMode: val })), [dispatch]);
    const setSearchQuery = useCallback((val) => dispatch(setTenantFilters({ searchQuery: val })), [dispatch]);
    const setActiveTab = useCallback((val) => dispatch(setTenantFilters({ activeTab: val })), [dispatch]);
    const setSortField = useCallback((val) => dispatch(setTenantFilters({ sortField: val })), [dispatch]);
    const setSortDir = useCallback((val) => dispatch(setTenantFilters({ sortDir: val })), [dispatch]);
    const setFilterSite = useCallback((val) => dispatch(setTenantFilters({ filterSite: val })), [dispatch]);
    const setFilterZone = useCallback((val) => dispatch(setTenantFilters({ filterZone: val })), [dispatch]);
    const setFilterBuilding = useCallback((val) => dispatch(setTenantFilters({ filterBuilding: val })), [dispatch]);
    const setFilterRoom = useCallback((val) => dispatch(setTenantFilters({ filterRoom: val })), [dispatch]);
    const setFilterStatus = useCallback((val) => dispatch(setTenantFilters({ filterStatus: val })), [dispatch]);
    const setFilterCompany = useCallback((val) => dispatch(setTenantFilters({ filterCompany: val })), [dispatch]);
    const { companies } = useSelector(state => state.companies || { companies: [] });
    const allCompanies = useMemo(() => Array.isArray(companies) ? companies : [], [companies]);
    // ─── Fetch lookup data on mount ───────────────────────────
    useEffect(() => {
        dispatch(fetchCamps({ limit: 200 }));
        dispatch(fetchZones({ limit: 200 }));
        dispatch(fetchBuildingsList({ limit: 200 }));
        dispatch(fetchRooms({ limit: 200 }));
        dispatch(getCompanies());
    }, [dispatch]);

    // ─── Fetch tenants whenever filters / pagination change ───
    useEffect(() => {
        const timer = setTimeout(() => {
            const params = {
                page: currentPage,
                limit,
                // Only add search if non-empty (API call will strip nulls anyway)
                ...(searchQuery && { search: searchQuery }),
            };

            if (activeTab === 'allocated') {
                params.allocation_status = true;
            }
            if (activeTab === 'unallocated') {
                params.allocation_status = false;
            }

            // Use backend-expected param names: site, zone, building, room
            if (filterSite) params.site = filterSite;
            if (filterZone) params.zone = filterZone;
            if (filterBuilding) params.building = filterBuilding;
            if (filterRoom) params.room = filterRoom;
            if (filterStatus !== null && filterStatus !== undefined) params.status = filterStatus;
            if (filterCompany) params.company_id = filterCompany;

            if (!filterCompany) {
                if (role?.role_slug === 'ROLE_COMPANY' && userId) {
                    params.company_id = userId;
                } else {
                    params.company_id = 'all';
                }
            }

            dispatch(getTenants(params));
        }, 400);

        return () => clearTimeout(timer);
    }, [dispatch, currentPage, searchQuery, activeTab, filterSite, filterZone, filterBuilding, filterRoom, filterStatus, filterCompany]);

    const handleSearchChange = (val) => {
        setSearchQuery(val);
        setCurrentPage(1);
    };

    const handleTabChange = (key) => {
        setActiveTab(key);
        setCurrentPage(1);
    };

    // Modals
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editConfirmModalOpen, setEditConfirmModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [editProfilePicModalOpen, setEditProfilePicModalOpen] = useState(false);
    const [unsavedChangesModalOpen, setUnsavedChangesModalOpen] = useState(false);
    const [isFormDirty, setIsFormDirty] = useState(false);
    const [selectedTenant, setSelectedTenant] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [submittingEdit, setSubmittingEdit] = useState(false);
    const [form, setForm] = useState({ ...INITIAL_ONBOARDING_FORM });
    const [assignForm, setAssignForm] = useState({ siteId: '', zoneId: '', buildingId: '', roomId: '', bedId: '' });

    const handleEditModalClose = (open) => {
        if (!open && isFormDirty) {
            setUnsavedChangesModalOpen(true);
        } else {
            setEditModalOpen(open);
            if (!open) setIsFormDirty(false);
        }
    };

    const handleProfilePicClick = (tenant) => {
        setSelectedTenant(tenant);
        setForm({ ...tenant, user_image: tenant.user_image || tenant.image || tenant.profile_picture || null });
        setEditProfilePicModalOpen(true);
    };

    const handleProfilePicSubmit = async () => {
        setSubmittingEdit(true);
        try {
            await dispatch(editTenant({ 
                id: selectedTenant.id || selectedTenant._id, 
                data: { user_image: form.user_image || '' } 
            })).unwrap();
            
            toast.success("Profile picture updated successfully");
            setEditProfilePicModalOpen(false);
            // No need to dispatch getTenants, the editTenant reducer already updates the local state
        } catch (error) {
            toast.error(typeof error === 'string' ? error : "Failed to update profile picture");
        } finally {
            setSubmittingEdit(false);
        }
    };

    // ─── Cascading filter options (server-side re-fetch pattern) ─
    // Rooms are still filtered client-side since buildings are pre-loaded
    const filteredRooms = useMemo(() => filterBuilding ? allRooms.filter(r => r.buildingId === filterBuilding) : allRooms, [filterBuilding, allRooms]);

    // ─── Filter handlers — re-fetch child lists server-side ───
    const handleSiteChange = useCallback((v) => {
        setFilterSite(v);
        setFilterZone(null);
        setFilterBuilding(null);
        setFilterRoom(null);
        setCurrentPage(1);
        // Re-fetch zones scoped to the selected camp
        dispatch(fetchZones(v ? { camp_id: v, limit: 200 } : { limit: 200 }));
        // Reset buildings & rooms to full list
        dispatch(fetchBuildingsList({ limit: 200 }));
        dispatch(fetchRooms({ limit: 200 }));
    }, [dispatch]);

    const handleZoneChange = useCallback((v) => {
        setFilterZone(v);
        setFilterBuilding(null);
        setFilterRoom(null);
        setCurrentPage(1);
        // Re-fetch buildings scoped to the selected zone
        dispatch(fetchBuildingsList(v ? { zone_id: v, limit: 200 } : { limit: 200 }));
        dispatch(fetchRooms({ limit: 200 }));
    }, [dispatch]);

    const handleBuildingChange = useCallback((v) => {
        setFilterBuilding(v);
        setFilterRoom(null);
        setCurrentPage(1);
    }, []);

    const handleRoomChange = useCallback((v) => { setFilterRoom(v); setCurrentPage(1); }, []);

    const clearAllFilters = useCallback(() => {
        setFilterSite(null);
        setFilterZone(null);
        setFilterBuilding(null);
        setFilterRoom(null);
        setFilterStatus(null);
        setFilterCompany(null);
        setCurrentPage(1);
        // Restore full lists
        dispatch(fetchZones({ limit: 200 }));
        dispatch(fetchBuildingsList({ limit: 200 }));
        dispatch(fetchRooms({ limit: 200 }));
    }, [dispatch]);

    // ─── Processed tenants (filtered + sorted) ────────────────
    const processedTenants = useMemo(() => {
        if (!reduxTenants) return [];
        let result = [...reduxTenants];


        // Tab filter

        // Sort

        result.sort((a, b) => {
            let av = a[sortField], bv = b[sortField];
            if (typeof av === 'string') av = av.toLowerCase();
            if (typeof bv === 'string') bv = bv.toLowerCase();
            if (av < bv) return sortDir === 'asc' ? -1 : 1;
            if (av > bv) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [reduxTenants, sortField, sortDir]);

    // ─── Tab counts 
    const tabs = useMemo(() => [
        { key: 'all', label: 'All', count: activeTab === 'all' ? (total || 0) : '-' },
        { key: 'allocated', label: 'Allocated', count: activeTab === 'allocated' ? (total || 0) : '-' },
        { key: 'unallocated', label: 'Unallocated', count: activeTab === 'unallocated' ? (total || 0) : '-' },
    ], [total, activeTab]);


    // ─── Sort handler ─────────────────────────────────────────
    const toggleSort = useCallback((field) => {
        setSortField(prev => {
            if (prev === field) {
                setSortDir(d => d === 'asc' ? 'desc' : 'asc');
                return prev;
            }
            setSortDir('asc');
            return field;
        });
    }, []);

    // ─── CRUD handlers ────────────────────────────────────────
    const [validationError, setValidationError] = useState('');

    const handleAdd = useCallback(() => {
        dispatch(clearTenantError());
        setValidationError('');
        setForm({ ...INITIAL_ONBOARDING_FORM });
        setAddModalOpen(true);
    }, [dispatch]);

    const handleAddSubmit = useCallback(async () => {
        setValidationError('');
        if (
            !form.first_name ||
            !form.last_name ||
            !form.phone ||
            !form.email ||
            !form.gender ||
            !form.dob ||
            !form.nationality ||
            !form.emergency_contact_name ||
            !form.emergency_contact_phone ||
            !form.camp_id
        ) {
            setValidationError('Please fill in all required fields.');
            return;
        }

        if (form.dob && calculateAge(form.dob) < 18) {
            setValidationError('Tenant must be at least 18 years of age.');
            return;
        }

        try {
            const res = await dispatch(createTenant({
                first_name: form.first_name,
                last_name: form.last_name,
                name: `${form.first_name} ${form.last_name}`.trim(),
                email: form.email,
                password: 'DefaultPassword123!',
                country_code: 971, // Using default 971 since no form field exists
                phone: form.phone,
                nationality: form.nationality,
                gender: form.gender,
                dob: form.dob,
                emergency_contact_name: form.emergency_contact_name,
                emergency_contact_phone: form.emergency_contact_phone,
                company_name: 'N/A',
                country_id: '66f1623111d918fe6e5990af', // Defaulting since no field
                type: form.company_id ? 'client' : 'individual',
                allocation_status: false,
                country_state: form.country_state || null,
                company_id: form.company_id || null,
                contract_id: form.contract_id || null,
                camp_id: form.camp_id,
                employee_id: form.employee_id || null,
            })).unwrap();

            const newTenant = res?.data || res;
            const newId = newTenant?.id || newTenant?._id;
            toast.success('Tenant created successfully as Draft Profile');
            setAddModalOpen(false);
            if (newId) {
                navigate(`/client/tenants/${newId}`);
            }
        } catch (error) {
            console.error("Failed to create tenant:", error);
            toast.error(typeof error === 'string' ? error : (error?.message || 'Failed to create tenant'));
        }
    }, [form, dispatch, toast, navigate]);

    const handleEdit = useCallback(async (t, isAssign = false) => {
        if (isAssign) {
            if (t.passport_verification_status !== 'Verified') {
                toast.error("Passport verification required before room allocation.");
                return;
            }
            if (Number(t.status) !== 1) {
                const statusNames = { 0: 'Deleted', 2: 'Pending', 3: 'Blocked', 4: 'Deactivated', 5: 'Unverified' };
                const currentStatus = statusNames[Number(t.status)] || 'Deleted';
                toast.error(`Cannot assign room: Tenant is currently ${currentStatus}.`);
                return;
            }
        }
        dispatch(clearTenantError());
        setValidationError('');
        setSelectedTenant(t);
        if (isAssign) {
            setAssignForm({ siteId: t.siteId || '', zoneId: t.zoneId || '', buildingId: t.buildingId || '', roomId: t.roomId || '', bedId: t.bedId || '' });
            setAssignModalOpen(true);
        } else {
            setForm({ ...t });
            setEditModalOpen(true);
            setLoadingDetail(true);
            try {
                const tenantId = t.id || t._id;
                const fetched = await dispatch(getTenantById(tenantId)).unwrap();
                const mapped = mapTenantToFrontend(fetched);
                setForm(mapped);
            } catch (err) {
                console.error("Failed to fetch tenant detail:", err);
                toast.error(typeof err === 'string' ? err : (err?.message || "Failed to fetch tenant details from server."));
            } finally {
                setLoadingDetail(false);
            }
        }
    }, [dispatch, toast]);

    const handleEditSubmit = useCallback(() => {
        setValidationError('');

        const firstName = form.first_name || '';
        const lastName = form.last_name || '';
        const hasName = (firstName && lastName) || form.name;

        if (!hasName || !form.phone || !form.email || !form.gender || !form.camp_id) {
            setValidationError('Please fill in all required fields (including Camp).');
            return;
        }

        if (form.dob && calculateAge(form.dob) < 18) {
            setValidationError('Tenant must be at least 18 years of age.');
            return;
        }

        const isAllocated = selectedTenant?.allocated || selectedTenant?.allocation_status === true || selectedTenant?.allocation_status === 'yes';
        if (isAllocated && (Number(form.status) === 0 || Number(form.status) === 4)) {
            setValidationError('An allocated tenant cannot change their status to inactive.');
            return;
        }



        setEditConfirmModalOpen(true);
    }, [form, selectedTenant]);

    const confirmEditSubmit = useCallback(async () => {
        console.log("confirmEditSubmit started! selectedTenant:", selectedTenant, "form:", form);
        if (!selectedTenant?.id && !selectedTenant?._id) {
            console.log("Aborted: no tenant ID");
            return;
        }

        console.log("Validation passed! Dispatching editTenant...");
        setSubmittingEdit(true);

        try {
            await dispatch(editTenant({
                id: selectedTenant.id || selectedTenant._id,
                data: {
                    first_name: form.first_name,
                    last_name: form.last_name,
                    name: `${form.first_name} ${form.last_name}`.trim(),
                    email: form.email,
                    phone: form.phone,
                    nationality: form.nationality,
                    dob: form.dob,
                    emergency_contact_name: form.emergency_contact_name,
                    emergency_contact_phone: form.emergency_contact_phone,
                    company_name: form.businessName || 'N/A',
                    type: form.company_id ? 'client' : 'individual',
                    allocation_status: !!form.allocated,
                    country_state: form.country_state || null,
                    company_id: form.company_id || null,
                    contract_id: form.contract_id || null,
                    camp_id: form.camp_id,
                    user_image: form.user_image || '',
                    status: form.status !== undefined ? Number(form.status) : undefined,
                    gender: form.gender,
                    contract_end_date: form.contract_end_date || null,
                    employee_id: form.employee_id || null,
                }
            })).unwrap();
            setEditConfirmModalOpen(false);
            setEditModalOpen(false);
            setTimeout(() => {
                toast.success('Tenant updated successfully');
            }, 300);
        } catch (error) {
            console.log("Edit tenant failed:", error);
            toast.error(typeof error === 'string' ? error : (error?.message || 'Failed to update tenant'));
            setEditConfirmModalOpen(false);
        } finally {
            setSubmittingEdit(false);
        }
    }, [form, selectedTenant, dispatch, toast]);

    const handleDeleteConfirm = useCallback((t) => { setSelectedTenant(t); setDeleteModalOpen(true); }, []);

    const handleDelete = useCallback(async () => {
        if (!selectedTenant?.id && !selectedTenant?._id) return;
        try {
            await dispatch(removeTenant(selectedTenant.id || selectedTenant._id)).unwrap();
            toast.success('Tenant deleted successfully');
            setDeleteModalOpen(false);
        } catch (error) {
            console.error("Failed to delete tenant:", error);
            toast.error(typeof error === 'string' ? error : (error?.message || 'Failed to delete tenant'));
        }
    }, [selectedTenant, dispatch]);

    // ─── Fetch bed info for delete warning ─────────────────────
    useEffect(() => {
        if (deleteModalOpen && selectedTenant && (selectedTenant.allocation_status === true || selectedTenant.allocation_status === 'yes')) {
            dispatch(fetchBeds({ tenant_id: selectedTenant.id || selectedTenant._id }));
        }
    }, [deleteModalOpen, selectedTenant, dispatch]);

    const handleAssignSubmit = useCallback(() => {
        // API call is handled inside AssignForm; this just closes the modal and re-fetches
        setAssignModalOpen(false);
        dispatch(getTenants({ page: currentPage, limit }));
    }, [dispatch, currentPage]);

    const handleViewDetail = useCallback(async (t) => {
        if (!t) return;
        const tenantId = t.id || t._id;
        setSelectedTenant(t);
        setDetailModalOpen(true);
        setLoadingDetail(true);
        try {
            const fetched = await dispatch(getBasicTenantById(tenantId)).unwrap();
            setSelectedTenant({
                ...fetched,
                client: fetched.company_id ? fetched.client_name : fetched.company_name,
                company_name: fetched.company_id ? fetched.company_name : 'Own User',
                type: fetched.company_id ? 'Client' : 'Individual',
                compliance_score: t.compliance_score,
            });
        } catch (err) {
            console.error("Failed to fetch tenant details:", err);
            toast.error(typeof err === 'string' ? err : (err?.message || "Failed to fetch tenant details."));
            setDetailModalOpen(false);
        } finally {
            setLoadingDetail(false);
        }
    }, [dispatch, toast]);

    const handleReset = useCallback(() => { setActiveTab('all'); setSearchQuery(''); clearAllFilters(); }, [clearAllFilters]);
    const handleRefresh = useCallback(() => {
        const params = {
            page: currentPage,
            limit,
            ...(searchQuery && { search: searchQuery }),
        };
        if (activeTab === 'allocated') { params.allocation_status = true; }
        if (activeTab === 'unallocated') { params.allocation_status = false; }
        if (filterSite) params.site = filterSite;
        if (filterZone) params.zone = filterZone;
        if (filterBuilding) params.building = filterBuilding;
        if (filterRoom) params.room = filterRoom;
        if (filterStatus !== null && filterStatus !== undefined) params.status = filterStatus;
        if (filterCompany) params.company_id = filterCompany;
        else params.company_id = role?.role_slug === 'ROLE_COMPANY' && userId ? userId : 'all';
        dispatch(getTenants(params));
    }, [dispatch, currentPage, limit, searchQuery, activeTab, filterSite, filterZone, filterBuilding, filterRoom, filterStatus, filterCompany, role, userId]);

    const { canEditTenants, canEditBeds } = usePermissions();

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 font-sans">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                <main className="grow">
                    <div className="w-full">

                        {/* Page Header */}
                        <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Tenants</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Manage all tenant records and allocations</p>
                            </div>

                            <div className="flex items-center justify-between w-full sm:w-auto gap-3">
                                {canEditTenants && (
                                    <button
                                        onClick={handleAdd}
                                        className="btn bg-violet-500 hover:bg-violet-600 text-white gap-2 shadow-lg shadow-violet-500/20"
                                    >
                                        <Plus size={18} />
                                        <span>Add Tenant</span>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Sticky Search Bar Section */}
                        <div className="sticky top-0 z-20 backdrop-blur-md -mx-6 md:-mx-8 px-6 md:px-8 py-3 mb-6 border-b border-gray-200/60 dark:border-gray-700/40 transition-all duration-300">
                            <div className="w-full max-w-md relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-gray-50 dark:bg-gray-700/40 rounded-lg transition-colors">
                                    <Search className="text-gray-400" size={16} />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search by tenant name..."
                                    value={searchQuery}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                    className="w-full pl-14 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 transition-all font-medium shadow-sm hover:shadow-md focus:ring-4 focus:ring-gray-900/5 dark:focus:ring-white/5 outline-none"
                                />
                            </div>
                        </div>

                        {/* Non-sticky Filtration Section */}
                        <div className="mb-6">
                            <TenantFilters
                                searchQuery={searchQuery}
                                onSearchChange={handleSearchChange}
                                filterSite={filterSite}
                                filterZone={filterZone}
                                filterBuilding={filterBuilding}
                                filterRoom={filterRoom}
                                filterStatus={filterStatus}
                                filterCompany={filterCompany}
                                onSiteChange={handleSiteChange}
                                onZoneChange={handleZoneChange}
                                onBuildingChange={handleBuildingChange}
                                onRoomChange={handleRoomChange}
                                onStatusChange={setFilterStatus}
                                onCompanyChange={setFilterCompany}
                                onClearFilters={clearAllFilters}
                                sites={allSites}
                                zones={allZones}
                                buildings={allBuildings}
                                rooms={filteredRooms}
                                companies={allCompanies}
                                onViewModeChange={setViewMode}
                                hideSearch={true} // Add this prop to hide the redundant search
                            />
                        </div>


                        {/* Tabs */}
                        <TenantTabs
                            tabs={tabs}
                            activeTab={activeTab}
                            onTabChange={handleTabChange}
                            onReset={handleReset}
                        />

                        {/* ═══ LIST VIEW ═══ */}
                        {viewMode === 'list' ? (
                            <TenantTable
                                tenants={processedTenants}
                                totalCount={total}
                                sortField={sortField}
                                sortDir={sortDir}
                                onSort={toggleSort}
                                onView={handleViewDetail}
                                onEdit={handleEdit}
                                onDelete={handleDeleteConfirm}
                                canEdit={canEditTenants}
                                canEditBeds={canEditBeds}
                                isLoading={status === 'loading'}
                                onProfilePicClick={handleProfilePicClick}
                            />
                        ) : (

                            /* ═══ TILES VIEW ═══ */
                            <div className="grid grid-cols-12 gap-5 animate-fade-in">
                                {status === 'loading' ? (
                                    <div className="col-span-full flex flex-col items-center justify-center py-12 text-gray-400 dark:text-gray-500">
                                        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                                        <span className="text-sm">Loading tenants...</span>
                                    </div>
                                ) : processedTenants.map(tenant => (
                                    <TenantCard
                                        key={tenant.id || tenant._id}
                                        tenant={tenant}
                                        onView={handleViewDetail}
                                        onEdit={handleEdit}
                                        onDelete={handleDeleteConfirm}
                                        canEdit={canEditTenants}
                                        canEditBeds={canEditBeds}
                                        onProfilePicClick={handleProfilePicClick}
                                    />
                                ))}
                                {status !== 'loading' && processedTenants.length === 0 && (
                                    <div className="col-span-full text-center py-12 text-gray-400 dark:text-gray-500">
                                        <div className="text-lg mb-1">No tenants found</div>
                                        <div className="text-sm">Try adjusting your search or filters</div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Pagination Section - Styled like Rooms page */}
                        {processedTenants.length > 0 && (
                            <div className="mt-8 py-6 border-t border-gray-100 dark:border-gray-800">
                                <PaginationClassic
                                    totalItems={total}
                                    itemsPerPage={limit}
                                    currentPage={currentPage}
                                    onPageChange={setCurrentPage}
                                />
                            </div>
                        )}
                    </div>
                </main>

                {/* ═══ MODALS ═══ */}
                <ModalBasic id="add-tenant-modal" modalOpen={addModalOpen} setModalOpen={setAddModalOpen} title="Add New Tenant">
                    <TenantForm key="tenant-add" form={form} setForm={setForm} onSubmit={handleAddSubmit} onCancel={() => setAddModalOpen(false)} isEdit={false} error={tenantError || validationError} />
                </ModalBasic>

                <ModalBasic id="edit-tenant-modal" modalOpen={editModalOpen} setModalOpen={handleEditModalClose} title="Edit Tenant Details">
                    {loadingDetail ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                            <span className="text-sm text-gray-500">Loading tenant details...</span>
                        </div>
                    ) : (
                        <TenantForm key={selectedTenant?.id || selectedTenant?._id || 'tenant-edit'} form={form} setForm={setForm} onSubmit={handleEditSubmit} onCancel={() => handleEditModalClose(false)} isEdit={true} error={tenantError || validationError} onDirtyChange={setIsFormDirty} />
                    )}
                </ModalBasic>

                <ModalBasic id="unsaved-changes-modal" modalOpen={unsavedChangesModalOpen} setModalOpen={setUnsavedChangesModalOpen} title="Unsaved Changes" maxWidth="max-w-sm">
                    <div className="p-5 text-center">
                        <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle size={24} />
                        </div>
                        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">You have unsaved changes</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Are you sure you want to close without updating?</p>
                        <div className="flex justify-center gap-3">
                            <button onClick={() => setUnsavedChangesModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">
                                Keep Editing
                            </button>
                            <button onClick={() => { setUnsavedChangesModalOpen(false); setEditModalOpen(false); setIsFormDirty(false); }} className="btn bg-red-600 text-white hover:bg-red-700">
                                Discard Changes
                            </button>
                        </div>
                    </div>
                </ModalBasic>

                <ModalBasic id="edit-profile-pic-modal" modalOpen={editProfilePicModalOpen} setModalOpen={setEditProfilePicModalOpen} title="Edit Profile Picture" maxWidth="max-w-sm">
                    <div className="p-5">
                        <div className="flex flex-col items-center">
                            <AvatarUpload
                                key={form?.id || form?._id || 'profile-pic-edit'}
                                currentAvatar={form.user_image || null}
                                entityType="tenant"
                                entityId={form?.id || form?._id}
                                entityName={form.name || form.first_name || 'Tenant'}
                                onSuccess={(url) => setForm(prev => ({ ...prev, user_image: url }))}
                                size={120}
                            />
                            <p className="mt-3 text-xs text-gray-500 text-center">Click the image above to upload a new profile picture.</p>
                        </div>
                        <div className="mt-6 flex justify-end gap-2">
                            <button onClick={() => setEditProfilePicModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">
                                Cancel
                            </button>
                            <button onClick={handleProfilePicSubmit} className="btn bg-violet-500 hover:bg-violet-600 text-white" disabled={submittingEdit}>
                                {submittingEdit ? 'Saving...' : 'Update'}
                            </button>
                        </div>
                    </div>
                </ModalBasic>

                <ModalBasic id="edit-confirm-modal" modalOpen={editConfirmModalOpen} setModalOpen={setEditConfirmModalOpen} title="Confirm Update">
                    <div className="px-5 py-4">
                        <p className="text-gray-600 dark:text-gray-300 text-sm">
                            Are you sure you want to save these changes to <span className="font-bold text-gray-800 dark:text-white">{selectedTenant?.name}</span>?
                        </p>
                    </div>
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex justify-end gap-2 text-sm font-medium">
                            <button type="button" onClick={() => setEditConfirmModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300" disabled={submittingEdit}>
                                Cancel
                            </button>
                            <button type="button" onClick={confirmEditSubmit} className="btn bg-indigo-500 hover:bg-indigo-600 text-white flex items-center gap-2" disabled={submittingEdit}>
                                {submittingEdit ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    <span>Yes, Save Changes</span>
                                )}
                            </button>
                        </div>
                    </div>
                </ModalBasic>

                <ModalBasic id="delete-tenant-modal" modalOpen={deleteModalOpen} setModalOpen={setDeleteModalOpen} title={selectedTenant?.allocation_status ? "Action Required" : "Confirm Deletion"}>
                    <div className="px-5 py-4">
                        {/* Case 1: Allocated Tenant (Cannot delete) */}
                        {(selectedTenant?.allocation_status === true || selectedTenant?.allocation_status === 'yes') ? (
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 p-4 rounded-md bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20">
                                    <AlertTriangle size={24} className="text-amber-600 shrink-0" />
                                    <div>
                                        <h4 className="text-sm font-bold text-amber-800 dark:text-amber-400">Deletion Restricted</h4>
                                        <p className="text-xs text-amber-700 dark:text-amber-500/80 mt-0.5">
                                            <span className="font-bold">{selectedTenant?.name}</span> is currently allocated to a bed. You must unallocate them before they can be deleted from the system.
                                        </p>
                                    </div>
                                </div>

                                <div className="p-1">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Current Assignment</p>
                                    {selectedTenantBed ? (
                                        <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-gray-50/50 dark:bg-white/5 border border-gray-100 dark:border-white/10 shadow-sm">
                                            <div className="flex gap-6">
                                                <div>
                                                    <div className="flex items-center gap-1.5 mb-1 text-[8px] font-bold text-violet-500/60 dark:text-violet-400/60 uppercase tracking-widest">
                                                        <BedDouble size={10} /> Bed Number
                                                    </div>
                                                    <div className="text-sm font-bold text-gray-800 dark:text-gray-100 tracking-tight">
                                                        {selectedTenantBed.bed_number || 'N/A'}
                                                        {selectedTenantBed.type && (
                                                            <span className="ml-1.5 text-xs font-normal text-gray-500 dark:text-gray-400">
                                                                ({BED_TYPE_LABELS[selectedTenantBed.type] || selectedTenantBed.type.replace('_', ' ')})
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="w-px h-8 bg-gray-200/50 dark:bg-gray-700/50 self-center" />
                                                <div>
                                                    <div className="flex items-center gap-1.5 mb-1 text-[8px] font-bold text-indigo-500/60 dark:text-indigo-400/60 uppercase tracking-widest">
                                                        <DoorOpen size={10} /> Room Number
                                                    </div>
                                                    <div className="text-sm font-bold text-gray-800 dark:text-gray-100 tracking-tight">
                                                        {selectedTenantBed.room_id?.room_number || 'N/A'}
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => {
                                                    const roomId = selectedTenantBed.room_id?._id || selectedTenantBed.room_id?.id;
                                                    if (roomId) {
                                                        navigate(`/client/rooms/${roomId}`, { state: { roomNumber: selectedTenantBed.room_id?.room_number, company_id: selectedTenantBed.room_id?.company_id } });
                                                    } else {
                                                        const roomNumber = selectedTenantBed.room_id?.room_number;
                                                        if (roomNumber) {
                                                            dispatch(setFilters({ searchTerm: roomNumber, currentPage: 1 }));
                                                            navigate(`/client/rooms?search=${roomNumber}`);
                                                        }
                                                    }
                                                    setDeleteModalOpen(false);
                                                }}
                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20 text-xs font-bold hover:bg-violet-100 dark:hover:bg-violet-500/20 transition-all group"
                                            >
                                                MANAGE ROOM
                                                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center py-6 bg-gray-50/50 dark:bg-gray-800/20 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                                            <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            /* Case 2: Unallocated Tenant (Can delete) */
                            <p className="text-gray-600 dark:text-gray-300 text-sm">
                                Are you sure you want to delete <span className="font-bold text-gray-800 dark:text-white underline decoration-red-500/30">{selectedTenant?.name}</span>? This action will remove all historical records.
                            </p>
                        )}
                    </div>

                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex justify-end gap-2 text-sm font-medium">
                            <button onClick={() => setDeleteModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">
                                {(selectedTenant?.allocation_status === true || selectedTenant?.allocation_status === 'yes') ? "Close" : "No, Cancel"}
                            </button>

                            {/* Only show delete button if NOT allocated */}
                            {!(selectedTenant?.allocation_status === true || selectedTenant?.allocation_status === 'yes') && (
                                <button onClick={handleDelete} className="btn bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20">
                                    Yes, Delete Tenant
                                </button>
                            )}
                        </div>
                    </div>
                </ModalBasic>

                <ModalBasic id="detail-tenant-modal" modalOpen={detailModalOpen} setModalOpen={setDetailModalOpen} title="Detailed Information">
                    <TenantDetail tenant={selectedTenant} onProfilePicClick={() => { setDetailModalOpen(false); handleProfilePicClick(selectedTenant); }} />
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex justify-end gap-2 text-sm font-medium">
                            <button onClick={() => setDetailModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">
                                Close Details
                            </button>
                            {selectedTenant && (
                                <button
                                    onClick={() => {
                                        setDetailModalOpen(false);
                                        navigate(`/client/tenants/${selectedTenant.id || selectedTenant._id}`);
                                    }}
                                    className="btn bg-violet-500 hover:bg-violet-600 text-white"
                                >
                                    View Full Profile
                                </button>
                            )}
                            {canEditTenants && <button onClick={() => { setDetailModalOpen(false); handleEdit(selectedTenant); }} className="btn bg-violet-500 hover:bg-violet-600 text-white">
                                Edit Tenant
                            </button>}
                        </div>
                    </div>
                </ModalBasic>

                <ModalBasic id="assign-tenant-modal" modalOpen={assignModalOpen} setModalOpen={setAssignModalOpen} title="Manage Allocation">
                    <AssignForm
                        assignForm={assignForm}
                        setAssignForm={setAssignForm}
                        selectedTenant={selectedTenant}
                        onSubmit={handleAssignSubmit}
                        onCancel={() => setAssignModalOpen(false)}
                    />
                </ModalBasic>
            </div>
        </div>
    );
}

export default Tenants;
