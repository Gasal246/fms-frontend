import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getContracts, removeContract, editContract } from '../../features/contracts/contractThunk';
import { getCompanies } from '../../features/companies/companyThunk';
import ModalBasic from '../../components/ModalBasic';
import ContractTerminationModal from './components/ContractTerminationModal';
import JobProgressModal from './components/JobProgressModal';
import PaginationClassic from '../../components/PaginationClassic';
import DropdownClassic from '../../components/DropdownClassic';
import StatusBadgeDropdown from '../../components/StatusBadgeDropdown';
import { useToast } from '../../context/ToastContext';
import { FileText, Plus, Search, X, RefreshCw, Eye, Pencil, Sparkles, Loader2 } from 'lucide-react';
import { usePermissions } from '../../hooks/usePermissions';
import { bulkTerminateContractApi, fetchContractAllocationsApi, fetchBackgroundJobStatusApi } from '../../features/contracts/contractAPI';

const BILLING_MODELS = ['Per Room', 'Per Bed', 'Per Head', 'Flat Fee'];
const STATUSES = ['Draft', 'Pending Approval', 'Approved', 'Active', 'Expiring Soon', 'Expired', 'Suspended', 'Terminated', 'Renewed'];

// Returns the options available in the status dropdown based on current status
const getStatusOptions = (currentStatus, isClientAdmin) => {
    switch (currentStatus) {
        case 'Draft': return isClientAdmin ? ['Draft', 'Approved'] : ['Draft'];
        case 'Approved': return ['Approved', 'Active'];
        case 'Active': return ['Active', 'Terminated'];
        default: return [currentStatus];
    }
};

