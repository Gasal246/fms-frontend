import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
    getContractById,
    getContractAllocations,
    getContractDocuments,
    getContractOccupancy,
    uploadContractDocument,
    renewContract,
    getContracts,
} from '../../features/contracts/contractThunk';
import { fetchCompanyTenants } from '../../features/companies/companyAPI';
import {
    Building2, ArrowLeft, Calendar, FileText,
    CreditCard, Shield, Settings, Info, Loader2,
    BedDouble, CheckCircle2, AlertTriangle, Users,
    FileSpreadsheet, Download, ExternalLink, Search, X, Link2Off, Plus, FileJson,
    Lock, Unlock, Pencil, Trash2, ShieldAlert, RefreshCw, Eye
} from 'lucide-react';
import { fetchTenants, updateTenantApi } from '../../features/tenants/tenantAPI';
import { usePermissions } from '../../hooks/usePermissions';
import { useToast } from '../../context/ToastContext';
import ModalBasic from '../../components/ModalBasic';
import ContractRenewalWizard from './components/ContractRenewalWizard';
import ContractExtensionWizard from './components/ContractExtensionWizard';

// API updates
import {
    requestRenewDocumentApi,
    requestUpdateDocumentApi,
    requestDeleteDocumentApi,
    fetchStaffAccessApi,
    updateStaffAccessApi
} from '../../features/contracts/contractAPI';
import { getCoordinators } from '../../features/coordinators/coordinatorAPI';

function ContractDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { currentContract, currentContractStatus, allocations, documents, occupancySummary, contracts = [] } = useSelector(s => s.contracts);
    const { selectedRole } = useSelector(s => s.auth);
    const isClientAdmin = selectedRole?.role_slug === 'ROLE_CLIENT_ADMIN';

    const toast = useToast();
    const { canEditContracts, canLinkTenantsToContracts } = usePermissions();

    const [activeTab, setActiveTab] = useState('overview');
    const [tenants, setTenants] = useState([]);
    const [tenantsLoading, setTenantsLoading] = useState(false);
    const [tenantSearch, setTenantSearch] = useState('');
    const [attachModalOpen, setAttachModalOpen] = useState(false);
    const [companyTenants, setCompanyTenants] = useState([]);
    const [selectedTenantToAttach, setSelectedTenantToAttach] = useState('');
    const [submittingLink, setSubmittingLink] = useState(false);

    // Upload modal state
    const [uploadModalOpen, setUploadModalOpen] = useState(false);
    const [uploadTitle, setUploadTitle] = useState('');
    const [uploadDocNo, setUploadDocNo] = useState('');
    const [uploadScope, setUploadScope] = useState('company_contract');
    const [uploadType, setUploadType] = useState('CONTRACT_PDF');
    const [uploadStart, setUploadStart] = useState('');
    const [uploadEnd, setUploadEnd] = useState('');
    const [uploadReminder, setUploadReminder] = useState(30);
    const [uploadRestricted, setUploadRestricted] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const [uploadRemarks, setUploadRemarks] = useState('');
    const [uploadingDoc, setUploadingDoc] = useState(false);

    // Renewal modal state
    const [renewModalOpen, setRenewModalOpen] = useState(false);
    const [selectedDocForRenew, setSelectedDocForRenew] = useState(null);
    const [renewDocNo, setRenewDocNo] = useState('');
    const [renewStart, setRenewStart] = useState('');
    const [renewEnd, setRenewEnd] = useState('');
    const [renewReminder, setRenewReminder] = useState(30);
    const [renewFile, setRenewFile] = useState(null);
    const [renewRemarks, setRenewRemarks] = useState('');
    const [renewingDoc, setRenewingDoc] = useState(false);

    // Update modal state
    const [updateModalOpen, setUpdateModalOpen] = useState(false);
    const [selectedDocForUpdate, setSelectedDocForUpdate] = useState(null);
    const [updateTitle, setUpdateTitle] = useState('');
    const [updateDocNo, setUpdateDocNo] = useState('');
    const [updateStart, setUpdateStart] = useState('');
    const [updateEnd, setUpdateEnd] = useState('');
    const [updateReminder, setUpdateReminder] = useState(30);
    const [updateFile, setUpdateFile] = useState(null);
    const [updateRemarks, setUpdateRemarks] = useState('');
    const [updatingDocMetadata, setUpdatingDocMetadata] = useState(false);

    // Staff access modal state
    const [accessModalOpen, setAccessModalOpen] = useState(false);
    const [selectedDocForAccess, setSelectedDocForAccess] = useState(null);
    const [staffAccessList, setStaffAccessList] = useState([]);
    const [coordinatorsList, setCoordinatorsList] = useState([]);
    const [selectedStaffId, setSelectedStaffId] = useState('');
    const [canViewAccess, setCanViewAccess] = useState(true);
    const [canEditAccess, setCanEditAccess] = useState(false);
    const [updatingAccess, setUpdatingAccess] = useState(false);

    // Delete modal state
    const [deleteDocModalOpen, setDeleteDocModalOpen] = useState(false);
    const [selectedDocForDelete, setSelectedDocForDelete] = useState(null);
    const [deleteRemarks, setDeleteRemarks] = useState('');
    const [deletingDoc, setDeletingDoc] = useState(false);

    // ── Contract Renewal & Extension Wizard states ──────────────
    const [renewalWizardOpen, setRenewalWizardOpen] = useState(false);
    const [extensionWizardOpen, setExtensionWizardOpen] = useState(false);
    const [downloadDropdownOpen, setDownloadDropdownOpen] = useState(false);

    // Auto-close download dropdown on click outside
    useEffect(() => {
        const clickHandler = ({ target }) => {
            const dropdownEl = document.getElementById('contract-download-dropdown');
            if (downloadDropdownOpen && dropdownEl && !dropdownEl.contains(target)) {
                setDownloadDropdownOpen(false);
            }
        };
        document.addEventListener('click', clickHandler);
        return () => document.removeEventListener('click', clickHandler);
    }, [downloadDropdownOpen]);

    const sanitizeForExport = (obj) => {
        if (!obj || typeof obj !== 'object') return obj;
        if (Array.isArray(obj)) return obj.map(sanitizeForExport);
        
        const clean = {};
        const confidentialKeys = new Set([
            'id', '_id', '__v', 'client_id', 'deleted_at', 
            'created_by', 'updated_by', 'createdAt', 'updatedAt', 
            'contract_id', 'company_id', 'renewedFromContractId', 
            'renewedToContractId', 'renewed_from_contract_id', 
            'renewed_to_contract_id', 'password', 'token'
        ]);
        
        for (const key in obj) {
            if (confidentialKeys.has(key)) continue;
            clean[key] = sanitizeForExport(obj[key]);
        }
        return clean;
    };

    const handleExportJSON = () => {
        if (!currentContract) return;
        const companyName = currentContract.company_id?.company_name || currentContract.company_id?.name || '—';
        const cleanContract = {
            ...sanitizeForExport(currentContract),
            company: companyName
        };

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(
            JSON.stringify({
                contract: cleanContract,
                allocations: sanitizeForExport(allocations),
                occupancy: sanitizeForExport(occupancySummary),
                documents: sanitizeForExport(documents)
            }, null, 2)
        );
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `contract_${currentContract.contractNumber || 'export'}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    };

    const handleExportCSV = () => {
        if (!currentContract) return;
        let csvRows = [];
        
        // Header Info
        csvRows.push("CONTRACT DETAILS");
        csvRows.push(`Contract Number,${currentContract.contractNumber || ''}`);
        csvRows.push(`Contract Name,${currentContract.contractName || ''}`);
        csvRows.push(`Company,${currentContract.company_id?.company_name || currentContract.company_id?.name || ''}`);
        csvRows.push(`Billing Model,${currentContract.billingModel || ''}`);
        csvRows.push(`Currency,${currentContract.currency || ''}`);
        csvRows.push(`Start Date,${currentContract.startDate || ''}`);
        csvRows.push(`End Date,${currentContract.endDate || ''}`);
        csvRows.push(`Agreed Rate,${currentContract.agreedRate || ''}`);
        csvRows.push(""); // empty spacing row
        
        // Allocations header
        csvRows.push("ALLOCATIONS");
        csvRows.push("Type,Facility/Room,Beds/Capacity,Quantity,Rate,Start Date,End Date,Status");
        
        (allocations || []).forEach(a => {
            const facility = a.room_id?.room_number 
                ? `Room ${a.room_id.room_number}` 
                : (a.building_id?.name || a.building_id?.building_number || 'Global');
            const beds = a.room_id?.beds !== undefined ? a.room_id.beds : (a.room_id?.capacity !== undefined ? a.room_id.capacity : '—');
            csvRows.push([
                `"${a.allocation_type || ''}"`,
                `"${facility}"`,
                `"${beds}"`,
                a.quantity ?? 1,
                a.rate ?? 0,
                a.start_date ? new Date(a.start_date).toLocaleDateString() : '',
                a.end_date ? new Date(a.end_date).toLocaleDateString() : '',
                `"${a.status || ''}"`
            ].join(","));
        });

        // Documents header
        csvRows.push("");
        csvRows.push("ATTACHED DOCUMENTS");
        csvRows.push("Document Title,Document Number,Scope,Start Date,End Date,Status");
        
        (documents || []).forEach(d => {
            csvRows.push([
                `"${d.title || d.document_name || ''}"`,
                `"${d.document_number || ''}"`,
                `"${d.document_scope || ''}"`,
                d.start_date ? new Date(d.start_date).toLocaleDateString() : '',
                d.end_date ? new Date(d.end_date).toLocaleDateString() : '',
                `"${d.status || ''}"`
            ].join(","));
        });
        
        const csvString = csvRows.join("\n");
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `contract_${currentContract.contractNumber || 'export'}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    useEffect(() => {
        dispatch(getContractById(id));
        dispatch(getContractAllocations(id));
        dispatch(getContractDocuments(id));
        dispatch(getContractOccupancy(id));
        dispatch(getContracts({ limit: 1000, include_renewed: true }));
    }, [dispatch, id]);

    const isRenewalWindowOpen = useCallback((contract) => {
        if (!contract) return false;
        const now = new Date();
        const endDate = new Date(contract.endDate || contract.end_date);
        if (now > endDate) return true; // already expired
        
        const windowDays = contract.noticePeriodDays || contract.notice_period_days || 60;
        const windowMs = windowDays * 24 * 60 * 60 * 1000;
        const renewalStartDate = new Date(endDate.getTime() - windowMs);
        
        return now >= renewalStartDate;
    }, []);

    const renewalChain = useMemo(() => {
        if (!currentContract || !contracts || contracts.length === 0) return [];
        
        // 1. Build an adjacency map of the renewal links
        const contractMap = {};
        contracts.forEach(c => {
            const cid = c.id || c._id;
            contractMap[cid] = c;
        });

        // Add currentContract to the map if not present
        const currentId = currentContract.id || currentContract._id;
        if (currentId) {
            contractMap[currentId] = currentContract;
        }

        // 2. Find the root contract (walk backwards via renewedFromContractId)
        let root = currentContract;
        const visited = new Set();
        while (root) {
            const rootId = root.id || root._id;
            if (visited.has(rootId)) break; // avoid infinite loop
            visited.add(rootId);

            const prevId = root.renewedFromContractId || root.renewed_from_contract_id;
            if (prevId && contractMap[prevId]) {
                root = contractMap[prevId];
            } else {
                break;
            }
        }

        // 3. Walk forward from the root to build the chain
        const chain = [];
        let curr = root;
        const forwardVisited = new Set();
        while (curr) {
            const currId = curr.id || curr._id;
            if (forwardVisited.has(currId)) break;
            forwardVisited.add(currId);

            chain.push({
                id: currId,
                contractNumber: curr.contractNumber || curr.contract_number,
                contractName: curr.contractName || curr.contract_name,
                renewalVersion: curr.renewalVersion || curr.renewal_version || 1,
                status: curr.status,
                startDate: curr.startDate || curr.start_date,
                endDate: curr.endDate || curr.end_date,
            });

            const nextId = curr.renewedToContractId || curr.renewed_to_contract_id;
            if (nextId && contractMap[nextId]) {
                curr = contractMap[nextId];
            } else {
                break;
            }
        }
        
        return chain;
    }, [currentContract, contracts]);

    const timelineEvents = useMemo(() => {
        if (!currentContract) return [];
        const events = [];

        // 1. Created Event
        const createdDate = currentContract.createdAt || currentContract.created_at;
        if (createdDate) {
            events.push({
                date: new Date(createdDate),
                title: 'Contract Created',
                description: `Contract ${currentContract.contractNumber || currentContract.contract_number} was initialized in the system.`,
                icon: Plus,
                color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/30 border border-blue-250 dark:border-blue-900/50'
            });
        }

        // 2. Activated Event
        const startDate = currentContract.startDate || currentContract.start_date;
        if (startDate) {
            const isFuture = new Date(startDate) > new Date();
            events.push({
                date: new Date(startDate),
                title: isFuture ? 'Contract Scheduled' : 'Contract Activated',
                description: isFuture 
                    ? `Contract is scheduled to become active on ${new Date(startDate).toLocaleDateString()}.`
                    : `Contract validity period started on ${new Date(startDate).toLocaleDateString()}.`,
                icon: Calendar,
                color: isFuture ? 'text-amber-505 bg-amber-50 dark:bg-amber-950/30 border border-amber-250 dark:border-amber-900/50' : 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-250 dark:border-emerald-900/50'
            });
        }

        // 3. Allocations Created
        if (allocations && allocations.length > 0 && startDate) {
            events.push({
                date: new Date(startDate),
                title: 'Allocations Created',
                description: `${allocations.length} commercial room allocation(s) established under this contract.`,
                icon: Building2,
                color: 'text-violet-500 bg-violet-50 dark:bg-violet-950/30 border border-violet-250 dark:border-violet-900/50'
            });
        }

        // 4. Documents Uploaded
        if (documents && documents.length > 0) {
            documents.forEach(doc => {
                const docDate = doc.createdAt || doc.created_at || startDate;
                events.push({
                    date: new Date(docDate),
                    title: `Document Uploaded: ${doc.title || doc.name || 'Contract Document'}`,
                    description: `Document No. ${doc.docNo || doc.doc_number || 'N/A'} uploaded. Validity: ${doc.startDate ? new Date(doc.startDate).toLocaleDateString() : 'N/A'} - ${doc.endDate ? new Date(doc.endDate).toLocaleDateString() : 'N/A'}.`,
                    icon: FileText,
                    color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-250 dark:border-indigo-900/50'
                });
            });
        }

        // 5. Contract Renewed
        const nextContractId = currentContract.renewedToContractId || currentContract.renewed_to_contract_id;
        if (nextContractId) {
            const nextContract = contracts.find(c => (c.id || c._id) === nextContractId);
            const renewalDate = nextContract?.createdAt || nextContract?.created_at || currentContract.updatedAt || currentContract.updated_at;
            events.push({
                date: new Date(renewalDate),
                title: 'Contract Renewed',
                description: `A renewal agreement was created. New contract: ${nextContract?.contract_number || 'Renewed Contract'}.`,
                icon: RefreshCw,
                color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/30 border border-teal-250 dark:border-teal-900/50'
            });
        }

        // 6. Contract Expired
        const endDate = currentContract.endDate || currentContract.end_date;
        if (endDate && new Date(endDate) < new Date()) {
            events.push({
                date: new Date(endDate),
                title: 'Contract Expired',
                description: `Contract reached its end date and has naturally expired.`,
                icon: AlertTriangle,
                color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/30 border border-rose-250 dark:border-rose-900/50'
            });
        }

        // 7. Extensions
        if (currentContract.extensions && currentContract.extensions.length > 0) {
            currentContract.extensions.forEach(ext => {
                const extDate = ext.extended_at || ext.created_at || startDate;
                events.push({
                    date: new Date(extDate),
                    title: 'Contract Extended',
                    description: `Validity period extended from ${new Date(ext.previous_end_date).toLocaleDateString()} to ${new Date(ext.new_end_date).toLocaleDateString()}.${ext.extension_reason ? ` Reason: ${ext.extension_reason}` : ''}`,
                    icon: Calendar,
                    color: 'text-violet-500 bg-violet-50 dark:bg-violet-950/30 border border-violet-250 dark:border-violet-900/50'
                });
            });
        }

        // Sort by date ascending
        return events.sort((a, b) => a.date.getTime() - b.date.getTime());
    }, [currentContract, allocations, documents, contracts]);


    const loadContractTenants = useCallback(() => {
        if (activeTab === 'tenants') {
            setTenantsLoading(true);
            fetchTenants({ contract_id: id, search: tenantSearch })
                .then(data => {
                    setTenants(data?.data || data || []);
                })
                .catch(err => console.error('Failed to load contract tenants:', err))
                .finally(() => setTenantsLoading(false));
        }
    }, [id, activeTab, tenantSearch]);

    useEffect(() => {
        loadContractTenants();
    }, [loadContractTenants]);

    const handleOpenAttachModal = async () => {
        const companyId = currentContract.company_id?._id || currentContract.company_id;
        if (!companyId) return;
        try {
            const res = await fetchTenants({ company_id: companyId, limit: 100 });
            const list = res?.data || res || [];
            // Show company tenants who are not already linked to this contract
            setCompanyTenants(list.filter(t => t.contract_id !== id && (t.contract_id?._id !== id)));
            setSelectedTenantToAttach('');
            setAttachModalOpen(true);
        } catch (err) {
            console.error('Failed to load company tenants for attachment:', err);
            toast.error('Failed to load company tenants');
        }
    };

    const handleAttachTenant = async () => {
        if (!selectedTenantToAttach) return;
        setSubmittingLink(true);
        try {
            await updateTenantApi(selectedTenantToAttach, { contract_id: id });
            toast.success('Tenant linked to contract successfully');
            setAttachModalOpen(false);
            loadContractTenants();
            // Refetch occupancy
            dispatch(getContractOccupancy(id));
        } catch (err) {
            console.error(err);
            toast.error('Failed to link tenant');
        } finally {
            setSubmittingLink(false);
        }
    };

    const handleDetachTenant = async (tenantId) => {
        try {
            await updateTenantApi(tenantId, { contract_id: null });
            toast.success('Tenant detached from contract successfully');
            loadContractTenants();
            // Refetch occupancy
            dispatch(getContractOccupancy(id));
        } catch (err) {
            console.error(err);
            toast.error('Failed to detach tenant');
        }
    };

    const handleUploadSubmit = async () => {
        if (!uploadTitle || !uploadDocNo || !uploadStart || !uploadEnd || !uploadFile) {
            toast.error('All mandatory fields and a file upload are required');
            return;
        }
        if (new Date(uploadEnd) <= new Date(uploadStart)) {
            toast.error('End date must be after start date');
            return;
        }
        setUploadingDoc(true);
        try {
            const formData = new FormData();
            formData.append('file', uploadFile);
            formData.append('title', uploadTitle);
            formData.append('document_number', uploadDocNo);
            formData.append('document_scope', uploadScope);
            formData.append('document_type', uploadType);
            formData.append('start_date', uploadStart);
            formData.append('end_date', uploadEnd);
            formData.append('renewal_reminder_days', uploadReminder.toString());
            formData.append('is_restricted', uploadRestricted.toString());
            formData.append('remarks', uploadRemarks);
            formData.append('owner_type', 'contract');
            formData.append('owner_id', id);

            await dispatch(uploadContractDocument({ contractId: id, formData })).unwrap();
            toast.success('Document uploaded and approval request submitted');
            setUploadModalOpen(false);
            // Reset fields
            setUploadTitle('');
            setUploadDocNo('');
            setUploadStart('');
            setUploadEnd('');
            setUploadFile(null);
            setUploadRemarks('');
            // Refetch docs
            dispatch(getContractDocuments(id));
        } catch (err) {
            toast.error(err.response?.data?.message || err.message || 'Failed to upload document');
        } finally {
            setUploadingDoc(false);
        }
    };

    const handleRenewSubmit = async () => {
        if (!renewDocNo || !renewStart || !renewEnd || !renewFile) {
            toast.error('All fields and file copy are required for renewal');
            return;
        }
        if (new Date(renewEnd) <= new Date(renewStart)) {
            toast.error('End date must be after start date');
            return;
        }
        setRenewingDoc(true);
        try {
            const formData = new FormData();
            formData.append('file', renewFile);
            formData.append('document_number', renewDocNo);
            formData.append('start_date', renewStart);
            formData.append('end_date', renewEnd);
            formData.append('renewal_reminder_days', renewReminder.toString());
            formData.append('remarks', renewRemarks);

            await requestRenewDocumentApi(selectedDocForRenew._id || selectedDocForRenew.id, formData);
            toast.success('Renewal request submitted successfully');
            setRenewModalOpen(false);
            dispatch(getContractDocuments(id));
        } catch (err) {
            toast.error(err.response?.data?.message || err.message || 'Failed to renew document');
        } finally {
            setRenewingDoc(false);
        }
    };

    const handleUpdateSubmit = async () => {
        setUpdatingDocMetadata(true);
        try {
            const formData = new FormData();
            if (updateTitle) formData.append('title', updateTitle);
            if (updateDocNo) formData.append('document_number', updateDocNo);
            if (updateStart) formData.append('start_date', updateStart);
            if (updateEnd) formData.append('end_date', updateEnd);
            if (updateReminder) formData.append('renewal_reminder_days', updateReminder.toString());
            if (updateRemarks) formData.append('remarks', updateRemarks);
            if (updateFile) formData.append('file', updateFile);

            await requestUpdateDocumentApi(selectedDocForUpdate._id || selectedDocForUpdate.id, formData);
            toast.success('Update request submitted successfully');
            setUpdateModalOpen(false);
            dispatch(getContractDocuments(id));
        } catch (err) {
            toast.error(err.response?.data?.message || err.message || 'Failed to update document metadata');
        } finally {
            setUpdatingDocMetadata(false);
        }
    };

    const handleDeleteDocSubmit = async () => {
        setDeletingDoc(true);
        try {
            await requestDeleteDocumentApi(selectedDocForDelete._id || selectedDocForDelete.id, deleteRemarks);
            toast.success('Document deletion request submitted successfully');
            setDeleteDocModalOpen(false);
            dispatch(getContractDocuments(id));
        } catch (err) {
            toast.error(err.response?.data?.message || err.message || 'Failed to submit delete request');
        } finally {
            setDeletingDoc(false);
        }
    };

    const handleOpenAccessModal = async (doc) => {
        setSelectedDocForAccess(doc);
        setAccessModalOpen(true);
        setUpdatingAccess(true);
        try {
            const accessRes = await fetchStaffAccessApi(doc._id || doc.id);
            setStaffAccessList(accessRes || []);
            const coordRes = await getCoordinators({ limit: 100 });
            setCoordinatorsList(coordRes?.data?.coordinators || coordRes?.coordinators || coordRes || []);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load access configuration details');
        } finally {
            setUpdatingAccess(false);
        }
    };

    const handleAddAccess = async () => {
        if (!selectedStaffId) return;
        setUpdatingAccess(true);
        try {
            await updateStaffAccessApi(selectedDocForAccess._id || selectedDocForAccess.id, {
                staff_id: selectedStaffId,
                can_view: canViewAccess,
                can_edit: canEditAccess,
            });
            toast.success('Staff access rule updated');
            const accessRes = await fetchStaffAccessApi(selectedDocForAccess._id || selectedDocForAccess.id);
            setStaffAccessList(accessRes || []);
            setSelectedStaffId('');
        } catch (err) {
            toast.error(err.response?.data?.message || err.message || 'Failed to update access rule');
        } finally {
            setUpdatingAccess(false);
        }
    };

    const getDocStatusBadge = (s) => {
        switch (s) {
            case 'active':
                return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400';
            case 'pending_verification':
            case 'pending_renewal_approval':
            case 'pending_update_approval':
            case 'pending_delete_approval':
                return 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400';
            case 'rejected':
            case 'deleted':
                return 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400';
            case 'expired':
                return 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400';
            default:
                return 'bg-gray-100 text-gray-500 dark:bg-gray-700';
        }
    };

    if (currentContractStatus === 'loading' || !currentContract) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
                <Loader2 size={32} className="animate-spin text-violet-500" />
            </div>
        );
    }

    const infoItems = [
        { label: 'Status', value: currentContract.status, icon: Shield },
        { label: 'Contract Number', value: currentContract.contractNumber, icon: FileText },
        { label: 'Company', value: currentContract.company_id?.company_name || currentContract.company_id?.name || '—', icon: Building2 },
        { label: 'Billing Model', value: currentContract.billingModel, icon: CreditCard },
        { label: 'Currency', value: currentContract.currency, icon: CreditCard },
        { label: 'Start Date', value: currentContract.startDate, icon: Calendar },
        { label: 'End Date', value: currentContract.endDate, icon: Calendar },
        { label: 'Agreed Rate', value: currentContract.agreedRate ? `${currentContract.agreedRate} ${currentContract.currency}` : '—', icon: CreditCard },
        { label: 'Max Head Count', value: currentContract.maxHeadCount || '—', icon: Users },
        { label: 'Room Count', value: currentContract.roomCount || '—', icon: Building2 },
        { label: 'Auto Renew', value: currentContract.autoRenew ? 'Yes' : 'No', icon: Settings },
        { label: 'Compliance Required', value: currentContract.complianceRequired ? 'Yes' : 'No', icon: Shield },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-black dark:text-white transition-colors duration-200">
            <div className="max-w-[1200px] mx-auto p-6 md:p-8">
                {/* Back button */}
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 mb-6 transition-colors"
                >
                    <ArrowLeft size={16} /> Back to Contracts
                </button>

                {/* Header */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                                <FileText size={20} className="text-violet-500" />
                            </div>
                            <div>
                                <h1 className="text-2xl text-gray-800 dark:text-gray-100 font-bold font-outfit">{currentContract.contractName}</h1>
                                <div className="text-xs text-gray-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                                    <span>
                                        Number: <span className="font-mono font-semibold text-gray-700 dark:text-gray-200">{currentContract.contractNumber}</span>
                                    </span>
                                    {currentContract.isRenewal && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300 text-[10px] font-bold uppercase tracking-wide">
                                            <RefreshCw size={9} className="shrink-0" />
                                            Renewal V{currentContract.renewalVersion}
                                        </span>
                                    )}
                                    {currentContract.created_by && (
                                        <>
                                            <span className="text-gray-300 dark:text-gray-600">•</span>
                                            <span>
                                                Created by: <span className="font-bold text-violet-600 dark:text-violet-400">{currentContract.created_by?.name || currentContract.created_by?.email || currentContract.created_by}</span>
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Header actions: Edit + Renew */}
                    <div className="flex items-center gap-2 flex-wrap">
                        {canEditContracts && currentContract.status !== 'Terminated' && (
                            <button
                                onClick={() => navigate(`/client/contracts/edit/${currentContract.id}`)}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-semibold hover:border-violet-300 dark:hover:border-violet-500/50 transition-all"
                            >
                                <Pencil size={14} /> Edit
                            </button>
                        )}
                        {canEditContracts && currentContract.status !== 'Terminated' && !currentContract.renewedToContractId && !currentContract.renewed_to_contract_id && (
                            <button
                                id="btn-extend-contract"
                                onClick={() => setExtensionWizardOpen(true)}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-semibold hover:border-violet-300 dark:hover:border-violet-500/50 transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <Calendar size={14} className="text-indigo-500" /> Extend Validity
                            </button>
                        )}
                        {canEditContracts && currentContract.status !== 'Terminated' && !currentContract.renewedToContractId && !currentContract.renewed_to_contract_id && (
                            <button
                                id="btn-renew-contract"
                                onClick={() => setRenewalWizardOpen(true)}
                                disabled={!isRenewalWindowOpen(currentContract)}
                                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                                    isRenewalWindowOpen(currentContract)
                                        ? 'bg-violet-500 hover:bg-violet-600 text-white shadow-lg shadow-violet-500/25 hover:scale-[1.02] active:scale-[0.98]'
                                        : 'bg-gray-100 dark:bg-gray-700/50 text-gray-400 dark:text-gray-500 cursor-not-allowed border border-gray-200 dark:border-gray-700'
                                }`}
                                title={!isRenewalWindowOpen(currentContract) ? `Renewal opens ${currentContract.noticePeriodDays || currentContract.notice_period_days || 60} days before expiry` : 'Renew contract'}
                            >
                                <RefreshCw size={14} /> Renew Contract
                            </button>
                        )}
                        {(currentContract.renewedToContractId || currentContract.renewed_to_contract_id) && (
                            <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-750 text-gray-500 dark:text-gray-400 text-sm font-semibold" title="Validity extensions and renewals are blocked because a future renewal contract exists.">
                                <RefreshCw size={14} /> Already Renewed
                            </span>
                        )}
                        {/* Download Dropdown */}
                        <div className="relative inline-block text-left" id="contract-download-dropdown">
                            <button
                                onClick={() => setDownloadDropdownOpen(!downloadDropdownOpen)}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-semibold hover:border-violet-300 dark:hover:border-violet-500/50 transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <Download size={14} className="text-violet-500" /> Download
                                <svg className="shrink-0 ml-1 fill-current text-gray-400 dark:text-gray-500" width="11" height="7" viewBox="0 0 11 7">
                                    <path d="M5.4 6.8L0 1.4 1.4 0l4 4 4-4 1.4 1.4z" />
                                </svg>
                            </button>
                            {downloadDropdownOpen && (
                                <div className="z-50 absolute right-0 mt-2 w-44 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 rounded-xl shadow-lg py-1.5 focus:outline-none">
                                    <button
                                        onClick={() => {
                                            setDownloadDropdownOpen(false);
                                            window.print();
                                        }}
                                        className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/35 font-semibold text-left"
                                    >
                                        <FileText size={14} className="mr-2 text-rose-500" /> Export PDF
                                    </button>
                                    <button
                                        onClick={() => {
                                            setDownloadDropdownOpen(false);
                                            handleExportCSV();
                                        }}
                                        className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/35 font-semibold text-left"
                                    >
                                        <FileSpreadsheet size={14} className="mr-2 text-emerald-500" /> Export CSV
                                    </button>
                                    <button
                                        onClick={() => {
                                            setDownloadDropdownOpen(false);
                                            handleExportJSON();
                                        }}
                                        className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/35 font-semibold text-left"
                                    >
                                        <FileJson size={14} className="mr-2 text-amber-500" /> Export JSON
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Metrics */}
                {occupancySummary && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm">
                            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Assigned Rooms</div>
                            <div className="text-2xl font-bold mt-1 text-violet-500">{currentContract.roomCount}</div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm">
                            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Current Occupants</div>
                            <div className="text-2xl font-bold mt-1 text-emerald-500">{occupancySummary.current_tenants}</div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm">
                            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Available Slots</div>
                            <div className="text-2xl font-bold mt-1 text-amber-500">
                                {currentContract.billingModel === 'Per Head'
                                    ? occupancySummary.available_headcount
                                    : occupancySummary.available_beds}
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm">
                            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Headcount Cap</div>
                            <div className="text-2xl font-bold mt-1 text-gray-700 dark:text-gray-200">
                                {currentContract.maxHeadCount || 'Unlimited'}
                            </div>
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div className="border-b border-gray-200 dark:border-gray-700 mb-6 flex gap-6">
                    {['overview', 'allocations', 'documents', 'tenants', 'timeline', 'extensions'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`pb-3 text-sm font-bold capitalize border-b-2 transition-all ${activeTab === tab
                                ? 'border-violet-500 text-violet-500'
                                : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Tab Contents */}
                {activeTab === 'overview' && (
                    <div className="space-y-5">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-sm">
                            <h2 className="text-base font-bold mb-4">Contract Information</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                {infoItems.map(({ label, value, icon: Icon }) => (
                                    <div key={label} className="flex gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-700 flex items-center justify-center text-gray-400 shrink-0">
                                            <Icon size={14} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</p>
                                            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 mt-0.5">{value}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {currentContract.notes && (
                                <div className="border-t border-gray-100 dark:border-gray-700/60 pt-4 mt-6">
                                    <h3 className="text-xs font-bold text-gray-400 uppercase">Special Renewal / Agreed Notes</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 leading-relaxed bg-gray-50/50 dark:bg-gray-900/20 p-4 rounded-xl">
                                        {currentContract.notes}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* ── Renewal Chain Card ── */}
                        {renewalChain.length > 1 && (
                            <div className="bg-violet-50 dark:bg-violet-500/5 rounded-2xl border border-violet-100 dark:border-violet-500/20 p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-4">
                                    <RefreshCw size={16} className="text-violet-500" />
                                    <h2 className="text-base font-bold text-violet-700 dark:text-violet-300 font-outfit">Renewal Chain & Version History</h2>
                                </div>
                                <div className="flex flex-wrap items-stretch gap-4">
                                    {renewalChain.map((node, index) => {
                                        const isCurrent = node.id === (currentContract.id || currentContract._id);
                                        return (
                                            <React.Fragment key={node.id}>
                                                {index > 0 && (
                                                    <div className="flex items-center text-gray-300 dark:text-gray-600 font-bold self-center">
                                                        →
                                                    </div>
                                                )}
                                                <button
                                                    onClick={() => navigate(`/client/contracts/${node.id}`)}
                                                    disabled={isCurrent}
                                                    className={`px-4 py-3 rounded-2xl text-xs font-semibold border transition-all text-left flex flex-col gap-1 ${
                                                        isCurrent
                                                            ? 'bg-violet-500 text-white border-violet-600 shadow-lg shadow-violet-500/20 ring-2 ring-violet-500/20'
                                                            : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700/60 hover:border-violet-400 dark:hover:border-violet-500/50 hover:shadow-sm'
                                                    }`}
                                                >
                                                    <span className="text-[9px] uppercase opacity-75 font-bold tracking-wider">Version V{node.renewalVersion}</span>
                                                    <span className="font-mono font-bold text-sm leading-tight">{node.contractNumber}</span>
                                                    <span className="text-[10px] opacity-90 truncate max-w-[140px] mt-0.5">{node.contractName}</span>
                                                    <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase self-start ${
                                                        node.status === 'Active'
                                                            ? (isCurrent ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400')
                                                            : node.status === 'Scheduled'
                                                            ? (isCurrent ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400')
                                                            : node.status === 'Expired'
                                                            ? (isCurrent ? 'bg-white/20 text-white' : 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400')
                                                            : node.status === 'Renewed'
                                                            ? (isCurrent ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400')
                                                            : (isCurrent ? 'bg-white/20 text-white' : 'bg-gray-50 text-gray-500 dark:bg-gray-700 dark:text-gray-400')
                                                    }`}>
                                                        {node.status}
                                                    </span>
                                                </button>
                                            </React.Fragment>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'allocations' && (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-sm">
                        <h2 className="text-base font-bold mb-4">Assigned Assets / Inventory</h2>
                        {allocations.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-12">No allocations assigned to this contract.</p>
                        ) : (
                            <div className="overflow-x-auto border border-gray-100 dark:border-gray-700/40 rounded-xl">
                                <table className="w-full text-xs text-left">
                                    <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-700/40">
                                        <tr>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Type</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Target Facility</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Qty / Capacity</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Rate</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Date Range</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allocations.map(a => (
                                            <tr key={a._id || a.id} className="border-b border-gray-55 dark:border-gray-700/20">
                                                <td className="px-5 py-3 font-semibold text-gray-800 dark:text-gray-200">{a.allocation_type}</td>
                                                <td className="px-5 py-3 text-gray-600 dark:text-gray-400">
                                                    {a.room_id?.room_number ? `Room ${a.room_id.room_number}` : a.building_id?.name || a.building_id?.building_number || 'Global'}
                                                </td>
                                                <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{a.quantity ?? 1}</td>
                                                <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{a.rate ? `${a.rate} ${currentContract.currency}` : '—'}</td>
                                                <td className="px-5 py-3 text-gray-600 dark:text-gray-400">
                                                    {new Date(a.start_date).toLocaleDateString()} - {new Date(a.end_date).toLocaleDateString()}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${a.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                                                        {a.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'documents' && (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-base font-bold">Contract Documents</h2>
                            <button
                                onClick={() => setUploadModalOpen(true)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-xs font-semibold shadow-sm transition-all"
                            >
                                <Plus size={12} />
                                Upload Document
                            </button>
                        </div>
                        {documents.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-12">No files or certificate copies uploaded.</p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {documents.map(d => (
                                    <div key={d._id || d.id} className="border border-gray-100 dark:border-gray-700/40 rounded-xl p-4 bg-gray-50/20 dark:bg-gray-900/10 flex flex-col justify-between gap-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <FileText size={16} className="text-violet-500 shrink-0" />
                                                    <p className="text-xs font-bold text-gray-800 dark:text-gray-100 truncate">{d.title || d.document_name}</p>
                                                    {d.is_restricted && <Lock size={12} className="text-rose-500 shrink-0" />}
                                                </div>
                                                <p className="text-[10px] text-gray-400 mt-1">
                                                    No: {d.document_number} | Scope: {d.document_scope}
                                                </p>
                                                <p className="text-[10px] text-gray-400 mt-0.5">
                                                    Validity: {d.start_date ? new Date(d.start_date).toLocaleDateString() : '—'} to {d.end_date ? new Date(d.end_date).toLocaleDateString() : '—'}
                                                </p>
                                            </div>
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold capitalize ${getDocStatusBadge(d.status)}`}>
                                                {d.status?.replace(/_/g, ' ')}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800/40 pt-2.5 mt-1">
                                            <div className="flex items-center gap-1">
                                                {d.file_url && (
                                                    <a
                                                        href={d.file_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-1.5 text-violet-500 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0"
                                                    >
                                                        <Download size={13} /> View
                                                    </a>
                                                )}
                                                <button
                                                    onClick={() => {
                                                        setSelectedDocForRenew(d);
                                                        setRenewDocNo(d.document_number);
                                                        setRenewStart(d.start_date ? new Date(d.start_date).toISOString().split('T')[0] : '');
                                                        setRenewEnd(d.end_date ? new Date(d.end_date).toISOString().split('T')[0] : '');
                                                        setRenewReminder(d.renewal_reminder_days || 30);
                                                        setRenewModalOpen(true);
                                                    }}
                                                    className="p-1.5 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg text-xs font-semibold flex items-center gap-1"
                                                >
                                                    <RefreshCw size={13} /> Renew
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setSelectedDocForUpdate(d);
                                                        setUpdateTitle(d.title || d.document_name || '');
                                                        setUpdateDocNo(d.document_number || '');
                                                        setUpdateStart(d.start_date ? new Date(d.start_date).toISOString().split('T')[0] : '');
                                                        setUpdateEnd(d.end_date ? new Date(d.end_date).toISOString().split('T')[0] : '');
                                                        setUpdateReminder(d.renewal_reminder_days || 30);
                                                        setUpdateModalOpen(true);
                                                    }}
                                                    className="p-1.5 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10 rounded-lg text-xs font-semibold flex items-center gap-1"
                                                >
                                                    <Pencil size={13} /> Update
                                                </button>
                                            </div>

                                            <div className="flex items-center gap-1">
                                                {isClientAdmin && d.is_restricted && (
                                                    <button
                                                        onClick={() => handleOpenAccessModal(d)}
                                                        className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg text-xs font-semibold"
                                                        title="Coordinator Access"
                                                    >
                                                        <Shield size={13} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => {
                                                        setSelectedDocForDelete(d);
                                                        setDeleteRemarks('');
                                                        setDeleteDocModalOpen(true);
                                                    }}
                                                    className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg text-xs font-semibold"
                                                    title="Request Delete"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'tenants' && (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                            <h2 className="text-base font-bold">Active Linked Tenants</h2>
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search linked tenants…"
                                        value={tenantSearch}
                                        onChange={e => setTenantSearch(e.target.value)}
                                        className="pl-8 pr-8 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 focus:ring-violet-500/30"
                                    />
                                    {tenantSearch && (
                                        <button onClick={() => setTenantSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            <X size={12} />
                                        </button>
                                    )}
                                </div>
                                {canLinkTenantsToContracts && (
                                    <button
                                        onClick={handleOpenAttachModal}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-xs font-semibold shadow-sm transition-all"
                                    >
                                        <Plus size={12} />
                                        Link Tenant
                                    </button>
                                )}
                            </div>
                        </div>

                        {tenantsLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 size={24} className="animate-spin text-violet-500" />
                            </div>
                        ) : tenants.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-12">No tenants currently linked to this contract.</p>
                        ) : (
                            <div className="overflow-x-auto border border-gray-100 dark:border-gray-700/40 rounded-xl">
                                <table className="w-full text-xs text-left">
                                    <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-700/40">
                                        <tr>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Tenant Name</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Employee ID</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Email</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Phone</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Location / Assignment</th>
                                            {canLinkTenantsToContracts && <th className="px-5 py-3 text-gray-500 uppercase">Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tenants.map(t => (
                                            <tr key={t._id || t.id} className="border-b border-gray-50 dark:border-gray-700/20">
                                                <td className="px-5 py-3 font-semibold text-gray-800 dark:text-gray-200">{t.name || t.full_name}</td>
                                                <td className="px-5 py-3 text-gray-600 dark:text-gray-400 font-mono">{t.employee_id || 'N/A'}</td>
                                                <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{t.email}</td>
                                                <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{t.phone || 'N/A'}</td>
                                                <td className="px-5 py-3 text-gray-600 dark:text-gray-400">
                                                    {t.allocation_status ? (
                                                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                                            Allocated: {t.camp_id?.camp_name || t.camp_name || 'Camp'}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400 italic">Unassigned</span>
                                                    )}
                                                </td>
                                                {canLinkTenantsToContracts && (
                                                    <td className="px-5 py-3">
                                                        <button
                                                            onClick={() => handleDetachTenant(t.id || t._id)}
                                                            title="Unlink Tenant"
                                                            className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                                                        >
                                                            <Link2Off size={14} />
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}


                {activeTab === 'timeline' && (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-sm">
                        <h2 className="text-base font-bold mb-6 font-outfit">Contract Activity Timeline</h2>
                        {timelineEvents.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-12">No activity events found for this contract.</p>
                        ) : (
                            <div className="relative border-l-2 border-violet-100 dark:border-violet-900/60 ml-4 pl-6 space-y-8">
                                {timelineEvents.map((event, idx) => {
                                    const IconComponent = event.icon;
                                    return (
                                        <div key={idx} className="relative">
                                            {/* Icon Node */}
                                            <span className={`absolute -left-10 top-0.5 rounded-full p-1.5 flex items-center justify-center ${event.color} shadow-xs`}>
                                                <IconComponent size={13} />
                                            </span>
                                            <div>
                                                <div className="flex items-center justify-between gap-4">
                                                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">{event.title}</h3>
                                                    <span className="text-[10px] font-bold text-gray-400 font-mono">
                                                        {event.date.toLocaleDateString()} {event.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                                                    {event.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'extensions' && (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-sm">
                        <h2 className="text-base font-bold mb-4 font-outfit">Extension History</h2>
                        {!currentContract.extensions || currentContract.extensions.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-12">No extensions have been recorded for this contract.</p>
                        ) : (
                            <div className="overflow-x-auto border border-gray-100 dark:border-gray-700/40 rounded-xl">
                                <table className="w-full text-xs text-left">
                                    <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-700/40">
                                        <tr>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Previous End Date</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">New End Date</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Extension Date</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Reason / Remarks</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Extended By</th>
                                            <th className="px-5 py-3 text-gray-500 uppercase">Attachment</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {currentContract.extensions.map((ext, idx) => {
                                            const doc = documents.find(d => (d.id || d._id) === ext.document_id);
                                            return (
                                                <tr key={idx} className="border-b border-gray-50 dark:border-gray-700/20">
                                                    <td className="px-5 py-3 font-semibold text-gray-800 dark:text-gray-200">
                                                        {new Date(ext.previous_end_date).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-5 py-3 font-semibold text-violet-600 dark:text-violet-400">
                                                        {new Date(ext.new_end_date).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-5 py-3 text-gray-600 dark:text-gray-400">
                                                        {ext.extended_at || ext.created_at ? new Date(ext.extended_at || ext.created_at).toLocaleDateString() : '—'}
                                                    </td>
                                                    <td className="px-5 py-3 text-gray-600 dark:text-gray-400">
                                                        {ext.extension_reason || '—'}
                                                    </td>
                                                    <td className="px-5 py-3 text-gray-600 dark:text-gray-400">
                                                        {ext.extended_by} ({ext.extended_by_role || 'Staff'})
                                                    </td>
                                                    <td className="px-5 py-3">
                                                        {doc?.file_url ? (
                                                            <a
                                                                href={doc.file_url}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-violet-500 hover:text-violet-600 font-semibold inline-flex items-center gap-1"
                                                            >
                                                                <Download size={13} /> View Addendum
                                                            </a>
                                                        ) : (
                                                            <span className="text-gray-400 italic">No document</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* Upload Modal */}
                <ModalBasic id="upload-doc-modal" modalOpen={uploadModalOpen} setModalOpen={setUploadModalOpen} title="Upload Document Copy">
                    <div className="px-5 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Title</label>
                                <input type="text" value={uploadTitle} onChange={e => setUploadTitle(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" placeholder="e.g. Trade License Copy" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Doc Number</label>
                                <input type="text" value={uploadDocNo} onChange={e => setUploadDocNo(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" placeholder="e.g. LIC-90210" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Scope</label>
                                <select value={uploadScope} onChange={e => setUploadScope(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                                    <option value="company_contract">Company Contract</option>
                                    <option value="tenant_contract">Tenant Contract</option>
                                    <option value="company_compliance">Company Compliance</option>
                                    <option value="tenant_compliance">Tenant Compliance</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Document Type</label>
                                <input type="text" value={uploadType} onChange={e => setUploadType(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Start Date</label>
                                <input type="date" value={uploadStart} onChange={e => setUploadStart(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">End Date</label>
                                <input type="date" value={uploadEnd} onChange={e => setUploadEnd(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Reminder Days</label>
                                <input type="number" value={uploadReminder} onChange={e => setUploadReminder(parseInt(e.target.value) || 0)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                            </div>
                            <div className="flex items-center mt-6">
                                <input type="checkbox" id="upload-restrict-check" checked={uploadRestricted} onChange={e => setUploadRestricted(e.target.checked)} className="rounded text-violet-500 border-gray-200 dark:border-gray-700" />
                                <label htmlFor="upload-restrict-check" className="text-xs text-gray-600 dark:text-gray-300 ml-2 font-semibold">Restrict access to coordinators</label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Remarks</label>
                            <textarea value={uploadRemarks} onChange={e => setUploadRemarks(e.target.value)} rows={2} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" placeholder="Provide upload notes..." />
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">PDF / Image File</label>
                            <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={e => setUploadFile(e.target.files[0])} className="w-full text-xs" />
                        </div>
                    </div>
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                        <button onClick={() => setUploadModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-xs">
                            Cancel
                        </button>
                        <button onClick={handleUploadSubmit} disabled={uploadingDoc} className="btn bg-violet-500 hover:bg-violet-600 text-white text-xs font-semibold">
                            {uploadingDoc ? 'Uploading...' : 'Submit Upload'}
                        </button>
                    </div>
                </ModalBasic>

                {/* Renewal Modal */}
                <ModalBasic id="renew-doc-modal" modalOpen={renewModalOpen} setModalOpen={setRenewModalOpen} title="Renew Contract Document Copy">
                    <div className="px-5 py-5 space-y-4">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">New Document Number</label>
                            <input type="text" value={renewDocNo} onChange={e => setRenewDocNo(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">New Start Date</label>
                                <input type="date" value={renewStart} onChange={e => setRenewStart(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">New End Date</label>
                                <input type="date" value={renewEnd} onChange={e => setRenewEnd(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Renewal Reminder Days</label>
                            <input type="number" value={renewReminder} onChange={e => setRenewReminder(parseInt(e.target.value) || 0)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">New Remarks</label>
                            <textarea value={renewRemarks} onChange={e => setRenewRemarks(e.target.value)} rows={2} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" placeholder="Provide renewal explanation..." />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">New PDF / Document File Copy</label>
                            <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={e => setRenewFile(e.target.files[0])} className="w-full text-xs" />
                        </div>
                    </div>
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                        <button onClick={() => setRenewModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-xs">
                            Cancel
                        </button>
                        <button onClick={handleRenewSubmit} disabled={renewingDoc} className="btn bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold">
                            {renewingDoc ? 'Submitting...' : 'Request Renewal'}
                        </button>
                    </div>
                </ModalBasic>

                {/* Update Modal */}
                <ModalBasic id="update-doc-modal" modalOpen={updateModalOpen} setModalOpen={setUpdateModalOpen} title="Request Document Metadata Update">
                    <div className="px-5 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Title</label>
                            <input type="text" value={updateTitle} onChange={e => setUpdateTitle(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Document Number</label>
                            <input type="text" value={updateDocNo} onChange={e => setUpdateDocNo(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Start Date</label>
                                <input type="date" value={updateStart} onChange={e => setUpdateStart(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">End Date</label>
                                <input type="date" value={updateEnd} onChange={e => setUpdateEnd(e.target.value)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Renewal Reminder Days</label>
                            <input type="number" value={updateReminder} onChange={e => setUpdateReminder(parseInt(e.target.value) || 0)} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Update Remarks</label>
                            <textarea value={updateRemarks} onChange={e => setUpdateRemarks(e.target.value)} rows={2} className="w-full p-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" placeholder="State reason for changes..." />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Replace Document File Copy (Optional)</label>
                            <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={e => setUpdateFile(e.target.files[0])} className="w-full text-xs" />
                        </div>
                    </div>
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                        <button onClick={() => setUpdateModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-xs">
                            Cancel
                        </button>
                        <button onClick={handleUpdateSubmit} disabled={updatingDocMetadata} className="btn bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold">
                            {updatingDocMetadata ? 'Submitting...' : 'Request Update'}
                        </button>
                    </div>
                </ModalBasic>

                {/* Staff Access Modal */}
                <ModalBasic id="staff-access-modal" modalOpen={accessModalOpen} setModalOpen={setAccessModalOpen} title="Restrict & Configure Coordinator Access">
                    <div className="px-5 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
                        <p className="text-xs text-gray-500 leading-relaxed">
                            Since this document is marked as restricted, only coordinators explicitly granted view permissions can see it in their portal.
                        </p>

                        <div className="border border-gray-100 dark:border-gray-700/60 rounded-xl p-3 bg-gray-50/20 dark:bg-gray-900/10 space-y-3">
                            <h4 className="text-xs font-bold text-gray-400 uppercase">Grant Access to Coordinator</h4>
                            <div className="flex gap-2 items-center">
                                <select value={selectedStaffId} onChange={e => setSelectedStaffId(e.target.value)} className="flex-1 p-2 text-xs rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                                    <option value="">-- Choose Coordinator --</option>
                                    {coordinatorsList.map(c => (
                                        <option key={c._id || c.id} value={c._id || c.id}>{c.name || c.full_name || c.username}</option>
                                    ))}
                                </select>
                                <div className="flex items-center gap-1.5">
                                    <input type="checkbox" id="access-view-check" checked={canViewAccess} onChange={e => setCanViewAccess(e.target.checked)} />
                                    <label htmlFor="access-view-check" className="text-xs text-gray-500">View</label>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <input type="checkbox" id="access-edit-check" checked={canEditAccess} onChange={e => setCanEditAccess(e.target.checked)} />
                                    <label htmlFor="access-edit-check" className="text-xs text-gray-500">Edit</label>
                                </div>
                                <button onClick={handleAddAccess} disabled={!selectedStaffId || updatingAccess} className="px-3 py-2 bg-violet-500 hover:bg-violet-600 text-white rounded-xl text-xs font-semibold shrink-0">
                                    Grant
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h4 className="text-xs font-bold text-gray-400 uppercase">Coordinators with Access</h4>
                            {staffAccessList.length === 0 ? (
                                <p className="text-xs text-gray-400 italic">No explicit coordinator access granted yet.</p>
                            ) : (
                                <div className="space-y-1.5">
                                    {staffAccessList.map(a => (
                                        <div key={a._id || a.id} className="flex justify-between items-center bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 p-2.5 rounded-lg text-xs">
                                            <div>
                                                <p className="font-semibold text-gray-800 dark:text-gray-200">
                                                    {a.staff_id?.name || a.staff_id?.full_name || a.staff_id?.username || 'Staff'}
                                                </p>
                                                <p className="text-[10px] text-gray-400 mt-0.5">
                                                    Permissions: {a.can_view ? 'View' : 'None'}{a.can_edit ? ', Edit' : ''}
                                                </p>
                                            </div>
                                            <button
                                                onClick={async () => {
                                                    setUpdatingAccess(true);
                                                    try {
                                                        await updateStaffAccessApi(selectedDocForAccess._id || selectedDocForAccess.id, {
                                                            staff_id: a.staff_id?._id || a.staff_id?.id || a.staff_id,
                                                            can_view: false,
                                                            can_edit: false,
                                                        });
                                                        toast.success('Access revoked');
                                                        const accessRes = await fetchStaffAccessApi(selectedDocForAccess._id || selectedDocForAccess.id);
                                                        setStaffAccessList(accessRes || []);
                                                    } catch (err) {
                                                        toast.error('Failed to revoke access');
                                                    } finally {
                                                        setUpdatingAccess(false);
                                                    }
                                                }}
                                                className="text-[10px] text-rose-500 hover:underline"
                                            >
                                                Revoke
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                        <button onClick={() => setAccessModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-xs">
                            Close Configuration
                        </button>
                    </div>
                </ModalBasic>

                {/* Delete Request Modal */}
                <ModalBasic id="delete-doc-modal" modalOpen={deleteDocModalOpen} setModalOpen={setDeleteDocModalOpen} title="Request Document Deletion">
                    <div className="px-5 py-5 space-y-4">
                        <p className="text-xs text-gray-500 leading-relaxed">
                            Request deletion approval from Client Admin. The document status will be marked as "Pending delete approval" and will remain active until approved.
                        </p>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Reason / Remarks for Deletion</label>
                            <textarea value={deleteRemarks} onChange={e => setDeleteRemarks(e.target.value)} rows={3} className="w-full p-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" placeholder="Provide justification for deleting this record..." />
                        </div>
                    </div>
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                        <button onClick={() => setDeleteDocModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-xs">
                            Cancel
                        </button>
                        <button onClick={handleDeleteDocSubmit} disabled={deletingDoc || !deleteRemarks} className="btn bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold disabled:opacity-50">
                            {deletingDoc ? 'Submitting...' : 'Confirm Delete Request'}
                        </button>
                    </div>
                </ModalBasic>
                {/* Contract Renewal Wizard — always mounted, visibility controlled by isOpen */}
                <ContractRenewalWizard
                    isOpen={renewalWizardOpen}
                    onClose={() => setRenewalWizardOpen(false)}
                    contract={currentContract}
                    allocations={allocations}
                    tenants={tenants}
                    toast={toast}
                    onSuccess={() => {
                        dispatch(getContractById(id));
                        dispatch(getContractAllocations(id));
                        dispatch(getContractOccupancy(id));
                    }}
                />

                {/* Contract Extension Wizard — always mounted, visibility controlled by isOpen */}
                <ContractExtensionWizard
                    isOpen={extensionWizardOpen}
                    onClose={() => setExtensionWizardOpen(false)}
                    contract={currentContract}
                    toast={toast}
                    onSuccess={() => {
                        dispatch(getContractById(id));
                        dispatch(getContractAllocations(id));
                        dispatch(getContractOccupancy(id));
                    }}
                />

                {/* Printable Contract Area (Only visible during print) */}
                <div id="printable-contract-area" className="hidden">
                    <div style={{ padding: '40px', fontFamily: 'system-ui, sans-serif', color: '#1f2937', backgroundColor: 'white' }}>
                        {/* Header Section */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #6d28d9', paddingBottom: '20px', marginBottom: '30px' }}>
                            <div>
                                <h1 style={{ fontSize: '26px', fontWeight: 'bold', color: '#6d28d9', margin: 0 }}>COMMERCIAL CONTRACT AGREEMENT</h1>
                                <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '5px' }}>Facility Management Dashboard System</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ margin: 0, fontSize: '13px', fontWeight: 'bold', color: '#4b5563' }}>Contract Number</p>
                                <p style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', fontFamily: 'monospace', color: '#111827' }}>{currentContract?.contractNumber || '—'}</p>
                            </div>
                        </div>

                        {/* Contract Meta Info */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                            <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px' }}>
                                <h2 style={{ fontSize: '14px', fontWeight: 'bold', borderBottom: '1px solid #f3f4f6', paddingBottom: '8px', marginBottom: '12px', color: '#374151' }}>Contract Info</h2>
                                <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
                                    <tbody>
                                        <tr>
                                            <td style={{ padding: '4px 0', color: '#6b7280', fontWeight: '500' }}>Contract Name:</td>
                                            <td style={{ padding: '4px 0', fontWeight: 'bold', textAlign: 'right', color: '#111827' }}>{currentContract?.contractName || '—'}</td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '4px 0', color: '#6b7280', fontWeight: '500' }}>Company Name:</td>
                                            <td style={{ padding: '4px 0', fontWeight: 'bold', textAlign: 'right', color: '#111827' }}>{currentContract?.company_id?.company_name || currentContract?.company_id?.name || '—'}</td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '4px 0', color: '#6b7280', fontWeight: '500' }}>Status:</td>
                                            <td style={{ padding: '4px 0', fontWeight: 'bold', textAlign: 'right', color: '#6d28d9' }}>{currentContract?.status || '—'}</td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '4px 0', color: '#6b7280', fontWeight: '500' }}>Billing Model:</td>
                                            <td style={{ padding: '4px 0', fontWeight: 'bold', textAlign: 'right', color: '#111827' }}>{currentContract?.billingModel || '—'}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px' }}>
                                <h2 style={{ fontSize: '14px', fontWeight: 'bold', borderBottom: '1px solid #f3f4f6', paddingBottom: '8px', marginBottom: '12px', color: '#374151' }}>Validity & Commercials</h2>
                                <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
                                    <tbody>
                                        <tr>
                                            <td style={{ padding: '4px 0', color: '#6b7280', fontWeight: '500' }}>Start Date:</td>
                                            <td style={{ padding: '4px 0', fontWeight: 'bold', textAlign: 'right', color: '#111827' }}>{currentContract?.startDate || '—'}</td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '4px 0', color: '#6b7280', fontWeight: '500' }}>End Date:</td>
                                            <td style={{ padding: '4px 0', fontWeight: 'bold', textAlign: 'right', color: '#111827' }}>{currentContract?.endDate || '—'}</td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '4px 0', color: '#6b7280', fontWeight: '500' }}>Agreed Rate:</td>
                                            <td style={{ padding: '4px 0', fontWeight: 'bold', textAlign: 'right', color: '#111827' }}>{currentContract?.agreedRate ? `${currentContract.agreedRate} ${currentContract.currency || ''}` : '—'}</td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '4px 0', color: '#6b7280', fontWeight: '500' }}>Auto Renew:</td>
                                            <td style={{ padding: '4px 0', fontWeight: 'bold', textAlign: 'right', color: '#111827' }}>{currentContract?.autoRenew ? 'Yes' : 'No'}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Occupancy and Capacity metrics */}
                        {occupancySummary && (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '30px', textAlign: 'center' }}>
                                <div style={{ backgroundColor: '#f9fafb', borderRadius: '8px', padding: '12px', border: '1px solid #e5e7eb' }}>
                                    <div style={{ fontSize: '10px', color: '#6b7280', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.05em' }}>Assigned Rooms</div>
                                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#6d28d9', marginTop: '4px' }}>{currentContract?.roomCount || 0}</div>
                                </div>
                                <div style={{ backgroundColor: '#f9fafb', borderRadius: '8px', padding: '12px', border: '1px solid #e5e7eb' }}>
                                    <div style={{ fontSize: '10px', color: '#6b7280', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.05em' }}>Current Occupants</div>
                                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#10b981', marginTop: '4px' }}>{occupancySummary.current_tenants || 0}</div>
                                </div>
                                <div style={{ backgroundColor: '#f9fafb', borderRadius: '8px', padding: '12px', border: '1px solid #e5e7eb' }}>
                                    <div style={{ fontSize: '10px', color: '#6b7280', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.05em' }}>Available Slots</div>
                                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#f59e0b', marginTop: '4px' }}>
                                        {currentContract?.billingModel === 'Per Head' ? occupancySummary.available_headcount : occupancySummary.available_beds}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Allocations Table */}
                        <div style={{ marginBottom: '30px' }}>
                            <h2 style={{ fontSize: '14px', fontWeight: 'bold', color: '#374151', marginBottom: '10px', borderBottom: '1px solid #e5e7eb', paddingBottom: '6px' }}>Assigned Assets / Inventory</h2>
                            {(!allocations || allocations.length === 0) ? (
                                <p style={{ fontSize: '12px', color: '#9ca3af', fontStyle: 'italic' }}>No allocations assigned.</p>
                            ) : (
                                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '2px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Type</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Facility/Room</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Qty</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Rate</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Start Date</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>End Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allocations.map((a, idx) => (
                                            <tr key={a._id || a.id || idx} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                <td style={{ padding: '6px 10px', fontWeight: '600', color: '#111827' }}>{a.allocation_type || '—'}</td>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>
                                                    {a.room_id?.room_number ? `Room ${a.room_id.room_number}` : a.building_id?.name || a.building_id?.building_number || 'Global'}
                                                </td>
                                                <td style={{ padding: '6px 10px', color: '#111827' }}>{a.quantity ?? 1}</td>
                                                <td style={{ padding: '6px 10px', color: '#111827' }}>{a.rate ? `${a.rate} ${currentContract?.currency || ''}` : '—'}</td>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>{a.start_date ? new Date(a.start_date).toLocaleDateString() : '—'}</td>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>{a.end_date ? new Date(a.end_date).toLocaleDateString() : '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* Extensions Table */}
                        {currentContract?.extensions && currentContract.extensions.length > 0 && (
                            <div style={{ marginBottom: '30px' }}>
                                <h2 style={{ fontSize: '14px', fontWeight: 'bold', color: '#374151', marginBottom: '10px', borderBottom: '1px solid #e5e7eb', paddingBottom: '6px' }}>Extension History</h2>
                                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '2px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Previous End Date</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>New End Date</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Extension Date</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Reason / Remarks</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Extended By</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {currentContract.extensions.map((ext, idx) => (
                                            <tr key={idx} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>{new Date(ext.previous_end_date).toLocaleDateString()}</td>
                                                <td style={{ padding: '6px 10px', color: '#4f46e5', fontWeight: 'bold' }}>{new Date(ext.new_end_date).toLocaleDateString()}</td>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>{ext.extended_at || ext.created_at ? new Date(ext.extended_at || ext.created_at).toLocaleDateString() : '—'}</td>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>{ext.extension_reason || '—'}</td>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>{ext.extended_by} ({ext.extended_by_role || 'Staff'})</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Attached Documents Table */}
                        {documents && documents.length > 0 && (
                            <div style={{ marginBottom: '30px' }}>
                                <h2 style={{ fontSize: '14px', fontWeight: 'bold', color: '#374151', marginBottom: '10px', borderBottom: '1px solid #e5e7eb', paddingBottom: '6px' }}>Attached Documents / Certificates</h2>
                                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '2px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Document Title</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Document Number</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Scope</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Validity Period</th>
                                            <th style={{ padding: '6px 10px', fontWeight: 'bold', color: '#4b5563' }}>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {documents.map((d, idx) => (
                                            <tr key={d._id || d.id || idx} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                <td style={{ padding: '6px 10px', fontWeight: '600', color: '#111827' }}>{d.title || d.document_name || '—'}</td>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>{d.document_number || '—'}</td>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>{d.document_scope || '—'}</td>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>
                                                    {d.start_date ? new Date(d.start_date).toLocaleDateString() : '—'} - {d.end_date ? new Date(d.end_date).toLocaleDateString() : '—'}
                                                </td>
                                                <td style={{ padding: '6px 10px', color: '#4b5563' }}>{d.status?.replace(/_/g, ' ') || '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Execution & Signatures Section */}
                        <div style={{ marginTop: '50px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px' }}>
                            <div style={{ borderTop: '1px dashed #9ca3af', paddingTop: '8px', textAlign: 'center' }}>
                                <p style={{ margin: 0, fontSize: '12px', fontWeight: 'bold', color: '#111827' }}>Client Administrator Signature</p>
                                <p style={{ margin: '4px 0 0 0', fontSize: '10px', color: '#6b7280' }}>Facility Management Representative</p>
                            </div>
                            <div style={{ borderTop: '1px dashed #9ca3af', paddingTop: '8px', textAlign: 'center' }}>
                                <p style={{ margin: 0, fontSize: '12px', fontWeight: 'bold', color: '#111827' }}>Company Representative Signature</p>
                                <p style={{ margin: '4px 0 0 0', fontSize: '10px', color: '#6b7280' }}>{currentContract?.company_id?.company_name || currentContract?.company_id?.name || 'Authorized Signatory'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Print Styles CSS Override */}
                <style dangerouslySetInnerHTML={{__html: `
                    @media print {
                        body * {
                            visibility: hidden !important;
                        }
                        #printable-contract-area, #printable-contract-area * {
                            visibility: visible !important;
                        }
                        #printable-contract-area {
                            position: absolute !important;
                            left: 0 !important;
                            top: 0 !important;
                            width: 100% !important;
                            display: block !important;
                            background: white !important;
                            color: #1f2937 !important;
                        }
                        html, body {
                            background: white !important;
                            color: black !important;
                        }
                    }
                `}} />
            </div>
        </div>
    );
}

export default ContractDetail;
