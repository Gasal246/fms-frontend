import { useState, useMemo, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getBlockedTenants, editTenant, removeTenant, getBasicTenantById, mapTenantToFrontend } from '../../features/tenants/tenantSlice';
import { fetchBeds } from '../../features/beds/bedThunk';
import ModalBasic from '../../components/ModalBasic';
import { AlertTriangle, ArrowLeft, Search, List, LayoutGrid, Loader2, RotateCcw } from 'lucide-react';

// Components
import TenantTable from './components/TenantTable';
import TenantCard from './components/TenantCard';
import TenantForm from './components/TenantForm';
import TenantDetail from './components/TenantDetail';
import PaginationClassic from '../../components/PaginationClassic';
import { useToast } from '../../context/ToastContext';

// Hooks
import { usePermissions } from '../../hooks/usePermissions';
import { EMPTY_FORM } from '../../utils/constants';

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

function BlockedTenants() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const toast = useToast();

    const { blockedTenants: reduxTenants, blockedTotal: total, blockedStatus: status } = useSelector(state => state.tenants);
    const { beds: tenantBeds } = useSelector(state => state.beds);
    const { role, userId } = useSelector(state => state.auth);
    const selectedTenantBed = (tenantBeds && tenantBeds.length > 0) ? tenantBeds[0] : null;

    const [currentPage, setCurrentPage] = useState(1);
    const limit = 12;

    const [viewMode, setViewMode] = useState('list');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortField, setSortField] = useState('createdAt');
    const [sortDir, setSortDir] = useState('desc');

    // Modals
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editConfirmModalOpen, setEditConfirmModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedTenant, setSelectedTenant] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [submittingEdit, setSubmittingEdit] = useState(false);
    const [form, setForm] = useState({ ...EMPTY_FORM });

    // Fetch blocked tenants (status: 2)
    useEffect(() => {
        const timer = setTimeout(() => {
            const params = {
                page: currentPage,
                limit,
                status: 3, // Query specifically for blocked tenants
                ...(searchQuery && { search: searchQuery }),
            };

            if (role?.role_slug === 'ROLE_COMPANY' && userId) {
                params.company_id = userId;
            } else {
                params.company_id = 'all';
            }

            dispatch(getBlockedTenants(params));
        }, 400);

        return () => clearTimeout(timer);
    }, [dispatch, currentPage, searchQuery, role, userId]);

    const handleSearchChange = (val) => {
        setSearchQuery(val);
        setCurrentPage(1);
    };

    // Processed tenants (sort)
    const processedTenants = useMemo(() => {
        if (!reduxTenants) return [];
        let result = [...reduxTenants];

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

    const handleEdit = useCallback(async (t) => {
        setSelectedTenant(t);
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
    }, [dispatch, toast]);

    const handleEditSubmit = useCallback(() => {
        const isAllocated = selectedTenant?.allocated || selectedTenant?.allocation_status === true || selectedTenant?.allocation_status === 'yes';
        if (isAllocated && (Number(form.status) === 0 || Number(form.status) === 4)) {
            toast.error('An allocated tenant cannot be deleted or deactivated.');
            return;
        }

        if (form.dob && calculateAge(form.dob) < 18) {
            toast.error('Tenant must be at least 18 years of age.');
            return;
        }



        setEditConfirmModalOpen(true);
    }, [form, selectedTenant, toast]);

    const confirmEditSubmit = useCallback(async () => {
        if (!selectedTenant?.id && !selectedTenant?._id) return;
        if (!form.name || !form.phone || !form.email || !form.gender) {
            toast.error('Please fill in all required fields (Name, Phone, Email, Gender)');
            return;
        }


        setSubmittingEdit(true);
        try {
            await dispatch(editTenant({
                id: selectedTenant.id || selectedTenant._id,
                data: {
                    name: form.name,
                    email: form.email,
                    phone: form.phone,
                    company_name: form.businessName || 'N/A',
                    type: form.type === 'Client' ? 'client' : 'individual',
                    allocation_status: !!form.allocated,
                    country_state: form.country_state || null,
                    company_id: form.company_id || null,
                    status: form.status !== undefined ? Number(form.status) : undefined,
                    gender: form.gender,
                    contract_end_date: form.contract_end_date || null,
                }
            })).unwrap();
            setEditConfirmModalOpen(false);
            setEditModalOpen(false);
            setTimeout(() => {
                toast.success('Tenant updated successfully');
            }, 300);

            // Refresh list
            dispatch(getBlockedTenants({
                page: currentPage,
                limit,
                status: 3,
                ...(searchQuery && { search: searchQuery }),
                company_id: (role?.role_slug === 'ROLE_COMPANY' && userId) ? userId : 'all'
            }));
        } catch (error) {
            console.error("Failed to update tenant:", error);
            toast.error(typeof error === 'string' ? error : (error?.message || 'Failed to update tenant'));
            setEditConfirmModalOpen(false);
        } finally {
            setSubmittingEdit(false);
        }
    }, [form, selectedTenant, dispatch, toast, currentPage, searchQuery, role, userId]);

    const handleDeleteConfirm = useCallback((t) => { setSelectedTenant(t); setDeleteModalOpen(true); }, []);

    const handleDelete = useCallback(async () => {
        if (!selectedTenant?.id && !selectedTenant?._id) return;
        try {
            await dispatch(removeTenant(selectedTenant.id || selectedTenant._id)).unwrap();
            toast.success('Tenant deleted successfully');
            setDeleteModalOpen(false);

            // Refresh list
            dispatch(getBlockedTenants({
                page: currentPage,
                limit,
                status: 3,
                ...(searchQuery && { search: searchQuery }),
                company_id: (role?.role_slug === 'ROLE_COMPANY' && userId) ? userId : 'all'
            }));
        } catch (error) {
            console.error("Failed to delete tenant:", error);
            toast.error(typeof error === 'string' ? error : (error?.message || 'Failed to delete tenant'));
        }
    }, [selectedTenant, dispatch, currentPage, searchQuery, role, userId]);

    // Fetch bed info for delete warning
    useEffect(() => {
        if (deleteModalOpen && selectedTenant && (selectedTenant.allocation_status === true || selectedTenant.allocation_status === 'yes')) {
            dispatch(fetchBeds({ tenant_id: selectedTenant.id || selectedTenant._id }));
        }
    }, [deleteModalOpen, selectedTenant, dispatch]);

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

    const handleRefresh = useCallback(() => {
        setSearchQuery('');
        setCurrentPage(1);
        dispatch(getBlockedTenants({
            page: 1,
            limit,
            status: 3,
            company_id: (role?.role_slug === 'ROLE_COMPANY' && userId) ? userId : 'all'
        }));
    }, [dispatch, limit, role, userId]);

    const { canEditTenants, canEditBeds } = usePermissions();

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
                                        <AlertTriangle size={24} className="text-rose-500" />
                                        Blocked Tenants
                                    </h1>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Manage blocked tenant records and status updates</p>
                                </div>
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
                                    placeholder="Search blocked tenants by name..."
                                    value={searchQuery}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                    className="w-full pl-14 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 transition-all font-medium shadow-sm hover:shadow-md focus:ring-4 focus:ring-gray-900/5 dark:focus:ring-white/5 outline-none"
                                />
                            </div>
                        </div>

                        {/* Layout Mode Selector (List/Tiles) */}
                        <div className="mb-6 flex justify-end gap-2">
                            {/* Reset/Refresh Button */}
                            <button
                                onClick={handleRefresh}
                                className="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 text-gray-400 dark:text-gray-500 hover:text-violet-500 dark:hover:text-violet-400 hover:border-violet-500/30 hover:shadow-md transition-all duration-300"
                                title="Reset search and refresh"
                            >
                                <RotateCcw size={18} />
                            </button>
                            
                            <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl p-1 shadow-sm">
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                    title="List View"
                                >
                                    <List size={16} />
                                </button>
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                    title="Grid View"
                                >
                                    <LayoutGrid size={16} />
                                </button>
                            </div>
                        </div>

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
                                hideAssign={true}
                                isLoading={status === 'loading'}
                            />
                        ) : (
                            /* ═══ TILES VIEW ═══ */
                            <div className="grid grid-cols-12 gap-5 animate-fade-in">
                                {status === 'loading' ? (
                                    <div className="col-span-full flex flex-col items-center justify-center py-12 text-gray-400 dark:text-gray-500">
                                        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                                        <span className="text-sm">Loading blocked tenants...</span>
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
                                        hideAssign={true}
                                    />
                                ))}
                                {status !== 'loading' && processedTenants.length === 0 && (
                                    <div className="col-span-full text-center py-12 text-gray-400 dark:text-gray-500">
                                        <div className="text-lg mb-1">No blocked tenants found</div>
                                        <div className="text-sm">Try adjusting your search query</div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Pagination Section */}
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
                <ModalBasic id="edit-tenant-modal" modalOpen={editModalOpen} setModalOpen={setEditModalOpen} title="Edit Tenant Details">
                    {loadingDetail ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                            <span className="text-sm text-gray-500">Loading tenant details...</span>
                        </div>
                    ) : (
                        <TenantForm form={form} setForm={setForm} onSubmit={handleEditSubmit} onCancel={() => setEditModalOpen(false)} isEdit={true} />
                    )}
                </ModalBasic>

                <ModalBasic id="edit-confirm-modal" modalOpen={editConfirmModalOpen} setModalOpen={setEditConfirmModalOpen} title="Confirm Update">
                    <div className="px-5 py-4">
                        <p className="text-gray-600 dark:text-gray-300 text-sm">
                            Are you sure you want to save these changes to <span className="font-bold text-gray-800 dark:text-white">{selectedTenant?.name}</span>?
                        </p>
                    </div>
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex justify-end gap-2 text-sm font-medium">
                            <button type="button" onClick={() => setEditConfirmModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">
                                Cancel
                            </button>
                            <button type="button" onClick={confirmEditSubmit} className="btn bg-indigo-500 hover:bg-indigo-600 text-white">
                                Yes, Save Changes
                            </button>
                        </div>
                    </div>
                </ModalBasic>

                <ModalBasic id="delete-tenant-modal" modalOpen={deleteModalOpen} setModalOpen={setDeleteModalOpen} title="Confirm Deletion">
                    <div className="px-5 py-4">
                        <p className="text-gray-600 dark:text-gray-300 text-sm">
                            Are you sure you want to delete <span className="font-bold text-gray-800 dark:text-white underline decoration-rose-500/30">{selectedTenant?.name}</span>? This action will remove all historical records.
                        </p>
                    </div>
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex justify-end gap-2 text-sm font-medium">
                            <button onClick={() => setDeleteModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">
                                No, Cancel
                            </button>
                            <button onClick={handleDelete} className="btn bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20">
                                Yes, Delete Tenant
                            </button>
                        </div>
                    </div>
                </ModalBasic>

                <ModalBasic id="detail-tenant-modal" modalOpen={detailModalOpen} setModalOpen={setDetailModalOpen} title="Detailed Information">
                    <TenantDetail tenant={selectedTenant} showAssignment={false} />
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
            </div>
        </div>
    );
}

export default BlockedTenants;
