import React, { useEffect, useState } from 'react';
import { X, Calendar, User, FileText, Loader2, AlertTriangle } from 'lucide-react';
import ModalBasic from '../../../components/ModalBasic';
import { fetchContractTerminationDetailsApi } from '../../../features/contracts/contractAPI';

const ContractTerminationModal = ({ isOpen, setIsOpen, contract }) => {
    const [loading, setLoading] = useState(false);
    const [details, setDetails] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true;
        if (isOpen && contract?.id) {
            setLoading(true);
            setError(null);
            fetchContractTerminationDetailsApi(contract.id)
                .then(data => {
                    if (isMounted) {
                        setDetails(data);
                        setLoading(false);
                    }
                })
                .catch(err => {
                    if (isMounted) {
                        console.error('Failed to fetch termination details:', err);
                        setError(err?.response?.data?.message || err?.message || 'Failed to load details');
                        setLoading(false);
                    }
                });
        }
        return () => {
            isMounted = false;
        };
    }, [isOpen, contract?.id]);

    const handleClose = () => {
        setIsOpen(false);
        setTimeout(() => {
            setDetails(null);
            setError(null);
        }, 300); // clear after transition
    };

    return (
        <ModalBasic
            id="contract-termination-modal"
            modalOpen={isOpen}
            setModalOpen={handleClose}
            title="Termination Details"
        >
            <div className="p-5 md:p-6 min-h-[200px] flex flex-col justify-center">
                {loading ? (
                    <div className="flex flex-col items-center justify-center text-gray-500 py-8">
                        <Loader2 size={32} className="animate-spin text-rose-500 mb-3" />
                        <p className="text-sm font-medium">Fetching termination details...</p>
                    </div>
                ) : error ? (
                    <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 p-4 rounded-xl flex items-start gap-3">
                        <AlertTriangle className="text-rose-500 shrink-0 mt-0.5" size={18} />
                        <div>
                            <h4 className="text-sm font-semibold text-rose-700 dark:text-rose-400">Error</h4>
                            <p className="text-sm text-rose-600 dark:text-rose-300 mt-1">{error}</p>
                        </div>
                    </div>
                ) : details ? (
                    <div className="space-y-6">
                        {/* Summary Header */}
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col gap-1">
                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Contract</span>
                            <strong className="text-gray-800 dark:text-gray-100">{contract?.contractName || contract?.contract_name}</strong>
                            <span className="text-sm text-gray-500 dark:text-gray-400 font-mono">{contract?.contractNumber || contract?.contract_number}</span>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Date */}
                            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm">
                                <div className="flex items-center gap-2 mb-2 text-rose-500">
                                    <Calendar size={16} />
                                    <h4 className="text-xs font-bold uppercase tracking-wide">Termination Date</h4>
                                </div>
                                <p className="text-gray-800 dark:text-gray-200 font-medium text-sm">
                                    {details.termination_date ? new Date(details.termination_date).toLocaleString() : 'N/A'}
                                </p>
                            </div>

                            {/* Terminated By */}
                            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm">
                                <div className="flex items-center gap-2 mb-2 text-rose-500">
                                    <User size={16} />
                                    <h4 className="text-xs font-bold uppercase tracking-wide">Terminated By</h4>
                                </div>
                                <p className="text-gray-800 dark:text-gray-200 font-medium text-sm">
                                    {details.terminated_by?.full_name || details.terminated_by?.name || 'System / Unknown'}
                                    {details.terminated_by?.email && (
                                        <span className="block text-xs text-gray-500 mt-0.5">{details.terminated_by.email}</span>
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* Reason */}
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm">
                            <div className="flex items-center gap-2 mb-3 text-rose-500">
                                <FileText size={16} />
                                <h4 className="text-xs font-bold uppercase tracking-wide">Reason for Termination</h4>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-800/80 p-3 rounded-lg text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed border border-gray-100 dark:border-gray-700">
                                {details.termination_reason || <span className="italic text-gray-400">No reason provided.</span>}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-gray-500 py-4">No details found.</div>
                )}
            </div>
            {/* Modal Footer */}
            <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-700/50 flex justify-end">
                <button
                    onClick={handleClose}
                    className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 font-medium text-sm transition-colors"
                >
                    Close
                </button>
            </div>
        </ModalBasic>
    );
};

export default ContractTerminationModal;