function Contracts() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const toast = useToast();
    const { canCreateContracts, canEditContracts, canDeleteContracts } = usePermissions();

    const { contracts, total, status } = useSelector(s => s.contracts);
    const { companies } = useSelector(s => s.companies);

    const { selectedRole } = useSelector((state) => state.auth);
    const isClientAdmin = selectedRole?.role_slug === 'ROLE_CLIENT_ADMIN';

    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [companyFilter, setCompanyFilter] = useState('');
    const [startDateRange, setStartDateRange] = useState({ start: '', end: '' });
    const limit = 10;

    // ── Modal States ─────────────────────────────────────────────────────────
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);

    // Termination details modal
    const [viewTerminationContract, setViewTerminationContract] = useState(null);

    // Draft → Approved
    const [approveModalOpen, setApproveModalOpen] = useState(false);
    const [pendingApproveContract, setPendingApproveContract] = useState(null);

    // Approved → Active  (rooms not yet assigned – redirect to assign page)
    const [assignRoomsModalOpen, setAssignRoomsModalOpen] = useState(false);
    const [pendingActivateContract, setPendingActivateContract] = useState(null);

    // Active → Terminated  (rooms still assigned – redirect to unassign page)
    const [terminateModalOpen, setTerminateModalOpen] = useState(false);
    const [directTerminateModalOpen, setDirectTerminateModalOpen] = useState(false);
    const [pendingTerminateContract, setPendingTerminateContract] = useState(null);
    const [terminationReason, setTerminationReason] = useState('');
    const [bulkLoading, setBulkLoading] = useState(false);
    const [progressModalOpen, setProgressModalOpen] = useState(false);
    const [currentJobId, setCurrentJobId] = useState(null);
    const [allocatedRooms, setAllocatedRooms] = useState([]);
    const [loadingRooms, setLoadingRooms] = useState(false);
    const [activeJob, setActiveJob] = useState(null);
    const [jobDetails, setJobDetails] = useState({
        status: 'Pending',
        processed: 0,
        total: 0,
        errorMessage: null,
        loading: true
    });

    // ── Data Fetching ─────────────────────────────────────────────────────────
    useEffect(() => {
        dispatch(getCompanies({ limit: 100 }));
    }, [dispatch]);

    const loadContracts = useCallback(() => {
        const queryStatus = statusFilter === 'Pending Approval' ? 'Draft' : statusFilter;
        dispatch(getContracts({
            page: currentPage,
            limit,
            ...(searchQuery && { search: searchQuery }),
            ...(queryStatus && { status: queryStatus }),
            ...(companyFilter && { company_id: companyFilter }),
            ...(startDateRange.start && { start_date_after: startDateRange.start }),
            ...(startDateRange.end && { start_date_before: startDateRange.end }),
        }));
    }, [dispatch, currentPage, searchQuery, statusFilter, companyFilter, startDateRange]);

    useEffect(() => {
        const handler = setTimeout(() => loadContracts(), 300);
        return () => clearTimeout(handler);
    }, [loadContracts]);

    // Load active termination job on mount
    useEffect(() => {
        const stored = localStorage.getItem('active_termination_job');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (parsed && parsed.jobId) {
                    if (parsed.status === 'Completed' || parsed.status === 'Failed') {
                        localStorage.removeItem('active_termination_job');
                        return;
                    }
                    setActiveJob(parsed);
                    setCurrentJobId(parsed.jobId);
                    setPendingTerminateContract(parsed.contract);
                    setJobDetails({
                        status: parsed.status || 'Pending',
                        processed: parsed.processed || 0,
                        total: parsed.total || 0,
                        errorMessage: parsed.errorMessage || null,
                        loading: false
                    });
                }
            } catch (e) {
                console.error("Failed to parse stored active job:", e);
            }
        }
    }, []);

    // Poll background job progress when currentJobId is set
    useEffect(() => {
        if (!currentJobId) return;

        let intervalId;
        const checkStatus = async () => {
            try {
                const res = await fetchBackgroundJobStatusApi(currentJobId);
                if (res) {
                    setJobDetails({
                        status: res.status,
                        processed: res.processed_records || 0,
                        total: res.total_records || 0,
                        errorMessage: res.error_message || null,
                        loading: false
                    });

                    if (res.status === 'Completed' || res.status === 'Failed') {
                        clearInterval(intervalId);
                        localStorage.removeItem('active_termination_job');
                        setActiveJob(null);
                        setCurrentJobId(null);
                        setPendingTerminateContract(null);
                        setTerminationReason('');
                        setProgressModalOpen(false);
                        if (res.status === 'Completed') {
                            toast.success('Contract terminated and all assets released successfully!');
                            loadContracts();
                        } else {
                            toast.error(res.error_message || 'Bulk termination job failed.');
                        }
                    } else {
                        const updated = {
                            jobId: currentJobId,
                            contract: pendingTerminateContract,
                            status: res.status,
                            processed: res.processed_records || 0,
                            total: res.total_records || 0,
                            errorMessage: res.error_message || null
                        };
                        localStorage.setItem('active_termination_job', JSON.stringify(updated));
                        setActiveJob(updated);
                    }
                }
            } catch (err) {
                console.error('Failed to poll background job status:', err);
            }
        };

        checkStatus();
        intervalId = setInterval(checkStatus, 1500);

        return () => clearInterval(intervalId);
    }, [currentJobId, toast, loadContracts, pendingTerminateContract]);

    useEffect(() => {
        let isMounted = true;
        if (terminateModalOpen && pendingTerminateContract?.id) {
            setLoadingRooms(true);
            setAllocatedRooms([]);
            fetchContractAllocationsApi(pendingTerminateContract.id)
                .then(data => {
                    if (isMounted) {
                        setAllocatedRooms(data || []);
                        setLoadingRooms(false);
                    }
                })
                .catch(err => {
                    console.error('Failed to load contract allocations:', err);
                    if (isMounted) {
                        setLoadingRooms(false);
                    }
                });
        }
        return () => { isMounted = false; };
    }, [terminateModalOpen, pendingTerminateContract?.id]);

    const handleSearchChange = (v) => { setSearchQuery(v); setCurrentPage(1); };
    const handleStatusFilter = (v) => { setStatusFilter(v); setCurrentPage(1); };
    const handleCompanyFilter = (v) => { setCompanyFilter(v); setCurrentPage(1); };

    const handleRefresh = () => {
        setSearchQuery('');
        setStatusFilter('');
        setCompanyFilter('');
        setStartDateRange({ start: '', end: '' });
        setCurrentPage(1);
        dispatch(getContracts({
            page: 1,
            limit,
        }));
    };

    // ── Delete ────────────────────────────────────────────────────────────────
    const handleDeleteConfirm = (contract) => {
        setSelectedContract(contract);
        setDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        try {
            await dispatch(removeContract(selectedContract.id)).unwrap();
            setDeleteModalOpen(false);
            toast.success('Contract deleted successfully');
            loadContracts();
        } catch (e) {
            toast.error(e || 'Failed to delete contract');
        }
    };

    // ── Draft → Approved ──────────────────────────────────────────────────────
    const handleApprove = async () => {
        if (!pendingApproveContract) return;
        try {
            await dispatch(editContract({ id: pendingApproveContract.id, data: { status: 'Approved' } })).unwrap();
            toast.success('Contract approved successfully');
            setApproveModalOpen(false);
            setPendingApproveContract(null);
            loadContracts();
        } catch (err) {
            toast.error(err || 'Failed to approve contract');
        }
    };

    const getStatusBadgeClass = (s) => {
        switch (s) {
            case 'Active':
                return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400';
            case 'Draft':
                return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300';
            case 'Pending Approval':
                return 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400';
            case 'Approved':
                return 'bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400';
            case 'Expiring Soon':
                return 'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400';
            case 'Expired':
            case 'Terminated':
                return 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400';
            case 'Renewed':
                return 'bg-indigo-50 text-indigo-650 dark:bg-indigo-500/10 dark:text-indigo-400';
            default:
                return 'bg-violet-50 text-violet-650 dark:bg-violet-500/10 dark:text-violet-400';
        }
    };

    // ── Approved → Active: navigate to assign rooms ───────────────────────────
    const handleGoToAssignRooms = () => {
        if (!pendingActivateContract) return;
        setAssignRoomsModalOpen(false);
        navigate('/client/companies/rooms', {
            state: {
                company_id: pendingActivateContract.company_id?.id || pendingActivateContract.company_id?._id || pendingActivateContract.company_id,
                contract_id: pendingActivateContract.id || pendingActivateContract._id,
                room_count: pendingActivateContract.roomCount || pendingActivateContract.room_count || 0,
                assign_mode: true,
            }
        });
        setPendingActivateContract(null);
    };



    // ── Status Change Handler ─────────────────────────────────────────────────
    const handleStatusChange = async (contract, newStatus) => {
        if (newStatus === contract.status) return;

        // 1. Draft → Approved: require review confirmation
        if (contract.status === 'Draft' && newStatus === 'Approved') {
            setPendingApproveContract(contract);
            setApproveModalOpen(true);
            return;
        }

        // 2. Approved → Active: rooms must already be assigned (allocationCount >= roomCount)
        if (contract.status === 'Approved' && newStatus === 'Active') {
            const required = parseInt(contract.roomCount || contract.room_count || 0);
            const allocated = parseInt(contract.allocationCount || 0);
            if (allocated < required) {
                // Not enough rooms assigned yet → redirect to assign page
                setPendingActivateContract(contract);
                setAssignRoomsModalOpen(true);
                return;
            }
            // Rooms already assigned → just update status
            try {
                await dispatch(editContract({ id: contract.id, data: { status: 'Active' } })).unwrap();
                toast.success('Contract is now Active');
                loadContracts();
            } catch (err) {
                toast.error(err || 'Failed to update status');
            }
            return;
        }

        // 3. Active → Terminated: all rooms must be unassigned first
        if (contract.status === 'Active' && newStatus === 'Terminated') {
            const allocated = parseInt(contract.allocationCount || 0);
            if (allocated > 0) {
                // Still has rooms assigned → redirect to unassign page
                setPendingTerminateContract(contract);
                setTerminateModalOpen(true);
                return;
            }
            // No rooms left → open direct terminate modal
            setPendingTerminateContract(contract);
            setTerminationReason('');
            setDirectTerminateModalOpen(true);
            return;
        }
    };

    const handleDirectTerminate = async () => {
        try {
            await dispatch(editContract({ id: pendingTerminateContract.id, data: { status: 'Terminated', termination_reason: terminationReason } })).unwrap();
            toast.success('Contract terminated successfully');
            setDirectTerminateModalOpen(false);
            setPendingTerminateContract(null);
            setTerminationReason('');
            loadContracts();
        } catch (err) {
            toast.error(err || 'Failed to terminate contract');
        }
    };

    const handleBulkTerminateConfirm = async () => {
        if (!terminationReason.trim()) {
            toast.error('Termination reason is required');
            return;
        }

        setBulkLoading(true);
        try {
            const res = await bulkTerminateContractApi(pendingTerminateContract.id, { reason: terminationReason });
            if (res && res.jobId) {
                const initialJob = {
                    jobId: res.jobId,
                    contract: pendingTerminateContract,
                    status: 'Pending',
                    processed: 0,
                    total: 0
                };
                setActiveJob(initialJob);
                setJobDetails({
                    status: 'Pending',
                    processed: 0,
                    total: 0,
                    errorMessage: null,
                    loading: true
                });
                localStorage.setItem('active_termination_job', JSON.stringify(initialJob));
                setCurrentJobId(res.jobId);
                setTerminateModalOpen(false);
                setProgressModalOpen(true);
            } else {
                throw new Error('No jobId returned from API');
            }
        } catch (err) {
            console.error('Failed to initiate bulk termination:', err);
            toast.error(err?.response?.data?.message || err?.message || 'Failed to start bulk termination');
        } finally {
            setBulkLoading(false);
        }
    };


    const contractName = (c) => c?.contractName || c?.contract_name || c?.name || '';

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">

                {/* Header */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                                <FileText size={20} className="text-violet-500" />
                            </div>
                            <div>
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Contracts</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                                    Manage corporate client contracts, room allocations, rates, and documents
                                </p>
                            </div>
                        </div>
                    </div>
                    {canCreateContracts && (
                        <button
                            onClick={() => navigate('/client/contracts/create')}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <Plus size={16} />
                            New Contract
                        </button>
                    )}
                </div>

                {/* Filter Bar */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-4 shadow-sm mb-6 space-y-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by contract name or number…"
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
                        <div className="flex flex-wrap gap-2 items-center">
                            <div className="w-48">
                                <DropdownClassic
                                    options={[
                                        { id: '', value: 'All Companies' },
                                        ...companies.map(c => ({ id: c.id, value: c.name }))
                                    ]}
                                    selected={companyFilter}
                                    setSelected={handleCompanyFilter}
                                    hasSearch={true}
                                />
                            </div>
                            <div className="w-40">
                                <DropdownClassic
                                    options={[
                                        { id: '', value: 'All Statuses' },
                                        ...STATUSES.map(s => ({ id: s, value: s }))
                                    ]}
                                    selected={statusFilter}
                                    setSelected={handleStatusFilter}
                                />
                            </div>
                            <button
                                onClick={handleRefresh}
                                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                <RefreshCw size={14} className={status === 'loading' ? 'animate-spin' : ''} />
                                Refresh
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table */}
                {status === 'loading' && contracts.length === 0 ? (
                    <div className="flex items-center justify-center py-24">
                        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : contracts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/50 rounded-2xl">
                        <FileText size={40} className="mb-3 opacity-40" />
                        <p className="text-base font-medium">No contracts found</p>
                        <p className="text-sm mt-1">Create a contract to get started</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 dark:border-gray-700/50 bg-gray-50/50 dark:bg-gray-800/30">
                                        <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Contract #</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Contract Name</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Company</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Billing</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Start</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">End</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider w-40 min-w-[155px]">Status</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Rooms</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Tenants</th>

                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {contracts.map((c, i) => {
                                        const required = parseInt(c.roomCount || c.room_count || 0);
                                        const allocated = parseInt(c.allocationCount || 0);

                                        return (
                                            <tr
                                                key={c.id}
                                                className={`border-b border-gray-50 dark:border-gray-700/30 transition-colors hover:bg-gray-50/50 dark:hover:bg-gray-700/20 ${i === contracts.length - 1 ? 'border-b-0' : ''}`}
                                            >
                                                {/* Contract # */}
                                                <td className="px-5 py-4 font-mono font-bold text-violet-600 dark:text-violet-400 text-sm">{c.contractNumber}</td>

                                                {/* Name */}
                                                <td className="px-5 py-4">
                                                    <button
                                                        onClick={() => navigate(`/client/contracts/${c.id}`)}
                                                        className="font-bold text-gray-900 dark:text-white text-sm hover:text-violet-600 dark:hover:text-violet-400 transition-colors text-left"
                                                    >
                                                        {c.contractName}
                                                    </button>
                                                </td>

                                                {/* Company */}
                                                <td className="px-5 py-4 text-gray-800 dark:text-gray-200 font-medium text-sm">
                                                    {c.company_id?.company_name || c.company_id?.name || 'Unknown'}
                                                </td>

                                                {/* Billing */}
                                                <td className="px-5 py-4 text-gray-800 dark:text-gray-200 text-sm">{c.billingModel}</td>

                                                {/* Dates */}
                                                <td className="px-5 py-4 text-gray-800 dark:text-gray-200 text-sm whitespace-nowrap">
                                                    <span className="block text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-0.5">Start</span>
                                                    {c.startDate}
                                                </td>
                                                <td className="px-5 py-4 text-gray-800 dark:text-gray-200 text-sm whitespace-nowrap">
                                                    <span className="block text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-0.5">End</span>
                                                    {c.endDate}
                                                </td>

                                                {/* Status Dropdown */}
                                                <td className="px-5 py-4 w-40 min-w-[155px]">
                                                    {c.status === 'Terminated' ? (
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setViewTerminationContract(c); }}
                                                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer hover:ring-2 hover:ring-offset-1 hover:ring-rose-200 transition-all ${getStatusBadgeClass(c.status)}`}
                                                            title="View Termination Details"
                                                        >
                                                            {c.status}
                                                        </button>
                                                    ) : canEditContracts && getStatusOptions(c.status, isClientAdmin).length > 1 ? (
                                                        <StatusBadgeDropdown
                                                            status={c.status}
                                                            options={getStatusOptions(c.status, isClientAdmin)}
                                                            onChange={(newStatus) => handleStatusChange(c, newStatus)}
                                                        />
                                                    ) : (
                                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(c.status)}`}>
                                                            {c.status}
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Room allocation count */}
                                                <td className="px-5 py-4 text-gray-600 dark:text-gray-300 font-semibold">
                                                    <span className={allocated < required && required > 0 ? 'text-amber-500' : ''}>
                                                        {allocated}
                                                    </span>
                                                    <span className="text-gray-400 dark:text-gray-500 font-normal"> / {required}</span>
                                                </td>

                                                {/* Linked Tenants */}
                                                <td className="px-5 py-4 text-gray-600 dark:text-gray-300 font-semibold">{c.linkedTenantsCount}</td>

                                                {/* Actions */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-1.5">
                                                        <button
                                                            onClick={() => navigate(`/client/contracts/${c.id}`)}
                                                            title="View Contract"
                                                            className="p-1.5 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-500/10 text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                                                        >
                                                            <Eye size={14} />
                                                        </button>
                                                        {canEditContracts && c.status !== 'Terminated' && (
                                                            <button
                                                                onClick={() => navigate(`/client/contracts/edit/${c.id}`)}
                                                                title="Edit Contract"
                                                                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                                                            >
                                                                <Pencil size={14} />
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

                {/* Pagination */}
                {total > limit && (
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

            {/* ── Modal: Confirm Delete ─────────────────────────────────────────── */}
            <ModalBasic id="delete-contract-modal" modalOpen={deleteModalOpen} setModalOpen={setDeleteModalOpen} title="Confirm Deletion">
                <div className="px-5 py-5">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Are you sure you want to delete contract{' '}
                        <span className="font-bold text-gray-800 dark:text-white">{selectedContract?.contractName}</span>?
                        This action cannot be undone.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setDeleteModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button onClick={handleDelete} className="btn bg-red-500 hover:bg-red-600 text-white text-sm shadow-lg shadow-red-500/20">
                        Yes, Delete
                    </button>
                </div>
            </ModalBasic>

            {/* ── Modal: Draft → Approved confirmation ─────────────────────────── */}
            <ModalBasic id="approve-contract-modal" modalOpen={approveModalOpen} setModalOpen={setApproveModalOpen} title="Approve Contract">
                <div className="px-5 py-5">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Have you reviewed the contract{' '}
                        <span className="font-bold text-gray-800 dark:text-white">{contractName(pendingApproveContract)}</span>?
                        Clicking confirm will change the status to{' '}
                        <span className="font-semibold text-cyan-600 dark:text-cyan-400">Approved</span>.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => { setApproveModalOpen(false); setPendingApproveContract(null); }} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button onClick={handleApprove} className="btn bg-violet-500 hover:bg-violet-600 text-white text-sm shadow-lg shadow-violet-500/20">
                        Confirm Approve
                    </button>
                </div>
            </ModalBasic>

            {/* ── Modal: Approved → Active – assign rooms first ─────────────────── */}
            <ModalBasic id="assign-rooms-modal" modalOpen={assignRoomsModalOpen} setModalOpen={setAssignRoomsModalOpen} title="Rooms Must Be Assigned First">
                <div className="px-5 py-5">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Contract{' '}
                        <span className="font-bold text-gray-800 dark:text-white">{contractName(pendingActivateContract)}</span>{' '}
                        requires <span className="font-bold text-gray-800 dark:text-white">{pendingActivateContract?.roomCount || pendingActivateContract?.room_count || 0}</span> room(s) to be assigned before it can become{' '}
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">Active</span>.
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        Click below to go to the Room Assignment page. Once all rooms are assigned you can come back and activate the contract.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => { setAssignRoomsModalOpen(false); setPendingActivateContract(null); }} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button onClick={handleGoToAssignRooms} className="btn bg-emerald-500 hover:bg-emerald-600 text-white text-sm shadow-lg shadow-emerald-500/20">
                        Go to Assign Rooms
                    </button>
                </div>
            </ModalBasic>

            {/* ── Modal: Active → Terminated – unassign rooms first ─────────────── */}
            <ModalBasic
                id="terminate-contract-modal"
                modalOpen={terminateModalOpen}
                setModalOpen={(open) => {
                    setTerminateModalOpen(open);
                    if (!open) {
                        setPendingTerminateContract(null);
                        setTerminationReason('');
                    }
                }}
                title="Terminate Contract & Release Assets"
            >
                <div className="px-5 py-5 space-y-4">
                    <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 p-4 rounded-xl flex items-start gap-3">
                        <Sparkles className="text-amber-500 shrink-0 mt-0.5" size={18} />
                        <div>
                            <h4 className="text-sm font-bold text-amber-800 dark:text-amber-400">Notice</h4>
                            <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                                Contract <span className="font-bold">{contractName(pendingTerminateContract)}</span> still has <span className="font-bold text-rose-500">{pendingTerminateContract?.allocationCount || 0}</span> active asset allocation(s). Proceeding will automatically check out all tenants and release all allocated rooms.
                            </p>
                        </div>
                    </div>

                    {/* Allocated Rooms List */}
                    <div className="border border-gray-100 dark:border-gray-700/50 rounded-xl overflow-hidden shadow-sm">
                        <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-2 border-b border-gray-100 dark:border-gray-700/50 flex justify-between items-center">
                            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Active Room/Bed Allocations</span>
                            {loadingRooms && <Loader2 size={12} className="animate-spin text-violet-500" />}
                        </div>

                        {loadingRooms ? (
                            <div className="p-6 text-center text-xs text-gray-400 flex items-center justify-center gap-2">
                                <Loader2 size={14} className="animate-spin text-violet-500" />
                                Loading active allocations list...
                            </div>
                        ) : allocatedRooms.length === 0 ? (
                            <div className="p-6 text-center text-xs text-gray-400 italic">
                                No active room allocations retrieved.
                            </div>
                        ) : (
                            <div className="max-h-40 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-700/20 text-xs">
                                {allocatedRooms.map((a) => (
                                    <div key={a.id || a._id} className="px-4 py-2.5 flex justify-between items-center hover:bg-gray-50/50 dark:hover:bg-gray-700/10">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-gray-800 dark:text-gray-200">
                                                {a.room_id?.room_number ? `Room ${a.room_id.room_number}` : a.building_id?.name || a.building_id?.building_number || 'Global Asset'}
                                            </span>
                                            <span className="text-[10px] text-gray-500 mt-0.5">
                                                Type: {a.allocation_type}
                                            </span>
                                        </div>
                                        <div className="text-right flex flex-col">
                                            <span className="font-semibold text-gray-700 dark:text-gray-300">
                                                Qty: {a.quantity ?? 1}
                                            </span>
                                            <span className="text-[9px] text-emerald-500 font-bold uppercase mt-0.5">
                                                {a.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="mt-2">
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">
                            Termination Reason <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                            value={terminationReason}
                            onChange={(e) => setTerminationReason(e.target.value)}
                            placeholder="Enter the reason for bulk contract termination and asset release..."
                            className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all resize-none min-h-[85px]"
                        />
                    </div>

                    <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 p-3 rounded-lg text-xs text-rose-600 dark:text-rose-400">
                        <strong>Caution:</strong> All active tenant checkouts and room releases will be processed in the background. You can safely close the progress tracker or continue other work while this task completes.
                    </div>
                </div>

                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button
                        onClick={() => { setTerminateModalOpen(false); setPendingTerminateContract(null); setTerminationReason(''); }}
                        className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm"
                        disabled={bulkLoading}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleBulkTerminateConfirm}
                        className="btn bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold shadow-lg shadow-rose-500/20 flex items-center gap-2"
                        disabled={bulkLoading}
                    >
                        {bulkLoading ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                Initiating...
                            </>
                        ) : (
                            "Confirm & Terminate"
                        )}
                    </button>
                </div>
            </ModalBasic>

            {/* ── Modal: Active → Terminated (Direct) ─────────────── */}
            <ModalBasic id="direct-terminate-contract-modal" modalOpen={directTerminateModalOpen} setModalOpen={setDirectTerminateModalOpen} title="Terminate Contract">
                <div className="px-5 py-5">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Are you sure you want to terminate the contract{' '}
                        <span className="font-bold text-gray-800 dark:text-white">{contractName(pendingTerminateContract)}</span>?
                        This action cannot be undone.
                    </p>

                    <div className="mt-4">
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">
                            Termination Reason <span className="text-gray-400 font-normal">(Optional)</span>
                        </label>
                        <textarea
                            value={terminationReason}
                            onChange={(e) => setTerminationReason(e.target.value)}
                            placeholder="Enter the reason for contract termination..."
                            className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all resize-none min-h-[80px]"
                        />
                    </div>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => { setDirectTerminateModalOpen(false); setPendingTerminateContract(null); setTerminationReason(''); }} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button onClick={handleDirectTerminate} className="btn bg-red-500 hover:bg-red-600 text-white text-sm shadow-lg shadow-red-500/20">
                        Terminate Contract
                    </button>
                </div>
            </ModalBasic>

            {/* ── Modal: Termination Details ──────────────────────────────────────── */}
            <ContractTerminationModal
                isOpen={!!viewTerminationContract}
                setIsOpen={(open) => { if (!open) setViewTerminationContract(null); }}
                contract={viewTerminationContract}
            />

            {/* ── Modal: Background Job Progress ───────────────────────────────── */}
            <JobProgressModal
                isOpen={progressModalOpen}
                onClose={() => setProgressModalOpen(false)}
                contract={pendingTerminateContract}
                status={jobDetails.status}
                processed={jobDetails.processed}
                total={jobDetails.total}
                errorMessage={jobDetails.errorMessage}
                loading={jobDetails.loading}
            />

            {/* ── Floating Background Progress Widget ─────────────────────────── */}
            {activeJob && !progressModalOpen && (
                <div className="fixed bottom-6 right-6 bg-white dark:bg-gray-800 border border-violet-100 dark:border-violet-750/50 rounded-2xl p-4 shadow-xl flex items-center gap-4 z-50 animate-fade-in-up border-l-4 border-l-violet-500 max-w-sm">
                    <div className="flex flex-col min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Termination in Progress</span>
                        <strong className="text-sm text-gray-800 dark:text-gray-150 truncate block mt-0.5">
                            {activeJob.contract?.contractName || activeJob.contract?.contract_name}
                        </strong>
                        <span className="text-xs text-violet-500 font-mono mt-0.5 font-bold">
                            Progress: {activeJob.total > 0 ? Math.min(Math.round((activeJob.processed / activeJob.total) * 100), 100) : 0}% ({activeJob.processed}/{activeJob.total})
                        </span>
                    </div>
                    <button
                        onClick={() => setProgressModalOpen(true)}
                        className="px-3 py-1.5 bg-violet-500 hover:bg-violet-600 text-white text-xs font-bold rounded-lg transition-all active:scale-95 shadow-sm hover:shadow-md shrink-0"
                    >
                        View
                    </button>
                </div>
            )}
        </div>
    );
}

export default Contracts;
