import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchPendingApprovalsApi, handleApprovalApi } from '../../features/contracts/contractAPI';
import PaginationClassic from '../../components/PaginationClassic';
import ModalBasic from '../../components/ModalBasic';
import DropdownClassic from '../../components/DropdownClassic';
import { useToast } from '../../context/ToastContext';
import { Inbox, CheckCircle2, XCircle, Search, RefreshCw, Clock, MessageSquare, FileText, ArrowRight } from 'lucide-react';

function ApprovalsInbox() {
    const navigate = useNavigate();
    const toast = useToast();

    const [requests, setRequests] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [typeFilter, setTypeFilter] = useState('');
    
    // Approval / Rejection modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [modalAction, setModalAction] = useState('approve'); // 'approve' | 'reject'
    const [remarks, setRemarks] = useState('');
    const [processing, setProcessing] = useState(false);

    const limit = 10;

    const loadPendingApprovals = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetchPendingApprovalsApi({
                page: currentPage,
                limit,
                ...(typeFilter && { request_type: typeFilter }),
            });
            setRequests(res.items || []);
            setTotal(res.total || 0);
        } catch (err) {
            toast.error(err.response?.data?.message || err.message || 'Failed to load approvals');
        } finally {
            setLoading(false);
        }
    }, [currentPage, typeFilter, toast]);

    useEffect(() => {
        loadPendingApprovals();
    }, [loadPendingApprovals]);

    const handleActionClick = (req, action) => {
        setSelectedRequest(req);
        setModalAction(action);
        setRemarks('');
        setModalOpen(true);
    };

    const handleConfirmAction = async () => {
        if (!selectedRequest) return;
        setProcessing(true);
        try {
            await handleApprovalApi(selectedRequest.id, modalAction, remarks);
            toast.success(`Request ${modalAction}d successfully`);
            setModalOpen(false);
            loadPendingApprovals();
        } catch (err) {
            toast.error(err.response?.data?.message || err.message || `Failed to ${modalAction} request`);
        } finally {
            setProcessing(false);
        }
    };

    const getRequestTypeBadge = (type) => {
        switch (type) {
            case 'upload':
                return 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400';
            case 'update':
                return 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400';
            case 'renew':
                return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400';
            case 'delete':
                return 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400';
            default:
                return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300';
        }
    };

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                {/* Header */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                                <Inbox size={20} className="text-violet-500" />
                            </div>
                            <div>
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold font-outfit">Approvals Inbox</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                                    Review, verify, and approve contract document uploads, renewals, updates, and deletes
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-4 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                        <div className="w-48">
                            <DropdownClassic
                                options={[
                                    { id: '', value: 'All Request Types' },
                                    { id: 'upload', value: 'New Uploads' },
                                    { id: 'update', value: 'Updates' },
                                    { id: 'renew', value: 'Renewals' },
                                    { id: 'delete', value: 'Deletions' }
                                ]}
                                selected={typeFilter}
                                setSelected={val => { setTypeFilter(val); setCurrentPage(1); }}
                            />
                        </div>

                        <button
                            onClick={loadPendingApprovals}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                            Refresh
                        </button>
                    </div>
                    
                    <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                        Total Pending: <span className="font-semibold text-violet-500">{total}</span>
                    </div>
                </div>

                {/* Table */}
                {loading && requests.length === 0 ? (
                    <div className="flex items-center justify-center py-24">
                        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : requests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/50 rounded-2xl">
                        <Inbox size={40} className="mb-3 opacity-40 text-violet-500" />
                        <p className="text-base font-semibold text-gray-700 dark:text-gray-200">Inbox is clean</p>
                        <p className="text-sm mt-1 text-gray-400 dark:text-gray-500">No pending document verification requests found</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 dark:border-gray-700/50 bg-gray-50/50 dark:bg-gray-800/30">
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Type</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Document Details</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Target Link</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Requested By</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Notes / Changes</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map((r, i) => {
                                        const doc = r.document_id || {};
                                        return (
                                            <tr
                                                key={r.id}
                                                className={`border-b border-gray-50 dark:border-gray-700/30 transition-colors hover:bg-gray-50/50 dark:hover:bg-gray-700/20 ${i === requests.length - 1 ? 'border-b-0' : ''}`}
                                            >
                                                <td className="px-5 py-4">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${getRequestTypeBadge(r.request_type)}`}>
                                                        {r.request_type}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div>
                                                        <div className="font-semibold text-gray-800 dark:text-gray-100 text-sm">
                                                            {doc.title || 'Untitled Document'}
                                                        </div>
                                                        <div className="text-xs text-gray-400 font-mono mt-0.5">
                                                            No: {doc.document_number || 'N/A'}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="text-xs text-gray-600 dark:text-gray-300 font-medium">
                                                        <span className="text-gray-400 uppercase mr-1">Owner:</span>
                                                        {doc.owner_type === 'contract' && 'Contract'}
                                                        {doc.owner_type === 'company' && 'Company'}
                                                        {doc.owner_type === 'tenant' && 'Tenant'}
                                                    </div>
                                                    {r.new_data?.file_url && (
                                                        <a 
                                                            href={r.new_data.file_url} 
                                                            target="_blank" 
                                                            rel="noreferrer" 
                                                            className="text-xs text-violet-500 hover:text-violet-600 font-semibold flex items-center gap-1 mt-1"
                                                        >
                                                            <FileText size={12} />
                                                            View File Copy
                                                        </a>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                            Role: <span className="font-bold">{r.requested_by_role}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-xs text-gray-500 dark:text-gray-400 font-medium">
                                                    {r.requested_at ? new Date(r.requested_at).toLocaleString() : 'N/A'}
                                                </td>
                                                <td className="px-5 py-4 max-w-[250px]">
                                                    <div className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
                                                        <span className="text-gray-400 block font-semibold mb-0.5">Remarks:</span>
                                                        {r.remarks || 'No remarks provided'}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleActionClick(r, 'approve')}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold shadow-sm transition-all"
                                                        >
                                                            <CheckCircle2 size={13} />
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleActionClick(r, 'reject')}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold shadow-sm transition-all"
                                                        >
                                                            <XCircle size={13} />
                                                            Reject
                                                        </button>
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

            {/* Verification Modal */}
            <ModalBasic id="verification-modal" modalOpen={modalOpen} setModalOpen={setModalOpen} title={`${modalAction === 'approve' ? 'Approve' : 'Reject'} Document Request`}>
                <div className="px-5 py-5 space-y-4">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Are you sure you want to <span className={`font-semibold ${modalAction === 'approve' ? 'text-emerald-500' : 'text-rose-500'}`}>{modalAction}</span> request for:
                        <strong className="block text-gray-800 dark:text-white mt-1">"{selectedRequest?.document_id?.title}"</strong>
                    </p>
                    
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                            Administrator Remarks
                        </label>
                        <textarea
                            value={remarks}
                            onChange={e => setRemarks(e.target.value)}
                            placeholder="Add explanation/notes for verification audit trail…"
                            className="w-full p-3 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                            rows={3}
                        />
                    </div>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button
                        onClick={handleConfirmAction}
                        disabled={processing}
                        className={`btn text-white text-sm shadow-md flex items-center gap-1.5 ${
                            modalAction === 'approve' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'
                        }`}
                    >
                        {processing && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                        {modalAction === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
                    </button>
                </div>
            </ModalBasic>
        </div>
    );
}

export default ApprovalsInbox;
