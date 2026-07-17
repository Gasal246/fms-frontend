import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchImportJobById, fetchImportJobStatus, fetchImportJobPreview, confirmImportJob, cancelImportJob, downloadImportErrorsUrl } from '../../features/tenantImport/tenantImportAPI';
import { SummaryStatCards, RowErrorRenderer, ImportStatusBadge } from '../../components/ImportComponents';
import ModalBasic from '../../components/ModalBasic';
import PaginationClassic from '../../components/PaginationClassic';
import { useToast } from '../../context/ToastContext';
import {
    ArrowLeft, Check, AlertOctagon, Download,
    Loader2, RefreshCw, X, Play, ShieldAlert, AlertCircle
} from 'lucide-react';

function TenantImportPreview() {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();

    // Job Metadata States
    const [job, setJob] = useState(null);
    const [jobLoading, setJobLoading] = useState(true);

    // Rows Preview States
    const [rows, setRows] = useState([]);
    const [rowsLoading, setRowsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState(''); // '', 'Valid', 'Warning', 'Error'
    const [totalRowsFiltered, setTotalRowsFiltered] = useState(0);
    const limit = 10;

    // Action modals
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);
    const [cancelModalOpen, setCancelModalOpen] = useState(false);
    const [actionSubmitting, setActionSubmitting] = useState(false);

    const loadJobDetails = useCallback(async () => {
        setJobLoading(true);
        try {
            const data = await fetchImportJobById(id);
            setJob(data);
        } catch (e) {
            toast.error('Failed to load import job details');
            navigate('/client/tenants/import');
        } finally {
            setJobLoading(false);
        }
    }, [id, navigate, toast]);

    const loadPreviewRows = useCallback(async () => {
        setRowsLoading(true);
        try {
            const data = await fetchImportJobPreview(id, {
                page: currentPage,
                limit,
                ...(statusFilter && { status: statusFilter })
            });
            setRows(data?.rows || data?.items || []);
            setTotalRowsFiltered(data?.total || data?.count || 0);
        } catch (e) {
            console.error('Failed to load preview rows:', e);
        } finally {
            setRowsLoading(false);
        }
    }, [id, currentPage, statusFilter]);

    const loadJobStatus = useCallback(async () => {
        try {
            const data = await fetchImportJobStatus(id);
            setJob(prev => prev ? { ...prev, ...data } : data);
        } catch (e) {
            console.error('Failed to load import job status:', e);
        }
    }, [id]);

    useEffect(() => {
        loadJobDetails();
    }, [loadJobDetails]);

    useEffect(() => {
        loadPreviewRows();
    }, [loadPreviewRows]);

    // Poll lightweight status while job is in transient states
    useEffect(() => {
        let timer;
        const transientStates = ['Uploaded', 'Validating', 'Queued For Import', 'Importing'];
        const isTransient = transientStates.includes(job?.status);

        if (isTransient) {
            timer = setInterval(() => {
                loadJobStatus();
            }, 3000);
        } else if (job?.status && !isTransient) {
            // Once it settles, fetch the final rows (if it just finished validation or import)
            loadPreviewRows();
        }
        return () => clearInterval(timer);
    }, [job?.status, loadJobStatus, loadPreviewRows]);

    const handleTabChange = (statusVal) => {
        setStatusFilter(statusVal);
        setCurrentPage(1);
    };

    const handleConfirmImport = async () => {
        setActionSubmitting(true);
        try {
            await confirmImportJob(id);
            toast.success('Tenant bulk import completed successfully!');
            setConfirmModalOpen(false);
            navigate('/client/tenants');
        } catch (e) {
            toast.error(e?.response?.data?.message || e || 'Failed to complete import');
        } finally {
            setActionSubmitting(false);
        }
    };

    const handleCancelImport = async () => {
        setActionSubmitting(true);
        try {
            await cancelImportJob(id);
            toast.success('Import job cancelled successfully');
            setCancelModalOpen(false);
            navigate('/client/tenants/import');
        } catch (e) {
            toast.error(e || 'Failed to cancel import');
        } finally {
            setActionSubmitting(false);
        }
    };

    if (jobLoading && !job) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
                <Loader2 size={32} className="animate-spin text-violet-500" />
            </div>
        );
    }

    const rowValue = (row, fieldName) => {
        // Safe check for raw or normalized values
        const raw = row.raw_data || {};
        const norm = row.normalized_data || {};
        return raw[fieldName] ?? norm[fieldName.toLowerCase().replace(' ', '_')] ?? '—';
    };

    const canConfirm = job?.status === 'Ready For Import' || job?.valid_rows > 0;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-black dark:text-white p-6 md:p-8">
            <div className="max-w-[1920px] mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700/60 text-gray-500 hover:text-violet-500"
                        >
                            <ArrowLeft size={16} />
                        </button>
                        <div>
                            <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                                Validation Preview
                                <ImportStatusBadge status={job?.status} />
                            </h1>
                            <p className="text-xs text-gray-500 mt-0.5 font-mono">{job?.file_name}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCancelModalOpen(true)}
                            className="px-4 py-2 border border-gray-200 dark:border-gray-700 text-gray-650 dark:text-gray-300 rounded-xl text-xs font-semibold hover:bg-gray-100 transition-all"
                        >
                            Cancel Job
                        </button>
                        {job?.invalid_rows > 0 && (
                            <a
                                href={downloadImportErrorsUrl(id)}
                                download
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400 border border-rose-200/20 rounded-xl text-xs font-semibold hover:bg-rose-100 transition-all"
                            >
                                <Download size={13} /> Download Errors
                            </a>
                        )}
                        <button
                            disabled={!canConfirm || job.status === 'Completed' || job.status === 'Cancelled'}
                            onClick={() => setConfirmModalOpen(true)}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-violet-500 hover:bg-violet-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-violet-500/25 disabled:opacity-50"
                        >
                            <Check size={14} /> Confirm Import
                        </button>
                    </div>
                </div>

                {/* Summary stat cards */}
                {job && <SummaryStatCards summary={job} />}

                {/* Progress Bar for Transient States */}
                {['Uploaded', 'Validating', 'Queued For Import', 'Importing'].includes(job?.status) && (
                    <div className="flex flex-col gap-3 p-5 bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 rounded-xl">
                        <div className="flex items-center gap-3 text-violet-700 dark:text-violet-400">
                            <RefreshCw size={18} className="animate-spin shrink-0" />
                            <div>
                                <p className="font-semibold text-sm">
                                    {['Uploaded', 'Validating'].includes(job.status) ? 'Backend validation is processing…' : 'Registration is processing…'}
                                </p>
                                <p className="text-xs mt-0.5">Please wait, this might take a few moments for large files.</p>
                            </div>
                        </div>
                        <div className="w-full bg-violet-200 dark:bg-violet-900/50 rounded-full h-2.5 mt-2 overflow-hidden">
                            <div className="bg-violet-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${job.progress_percent || 0}%` }}></div>
                        </div>
                        <div className="flex justify-between text-[10px] text-violet-600/80 dark:text-violet-400/80 font-bold uppercase tracking-wider">
                            <span>{job.progress_percent || 0}% Complete</span>
                            {job.current_batch > 0 && job.total_batches > 0 && (
                                <span>Batch {job.current_batch} of {job.total_batches}</span>
                            )}
                        </div>
                    </div>
                )}

                {/* Main preview table panel */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm overflow-hidden mt-6">
                    {/* Tabs */}
                    <div className="border-b border-gray-100 dark:border-gray-700/60 px-5 flex gap-4">
                        {[
                            { value: '', label: 'All Rows' },
                            { value: 'Valid', label: 'Valid Only' },
                            { value: 'Warning', label: 'Warnings' },
                            { value: 'Error', label: 'Errors' }
                        ].map(tab => (
                            <button
                                key={tab.value}
                                onClick={() => handleTabChange(tab.value)}
                                className={`py-3.5 text-xs font-bold border-b-2 transition-all ${statusFilter === tab.value
                                    ? 'border-violet-500 text-violet-500'
                                    : 'border-transparent text-gray-400 hover:text-gray-600'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Preview Table */}
                    {rowsLoading && rows.length === 0 ? (
                        <div className="flex items-center justify-center py-24">
                            <Loader2 size={24} className="animate-spin text-violet-500" />
                        </div>
                    ) : rows.length === 0 ? (
                        <div className="p-16 text-center text-gray-400 dark:text-gray-500">
                            <AlertCircle size={32} className="mx-auto mb-2 opacity-35" />
                            <p className="text-sm font-semibold">No preview rows match the filters</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-700/40">
                                    <tr>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Row</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Employee ID</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Name</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Company</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Contract</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Room/Bed</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Validation</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Issues</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map(r => (
                                        <tr key={r._id || r.id} className="border-b border-gray-50 dark:border-gray-700/20">
                                            <td className="px-5 py-3 text-gray-400 font-semibold">{r.row_number}</td>
                                            <td className="px-5 py-3 font-mono font-medium text-gray-800 dark:text-gray-200">
                                                {rowValue(r, 'Employee ID') || rowValue(r, 'EmployeeID') || '—'}
                                            </td>
                                            <td className="px-5 py-3 font-semibold text-gray-800 dark:text-gray-100">
                                                {r.normalized_data?.full_name || [r.normalized_data?.first_name, r.normalized_data?.last_name].filter(Boolean).join(' ') || rowValue(r, 'Name') || rowValue(r, 'Full Name') || '—'}
                                            </td>
                                            <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{r.normalized_data?.company_code || rowValue(r, 'Company') || '—'}</td>
                                            <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{r.normalized_data?.contract_number || rowValue(r, 'Contract') || '—'}</td>
                                            <td className="px-5 py-3 text-gray-600 dark:text-gray-400 font-mono text-[10px]">
                                                {r.raw_data?.room || r.raw_data?.Room || r.raw_data?.room_number || '-'}/{r.raw_data?.bed || r.raw_data?.Bed || r.raw_data?.bed_number || '-'}
                                            </td>
                                            <td className="px-5 py-3">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${r.validation_status === 'Valid'
                                                    ? 'bg-emerald-50 text-emerald-600'
                                                    : r.validation_status === 'Warning'
                                                        ? 'bg-amber-50 text-amber-600'
                                                        : 'bg-rose-50 text-rose-500'
                                                }`}>
                                                    {r.validation_status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3">
                                                <RowErrorRenderer errors={r.errors} warnings={r.warnings} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {totalRowsFiltered > limit && (
                        <div className="p-4 border-t border-gray-100 dark:border-gray-700/60">
                            <PaginationClassic
                                totalItems={totalRowsFiltered}
                                itemsPerPage={limit}
                                currentPage={currentPage}
                                onPageChange={setCurrentPage}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Confirm Finalize Modal */}
            <ModalBasic id="confirm-import-modal" modalOpen={confirmModalOpen} setModalOpen={setConfirmModalOpen} title="Confirm Bulk Import">
                <div className="px-5 py-5 space-y-3">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Are you ready to finalize this import? Only rows with <span className="font-semibold text-emerald-600">Valid</span> status will be imported.
                    </p>
                    {job?.invalid_rows > 0 && (
                        <div className="p-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 rounded-xl text-xs flex gap-2">
                            <ShieldAlert size={14} className="shrink-0" />
                            <span>Warning: {job.invalid_rows} rows contain validation errors and will be ignored during this process.</span>
                        </div>
                    )}
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setConfirmModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Go Back
                    </button>
                    <button
                        onClick={handleConfirmImport}
                        disabled={actionSubmitting}
                        className="btn bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold flex items-center gap-1.5 shadow-lg shadow-violet-500/25"
                    >
                        {actionSubmitting ? <Loader2 size={13} className="animate-spin" /> : null}
                        Start Import Execution
                    </button>
                </div>
            </ModalBasic>

            {/* Cancel Modal */}
            <ModalBasic id="cancel-import-modal" modalOpen={cancelModalOpen} setModalOpen={setCancelModalOpen} title="Cancel Import Run">
                <div className="px-5 py-5">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Are you sure you want to cancel this bulk import job? This validation cache will be deleted.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setCancelModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        No, Stay
                    </button>
                    <button
                        onClick={handleCancelImport}
                        disabled={actionSubmitting}
                        className="btn bg-red-500 hover:bg-red-650 text-white text-sm font-semibold flex items-center gap-1.5 shadow-lg shadow-red-500/25"
                    >
                        {actionSubmitting ? <Loader2 size={13} className="animate-spin" /> : null}
                        Cancel Job
                    </button>
                </div>
            </ModalBasic>
        </div>
    );
}

export default TenantImportPreview;
