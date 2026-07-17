import React from 'react';
import { Loader2, CheckCircle2, AlertCircle, PlayCircle } from 'lucide-react';
import ModalBasic from '../../../components/ModalBasic';

const JobProgressModal = ({ isOpen, onClose, contract, status, processed, total, errorMessage, loading }) => {
    const percentage = total > 0 ? Math.min(Math.round((processed / total) * 100), 100) : 0;

    return (
        <ModalBasic
            id="job-progress-modal"
            modalOpen={isOpen}
            setModalOpen={onClose}
            title="Auto Bulk Terminating Contract"
        >
            <div className="p-6 flex flex-col justify-center min-h-[300px]">
                {loading ? (
                    <div className="flex flex-col items-center justify-center text-gray-500 py-8">
                        <Loader2 size={36} className="animate-spin text-violet-500 mb-3" />
                        <p className="text-sm font-semibold">Initializing bulk termination background job...</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Summary Header */}
                        <div className="bg-gray-50 dark:bg-gray-800/40 p-4 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col gap-1">
                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Target Contract</span>
                            <strong className="text-gray-800 dark:text-gray-100 text-base">{contract?.contractName || contract?.contract_name}</strong>
                            <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">{contract?.contractNumber || contract?.contract_number}</span>
                        </div>

                        {/* Progress Bar Container */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-semibold text-gray-700 dark:text-gray-300">
                                    {status === 'Processing' && (
                                        <span className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400">
                                            <Loader2 size={16} className="animate-spin" />
                                            Processing unallocation...
                                        </span>
                                    )}
                                    {status === 'Completed' && (
                                        <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                                            <CheckCircle2 size={16} />
                                            Termination Completed!
                                        </span>
                                    )}
                                    {status === 'Failed' && (
                                        <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold">
                                            <AlertCircle size={16} />
                                            Termination Failed
                                        </span>
                                    )}
                                    {status === 'Pending' && (
                                        <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                            <PlayCircle size={16} />
                                            Queueing task...
                                        </span>
                                    )}
                                </span>
                                <span className="font-mono font-bold text-gray-800 dark:text-gray-200">
                                    {percentage}% ({processed}/{total})
                                </span>
                            </div>

                            {/* Outer Bar */}
                            <div className="w-full h-3.5 bg-gray-100 dark:bg-gray-700/60 rounded-full overflow-hidden shadow-inner">
                                <div
                                    className={`h-full rounded-full transition-all duration-300 ${
                                        status === 'Failed'
                                            ? 'bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]'
                                            : status === 'Completed'
                                            ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                                            : 'bg-gradient-to-r from-violet-500 to-indigo-500 shadow-[0_0_8px_rgba(139,92,246,0.4)] animate-pulse'
                                    }`}
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                        </div>

                        {/* Error Handling */}
                        {status === 'Failed' && errorMessage && (
                            <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 p-4 rounded-xl flex items-start gap-3">
                                <AlertCircle className="text-rose-500 shrink-0 mt-0.5" size={18} />
                                <div>
                                    <h4 className="text-sm font-semibold text-rose-700 dark:text-rose-400">Execution Error</h4>
                                    <p className="text-sm text-rose-600 dark:text-rose-300 mt-1">{errorMessage}</p>
                                </div>
                            </div>
                        )}

                        {/* Status Message Info */}
                        {status === 'Completed' && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 text-center animate-fade-in font-medium">
                                All tenants have been successfully checked out, and allocations have been released.
                            </p>
                        )}

                        {/* Footer Action Buttons */}
                        <div className="flex justify-end pt-4 border-t border-gray-105 dark:border-gray-700/50">
                            {(status === 'Pending' || status === 'Processing') && (
                                <button
                                    onClick={onClose}
                                    className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm active:scale-95"
                                >
                                    Run in Background
                                </button>
                            )}
                            {(status === 'Completed' || status === 'Failed') && (
                                <button
                                    onClick={onClose}
                                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-lg transition-colors"
                                >
                                    Close
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </ModalBasic>
    );
};

export default JobProgressModal;
