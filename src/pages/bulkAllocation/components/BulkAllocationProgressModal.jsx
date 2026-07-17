import React, { useMemo } from 'react';
import { Loader2, CheckCircle2, AlertCircle, PlayCircle, Users } from 'lucide-react';
import ModalBasic from '../../../components/ModalBasic';

function BulkAllocationProgressModal({ isOpen, onClose, activeJob, setActiveJob }) {
    const percentage = useMemo(() => {
        if (!activeJob || activeJob.total === 0) return 0;
        return Math.min(Math.round((activeJob.processed / activeJob.total) * 100), 100);
    }, [activeJob]);

    const handleClose = () => {
        onClose();
        if (activeJob?.status === 'Completed' || activeJob?.status === 'Failed') {
            setActiveJob(null);
            localStorage.removeItem('active_allocation_job');
            window.dispatchEvent(new Event('active_allocation_job_changed'));
        }
    };

    if (!activeJob) return null;

    return (
        <ModalBasic
            id="bulk-allocation-progress-modal"
            modalOpen={isOpen}
            setModalOpen={handleClose}
            title="Bulk Tenant Room Allocation"
        >
            <div className="p-6 flex flex-col justify-center min-h-[300px]">
                <div className="space-y-6">
                    {/* Summary Header */}
                    <div className="bg-gray-50/50 dark:bg-gray-900/40 p-4 rounded-xl border border-gray-100 dark:border-gray-800/80 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-violet-100 dark:bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                            <Users size={18} />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Target Entity</span>
                            <strong className="text-sm text-gray-800 dark:text-white truncate mt-0.5 font-bold">
                                {activeJob.selectedCompany?.company_name || activeJob.selectedCompany?.name || 'Owner (Non-Company) Tenants'}
                            </strong>
                            <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                Total Allocations Scheduled: <span className="font-bold text-gray-700 dark:text-gray-200">{activeJob.total}</span>
                            </span>
                        </div>
                    </div>

                    {/* Progress Bar Container */}
                    <div className="bg-gray-50/30 dark:bg-gray-900/20 p-4 rounded-xl border border-gray-150/50 dark:border-gray-800/50 space-y-3">
                        <div className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-gray-700 dark:text-gray-300">
                                {activeJob.status === 'Processing' && (
                                    <span className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400 font-bold">
                                        <Loader2 size={14} className="animate-spin" />
                                        Allocating tenants to rooms...
                                    </span>
                                )}
                                {activeJob.status === 'Completed' && (
                                    <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                                        <CheckCircle2 size={14} />
                                        Allocation Completed!
                                    </span>
                                )}
                                {activeJob.status === 'Failed' && (
                                    <span className="flex items-center gap-1.5 text-rose-605 dark:text-rose-450 font-bold">
                                        <AlertCircle size={14} />
                                        Allocation Failed
                                    </span>
                                )}
                                {activeJob.status === 'Pending' && (
                                    <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                        <PlayCircle size={14} />
                                        Initializing task queue...
                                    </span>
                                )}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-violet-50 dark:bg-violet-500/10 font-bold text-violet-600 dark:text-violet-400">
                                {percentage}% ({activeJob.processed}/{activeJob.total})
                            </span>
                        </div>

                        {/* Outer Bar */}
                        <div className="w-full h-3 bg-gray-100 dark:bg-gray-850 rounded-full overflow-hidden relative">
                            <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                    activeJob.status === 'Failed'
                                        ? 'bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]'
                                        : activeJob.status === 'Completed'
                                        ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                                        : 'bg-gradient-to-r from-violet-500 to-indigo-500 shadow-[0_0_8px_rgba(139,92,246,0.4)] animate-pulse'
                                }`}
                                style={{ width: `${percentage}%` }}
                            />
                        </div>
                    </div>

                    {/* Error Handling */}
                    {activeJob.status === 'Failed' && activeJob.errorMessage && (
                        <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 p-4 rounded-xl flex items-start gap-3">
                            <AlertCircle className="text-rose-500 shrink-0 mt-0.5" size={18} />
                            <div>
                                <h4 className="text-sm font-semibold text-rose-700 dark:text-rose-450">Allocation Process Stopped</h4>
                                <p className="text-xs text-rose-600 dark:text-rose-300 mt-1">{activeJob.errorMessage}</p>
                            </div>
                        </div>
                    )}

                    {/* Status Message Info */}
                    {activeJob.status === 'Completed' && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 text-center animate-fade-in font-medium">
                            All tenants have been successfully allocated and checked into their beds.
                        </p>
                    )}

                    {/* Footer Action Buttons */}
                    <div className="flex justify-end pt-4 border-t border-gray-150 dark:border-gray-700/60">
                        {(activeJob.status === 'Pending' || activeJob.status === 'Processing') && (
                            <button
                                onClick={onClose}
                                className="px-4 py-2 bg-violet-600 hover:bg-violet-750 text-white text-xs font-bold rounded-lg transition-all shadow-sm active:scale-95 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                            >
                                Run in Background
                            </button>
                        )}
                        {(activeJob.status === 'Completed' || activeJob.status === 'Failed') && (
                            <button
                                onClick={handleClose}
                                className="px-4 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-lg transition-all border border-gray-200 dark:border-gray-700 shadow-xs hover:border-gray-300 dark:hover:border-gray-650 cursor-pointer"
                            >
                                Close
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </ModalBasic>
    );
}

export default BulkAllocationProgressModal;
