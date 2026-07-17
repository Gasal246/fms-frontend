import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
    Calendar, FileText, CheckCircle2, ArrowLeft, Loader2, RefreshCw
} from 'lucide-react';
import ModalBasic from '../../../components/ModalBasic';
import SingleDatePicker from '../../../components/SingleDatePicker';
import { extendContract, getContractById } from '../../../features/contracts/contractThunk';
import { uploadContractDocumentApi } from '../../../features/contracts/contractAPI';

function ContractExtensionWizard({
    isOpen,
    onClose,
    contract,
    onSuccess,
    toast
}) {
    const dispatch = useDispatch();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Form states
    const [newEndDate, setNewEndDate] = useState('');
    const [reason, setReason] = useState('');
    
    // File upload states
    const [selectedFile, setSelectedFile] = useState(null);
    const [docTitle, setDocTitle] = useState('Signed Extension Addendum');
    const [docNo, setDocNo] = useState('');
    const [docReminder, setDocReminder] = useState(30);

    // Reset to step 1 whenever the wizard opens
    useEffect(() => {
        if (isOpen) {
            setStep(1);
            setSelectedFile(null);
            setReason('');
        }
    }, [isOpen]);

    // Preload defaults from contract data
    useEffect(() => {
        if (contract) {
            const currentEnd = new Date(contract.endDate || contract.end_date);
            const defaultNewEnd = new Date(currentEnd);
            defaultNewEnd.setMonth(defaultNewEnd.getMonth() + 6); // default 6 months extension
            
            setNewEndDate(defaultNewEnd.toISOString().split('T')[0]);
            setDocNo(`${contract.contractNumber || contract.contract_number}-EXT`);
        }
    }, [contract]);

    const handleNext = () => {
        if (step === 1) {
            if (!newEndDate) {
                toast.error("New end date is required");
                return;
            }
            const currentEnd = new Date(contract.endDate || contract.end_date);
            if (new Date(newEndDate) <= currentEnd) {
                toast.error("New end date must be strictly after the current expiry date");
                return;
            }
        }
        setStep(step + 1);
    };

    const handleBack = () => {
        setStep(step - 1);
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            let documentId = null;

            // 1. Upload file first if selected, to obtain document_id
            if (selectedFile) {
                const fd = new FormData();
                fd.append('file', selectedFile);
                fd.append('title', docTitle);
                fd.append('document_number', docNo);
                fd.append('document_scope', 'company_contract');
                fd.append('document_type', 'CONTRACT_PDF');
                fd.append('start_date', contract.startDate || contract.start_date);
                fd.append('end_date', newEndDate);
                fd.append('renewal_reminder_days', docReminder);
                fd.append('remarks', 'Uploaded during contract extension wizard');
                fd.append('owner_type', 'contract');
                fd.append('owner_id', contract.id || contract._id);

                const uploadedDoc = await uploadContractDocumentApi(fd);
                documentId = uploadedDoc.id || uploadedDoc._id;
            }

            // 2. Fire extend contract dispatch
            const resultAction = await dispatch(extendContract({
                id: contract.id || contract._id,
                data: {
                    new_end_date: newEndDate,
                    extension_reason: reason,
                    document_id: documentId,
                }
            }));

            if (extendContract.fulfilled.match(resultAction)) {
                toast.success("Contract validity extended successfully!");
                onSuccess();
                dispatch(getContractById(contract.id || contract._id));
                onClose();
            } else {
                toast.error(resultAction.payload || "Failed to extend contract");
            }
        } catch (err) {
            toast.error(err.message || "Failed to extend contract");
        } finally {
            setLoading(false);
        }
    };

    const renderStepIndicator = () => {
        const steps = ['Validity Extension', 'Upload Addendum', 'Confirmation'];
        return (
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/10">
                <div className="flex justify-between items-center max-w-sm mx-auto">
                    {steps.map((s, idx) => {
                        const sIdx = idx + 1;
                        const isCompleted = step > sIdx;
                        const isActive = step === sIdx;
                        return (
                            <div key={s} className="flex items-center gap-1.5">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                    isCompleted ? 'bg-emerald-500 text-white' :
                                    isActive ? 'bg-violet-500 text-white shadow-md shadow-violet-500/20' :
                                    'bg-gray-100 dark:bg-gray-700 text-gray-400'
                                }`}>
                                    {isCompleted ? '✓' : sIdx}
                                </div>
                                <span className={`text-[10px] font-bold uppercase tracking-wider hidden sm:inline ${
                                    isActive ? 'text-violet-600 dark:text-violet-400' : 'text-gray-400'
                                }`}>
                                    {s}
                                </span>
                                {idx < steps.length - 1 && (
                                    <div className="w-6 h-0.5 bg-gray-200 dark:bg-gray-700 hidden sm:block" />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    // Safety: do not render until contract data is available
    if (!contract) return null;

    return (
        <ModalBasic
            id="contract-extension-wizard"
            modalOpen={isOpen}
            setModalOpen={onClose}
            title="Extend Contract Expiry"
            maxWidth="max-w-xl"
        >
            {renderStepIndicator()}            <div className="px-6 py-5 space-y-4">
                {step === 1 && (
                    <div className="space-y-4">
                        <div className="border border-gray-100 dark:border-gray-700/60 rounded-xl p-4 bg-gray-50/30 dark:bg-gray-900/10 space-y-3">
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Original Contract Specs</h4>
                            <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                                <div>
                                    <p className="text-gray-400 text-[10px] uppercase font-bold">Contract No</p>
                                    <p className="text-gray-800 dark:text-gray-200 font-mono mt-0.5">{contract.contractNumber || contract.contract_number}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-[10px] uppercase font-bold">Expiry Date</p>
                                    <p className="text-gray-800 dark:text-gray-200 mt-0.5">
                                        {new Date(contract.endDate || contract.end_date).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                                New Contract End Date <span className="text-rose-500">*</span>
                            </label>
                            <SingleDatePicker
                                date={newEndDate}
                                setDate={(val) => setNewEndDate(val)}
                                placeholder="Select extension end date"
                                minDate={contract ? new Date(contract.endDate || contract.end_date).toISOString().split('T')[0] : undefined}
                                side="top"
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Extension Reason / Remarks</label>
                            <textarea
                                value={reason}
                                onChange={e => setReason(e.target.value)}
                                rows={3}
                                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                placeholder="State reason for extension (e.g. project delay, client request)..."
                            />
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-4">
                        <p className="text-xs text-gray-500">
                            Upload a signed addendum or approval letter to link directly to this contract's documents list.
                        </p>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Document Title</label>
                                <input
                                    type="text"
                                    value={docTitle}
                                    onChange={e => setDocTitle(e.target.value)}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Document number</label>
                                <input
                                    type="text"
                                    value={docNo}
                                    onChange={e => setDocNo(e.target.value)}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Renewal Reminder Days</label>
                            <input
                                type="number"
                                value={docReminder}
                                onChange={e => setDocReminder(parseInt(e.target.value) || 0)}
                                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                            />
                        </div>

                        <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-6 text-center cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-800/10 transition-colors relative">
                            <input
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                                onChange={e => setSelectedFile(e.target.files[0])}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                            />
                            <div className="space-y-2">
                                <div className="text-gray-400 flex justify-center">
                                    <FileText size={32} />
                                </div>
                                <p className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                                    {selectedFile ? `Selected: ${selectedFile.name}` : 'Drag & drop or click to upload signed addendum'}
                                </p>
                                <p className="text-[10px] text-gray-400">PDF, Word, or Image copies up to 10MB</p>
                            </div>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
                            <CheckCircle2 size={20} className="shrink-0" />
                            <span>Extension details verified. Review the summary below to execute.</span>
                        </div>

                        <div className="border border-gray-100 dark:border-gray-700/60 rounded-xl p-4 bg-gray-50/20 dark:bg-gray-900/10 text-xs space-y-3 font-semibold">
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Extension Summary</h4>
                            <div className="grid grid-cols-2 gap-y-3 gap-x-6">
                                <div>
                                    <span className="text-gray-400 font-bold block">Current Expiry:</span>
                                    <span className="text-gray-800 dark:text-gray-200">
                                        {new Date(contract.endDate || contract.end_date).toLocaleDateString()}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-400 font-bold block">New Expiry Date:</span>
                                    <span className="text-violet-600 dark:text-violet-400 font-bold">
                                        {new Date(newEndDate).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="col-span-2">
                                    <span className="text-gray-400 font-bold block">Reason / Remarks:</span>
                                    <span className="text-gray-800 dark:text-gray-200 mt-0.5 leading-relaxed block">{reason || 'None provided'}</span>
                                </div>
                                <div>
                                    <span className="text-gray-400 font-bold block">Addendum File:</span>
                                    <span className="text-gray-800 dark:text-gray-200 mt-0.5">{selectedFile ? selectedFile.name : 'None'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/10 flex justify-between">
                {step > 1 ? (
                    <button
                        onClick={handleBack}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition-all"
                    >
                        <ArrowLeft size={14} /> Back
                    </button>
                ) : (
                    <div />
                )}

                <div className="flex gap-2">
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-250 transition-colors"
                    >
                        Cancel
                    </button>

                    {step < 3 ? (
                        <button
                            onClick={handleNext}
                            className="px-5 py-2 rounded-xl text-xs font-bold bg-violet-500 hover:bg-violet-600 text-white shadow-lg shadow-violet-500/10"
                        >
                            Next Step
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/15"
                        >
                            {loading ? (
                                <><Loader2 size={14} className="animate-spin" /> Submitting...</>
                            ) : (
                                <><RefreshCw size={14} /> Confirm Extension</>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </ModalBasic>
    );
}

export default ContractExtensionWizard;
