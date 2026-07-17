import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
    Building2, Calendar, FileText, CreditCard, Shield, Users,
    CheckCircle2, AlertTriangle, Plus, Lock, Info, Loader2, ArrowLeft, RefreshCw
} from 'lucide-react';
import ModalBasic from '../../../components/ModalBasic';
import { renewContract, getContractById, getContractAllocations, getContractOccupancy } from '../../../features/contracts/contractThunk';
import { uploadContractDocumentApi } from '../../../features/contracts/contractAPI';

function ContractRenewalWizard({
    isOpen,
    onClose,
    contract,
    allocations,
    tenants,
    onSuccess,
    toast
}) {
    const dispatch = useDispatch();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Form states
    const [formData, setFormData] = useState({
        contract_number: '',
        contract_name: '',
        billing_model: 'Flat Fee',
        currency: 'SAR',
        start_date: '',
        end_date: '',
        agreed_rate: '',
        max_head_count: '',
        notes: '',
        copy_allocations: true,
        expire_alert_days: 30,
    });

    // Selected allocations state (starts with all active allocations checked)
    const [selectedAllocations, setSelectedAllocations] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);

    // Document metadata states
    const [docTitle, setDocTitle] = useState('Signed Renewal Contract Copy');
    const [docNo, setDocNo] = useState('');
    const [docReminder, setDocReminder] = useState(30);

    // Reset to step 1 whenever the wizard opens
    useEffect(() => {
        if (isOpen) {
            setStep(1);
            setSelectedFile(null);
        }
    }, [isOpen]);

    // Preload original values
    useEffect(() => {
        if (contract) {
            const nextYearStart = new Date(contract.endDate || contract.end_date);
            nextYearStart.setDate(nextYearStart.getDate() + 1);
            const nextYearEnd = new Date(nextYearStart);
            nextYearEnd.setFullYear(nextYearEnd.getFullYear() + 1);
            nextYearEnd.setDate(nextYearEnd.getDate() - 1);

            setFormData({
                contract_number: `${contract.contractNumber || contract.contract_number}-R`,
                contract_name: `${contract.contractName || contract.contract_name} - Renewal`,
                billing_model: contract.billingModel || contract.billing_model || 'Flat Fee',
                currency: contract.currency || 'SAR',
                start_date: nextYearStart.toISOString().split('T')[0],
                end_date: nextYearEnd.toISOString().split('T')[0],
                agreed_rate: contract.agreedRate || contract.agreed_rate || '',
                max_head_count: contract.maxHeadCount || contract.max_head_count || '',
                notes: '',
                copy_allocations: true,
                expire_alert_days: contract.expireAlertDays || contract.expire_alert_days || 30,
            });

            setDocNo(`${contract.contractNumber || contract.contract_number}-RD`);
        }
    }, [contract]);

    // Track active allocations in step 3
    useEffect(() => {
        if (allocations) {
            const activeAllocs = allocations.filter(a => a.status === 'Active');
            setSelectedAllocations(activeAllocs.map(a => a.id || a._id));
        }
    }, [allocations]);

    // Check if room has active occupants based on the tenants prop
    const isRoomOccupied = (roomId) => {
        if (!roomId || !tenants) return false;
        const normalizedRoomId = roomId._id || roomId.id || roomId;
        return tenants.some(t => {
            if (!t.allocation_status) return false;
            const tenantRoomId = t.room_id?._id || t.room_id?.id || t.room_id;
            return tenantRoomId && tenantRoomId.toString() === normalizedRoomId.toString();
        });
    };

    const handleSelectAllocation = (id, roomId) => {
        // If room is occupied, we cannot deselect it
        if (isRoomOccupied(roomId) && selectedAllocations.includes(id)) {
            toast.error("Occupied rooms cannot be excluded from renewal.");
            return;
        }

        if (selectedAllocations.includes(id)) {
            setSelectedAllocations(selectedAllocations.filter(x => x !== id));
        } else {
            setSelectedAllocations([...selectedAllocations, id]);
        }
    };

    const handleNext = () => {
        if (step === 2) {
            // Validation step 2
            if (!formData.contract_number.trim()) {
                toast.error("Contract number is required");
                return;
            }
            if (!formData.contract_name.trim()) {
                toast.error("Contract name is required");
                return;
            }
            if (!formData.start_date || !formData.end_date) {
                toast.error("Start and end dates are required");
                return;
            }
            if (new Date(formData.start_date) >= new Date(formData.end_date)) {
                toast.error("End date must be after start date");
                return;
            }
            // Enforce max head count cap cannot increase
            if (contract.maxHeadCount && formData.max_head_count && Number(formData.max_head_count) > Number(contract.maxHeadCount)) {
                toast.error(`Headcount cap cannot exceed original contract cap of ${contract.maxHeadCount}`);
                return;
            }
        }
        if (step === 3) {
            if (formData.copy_allocations && selectedAllocations.length === 0) {
                toast.error("At least one allocation must be selected, or disable copying allocations.");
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
            const renewalPayload = {
                contract_number: formData.contract_number,
                contract_name: formData.contract_name,
                billing_model: formData.billing_model,
                currency: formData.currency,
                start_date: formData.start_date,
                end_date: formData.end_date,
                agreed_rate: formData.agreed_rate ? Number(formData.agreed_rate) : undefined,
                max_head_count: formData.max_head_count ? Number(formData.max_head_count) : undefined,
                notes: formData.notes,
                copy_allocations: formData.copy_allocations,
                selected_allocation_ids: formData.copy_allocations ? selectedAllocations : [],
                room_count: formData.copy_allocations ? selectedAllocations.length : 0,
                expire_alert_days: formData.expire_alert_days ? Number(formData.expire_alert_days) : 30,
            };

            const resultAction = await dispatch(renewContract({ id: contract.id || contract._id, data: renewalPayload }));
            if (renewContract.fulfilled.match(resultAction)) {
                const newContract = resultAction.payload?.data || resultAction.payload;
                const newContractId = newContract?.id || newContract?._id;

                // Handle file upload if any
                if (selectedFile && newContractId) {
                    const fd = new FormData();
                    fd.append('file', selectedFile);
                    fd.append('title', docTitle);
                    fd.append('document_number', docNo);
                    fd.append('document_scope', 'company_contract');
                    fd.append('document_type', 'CONTRACT_PDF');
                    fd.append('start_date', formData.start_date);
                    fd.append('end_date', formData.end_date);
                    fd.append('renewal_reminder_days', docReminder);
                    fd.append('remarks', 'Uploaded during contract renewal wizard');
                    fd.append('owner_type', 'contract');
                    fd.append('owner_id', newContractId);

                    await uploadContractDocumentApi(fd);
                }

                toast.success("Contract renewed successfully!");
                onSuccess();
                // Refresh data
                dispatch(getContractById(contract.id || contract._id));
                dispatch(getContractAllocations(contract.id || contract._id));
                dispatch(getContractOccupancy(contract.id || contract._id));
                onClose();
            } else {
                toast.error(resultAction.payload || "Failed to renew contract");
            }
        } catch (err) {
            toast.error(err.message || "Failed to renew contract");
        } finally {
            setLoading(false);
        }
    };

    const renderStepIndicator = () => {
        const steps = ['Review', 'Commercials', 'Allocations', 'Document', 'Confirm'];
        return (
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/10">
                <div className="flex justify-between items-center max-w-md mx-auto">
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
                                    <div className="w-4 h-0.5 bg-gray-200 dark:bg-gray-700 hidden sm:block" />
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
            id="contract-renewal-wizard"
            modalOpen={isOpen}
            setModalOpen={onClose}
            title="Renew Commercial Contract"
            maxWidth="max-w-2xl"
        >
            {renderStepIndicator()}

            <div className="px-6 py-5 max-h-[60vh] overflow-y-auto space-y-4">
                {step === 1 && (
                    <div className="space-y-4">
                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-violet-50 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-500/20">
                            <Info size={16} className="text-violet-500 shrink-0 mt-0.5" />
                            <p className="text-xs text-violet-700 dark:text-violet-300 leading-relaxed font-medium">
                                A <strong>new contract</strong> document will be created to represent this commercial period. The predecessor contract's historical logs, signatures, and occupancy links will remain completely intact for historical audits.
                            </p>
                        </div>

                        <div className="border border-gray-100 dark:border-gray-700/60 rounded-xl p-4 bg-gray-50/30 dark:bg-gray-900/10 space-y-3">
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Original Contract Specs</h4>
                            <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                                <div>
                                    <p className="text-gray-400 text-[10px] uppercase font-bold">Contract No</p>
                                    <p className="text-gray-800 dark:text-gray-200 font-mono mt-0.5">{contract.contractNumber || contract.contract_number}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-[10px] uppercase font-bold">Contract Name</p>
                                    <p className="text-gray-800 dark:text-gray-200 mt-0.5">{contract.contractName || contract.contract_name}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-[10px] uppercase font-bold">Billing Model</p>
                                    <p className="text-gray-800 dark:text-gray-200 mt-0.5">{contract.billingModel || contract.billing_model}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-[10px] uppercase font-bold">Expiry Date</p>
                                    <p className="text-gray-800 dark:text-gray-200 mt-0.5">
                                        {new Date(contract.endDate || contract.end_date).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                                    New Contract Number <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.contract_number}
                                    onChange={e => setFormData({ ...formData, contract_number: e.target.value.toUpperCase() })}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100 font-mono"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                                    Contract Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.contract_name}
                                    onChange={e => setFormData({ ...formData, contract_name: e.target.value })}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                                    Start Date <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={formData.start_date}
                                    onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                                    End Date <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={formData.end_date}
                                    onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Billing Model</label>
                                <select
                                    value={formData.billing_model}
                                    onChange={e => setFormData({ ...formData, billing_model: e.target.value })}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                >
                                    {['Per Room', 'Per Bed', 'Per Head', 'Flat Fee'].map(m => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Currency</label>
                                <select
                                    value={formData.currency}
                                    onChange={e => setFormData({ ...formData, currency: e.target.value })}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                >
                                    {['SAR', 'AED', 'USD', 'EUR', 'GBP'].map(c => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Agreed Rate</label>
                                <input
                                    type="number"
                                    value={formData.agreed_rate}
                                    onChange={e => setFormData({ ...formData, agreed_rate: e.target.value })}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                    placeholder="0"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Max Head Count Cap</label>
                                <input
                                    type="number"
                                    value={formData.max_head_count}
                                    onChange={e => setFormData({ ...formData, max_head_count: e.target.value })}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                    placeholder="e.g. 50"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Expire Alert Days</label>
                                <input
                                    type="number"
                                    value={formData.expire_alert_days}
                                    onChange={e => setFormData({ ...formData, expire_alert_days: e.target.value })}
                                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                    placeholder="30"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="flex items-center gap-2 cursor-pointer mt-2">
                                <input
                                    type="checkbox"
                                    checked={formData.copy_allocations}
                                    onChange={e => setFormData({ ...formData, copy_allocations: e.target.checked })}
                                    className="rounded text-violet-500"
                                />
                                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Copy commercial room allocations</span>
                            </label>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Renewal Terms Notes</label>
                            <textarea
                                value={formData.notes}
                                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                rows={2}
                                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100"
                                placeholder="State notes or specific agreement details..."
                            />
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-4">
                        {!formData.copy_allocations ? (
                            <p className="text-xs text-gray-400 text-center py-8">
                                Allocations copy is disabled. The contract will start with zero active room allocations.
                            </p>
                        ) : allocations.filter(a => a.status === 'Active').length === 0 ? (
                            <p className="text-xs text-gray-400 text-center py-8">
                                No active commercial room allocations found on original contract to duplicate.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 flex gap-2">
                                    <AlertTriangle size={15} className="shrink-0" />
                                    <span>
                                        Deselected vacant rooms will be omitted from the new contract. <strong>Occupied rooms cannot be deselected</strong> to protect tenant occupancy integrity.
                                    </span>
                                </div>

                                <div className="border border-gray-100 dark:border-gray-700/60 rounded-xl overflow-hidden text-xs">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-700/60">
                                            <tr>
                                                <th className="px-4 py-2.5 font-bold uppercase tracking-wider text-gray-400 text-[10px]">Select</th>
                                                <th className="px-4 py-2.5 font-bold uppercase tracking-wider text-gray-400 text-[10px]">Allocation Type</th>
                                                <th className="px-4 py-2.5 font-bold uppercase tracking-wider text-gray-400 text-[10px]">Location Info</th>
                                                <th className="px-4 py-2.5 font-bold uppercase tracking-wider text-gray-400 text-[10px]">Quantity</th>
                                                <th className="px-4 py-2.5 font-bold uppercase tracking-wider text-gray-400 text-[10px]">Rate</th>
                                                <th className="px-4 py-2.5 font-bold uppercase tracking-wider text-gray-400 text-[10px]">Occupancy Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {allocations.filter(a => a.status === 'Active').map(a => {
                                                const isChecked = selectedAllocations.includes(a.id || a._id);
                                                const hasOccupants = isRoomOccupied(a.room_id);
                                                return (
                                                    <tr key={a.id || a._id} className="border-b border-gray-50 dark:border-gray-700/20 hover:bg-gray-50/20 dark:hover:bg-gray-800/10">
                                                        <td className="px-4 py-3">
                                                            <input
                                                                type="checkbox"
                                                                checked={isChecked}
                                                                disabled={hasOccupants}
                                                                onChange={() => handleSelectAllocation(a.id || a._id, a.room_id)}
                                                                className="rounded text-violet-500 disabled:opacity-50"
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold text-gray-800 dark:text-gray-200">{a.allocation_type}</td>
                                                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                                                            {a.room_id?.room_number ? `Room ${a.room_id.room_number}` : a.building_id?.name || 'Global scope'}
                                                        </td>
                                                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{a.quantity ?? 1}</td>
                                                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{a.rate ? `${a.rate} ${formData.currency}` : '—'}</td>
                                                        <td className="px-4 py-3">
                                                            {hasOccupants ? (
                                                                <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10" title="This room is currently occupied by active tenants.">
                                                                    Occupied
                                                                </span>
                                                            ) : (
                                                                <span className="text-gray-400">Vacant</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-4">
                        <p className="text-xs text-gray-500">
                            Upload a signed PDF/scanned copy of the renewed agreement to link directly to this contract's official files list.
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
                                    {selectedFile ? `Selected: ${selectedFile.name}` : 'Drag & drop or click to upload signed contract'}
                                </p>
                                <p className="text-[10px] text-gray-400">PDF, Word, or Image copies up to 10MB</p>
                            </div>
                        </div>
                    </div>
                )}

                {step === 5 && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
                            <CheckCircle2 size={20} className="shrink-0" />
                            <span>Renewal specifications verified. Review the summary details below to finalize.</span>
                        </div>

                        <div className="border border-gray-100 dark:border-gray-700/60 rounded-xl p-4 bg-gray-50/20 dark:bg-gray-900/10 text-xs space-y-3 font-semibold">
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Renewal Specs Summary</h4>
                            <div className="grid grid-cols-2 gap-y-3 gap-x-6">
                                <div>
                                    <span className="text-gray-400 font-bold block">New Contract Number:</span>
                                    <span className="text-gray-800 dark:text-gray-200 font-mono mt-0.5">{formData.contract_number}</span>
                                </div>
                                <div>
                                    <span className="text-gray-400 font-bold block">New Contract Name:</span>
                                    <span className="text-gray-800 dark:text-gray-200 mt-0.5">{formData.contract_name}</span>
                                </div>
                                <div>
                                    <span className="text-gray-400 font-bold block">Validity Period:</span>
                                    <span className="text-gray-800 dark:text-gray-200 mt-0.5">
                                        {new Date(formData.start_date).toLocaleDateString()} to {new Date(formData.end_date).toLocaleDateString()}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-400 font-bold block">Billing Model:</span>
                                    <span className="text-gray-800 dark:text-gray-200 mt-0.5">{formData.billing_model} ({formData.agreed_rate} {formData.currency})</span>
                                </div>
                                <div>
                                    <span className="text-gray-400 font-bold block">Room Allocations Count:</span>
                                    <span className="text-violet-600 dark:text-violet-400 font-bold mt-0.5">
                                        {formData.copy_allocations ? `${selectedAllocations.length} Room(s)` : 'None (starts blank)'}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-400 font-bold block">Attached Document:</span>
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
                        className="px-4 py-2 border border-gray-100 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-500 hover:text-gray-700"
                    >
                        Cancel
                    </button>

                    {step < 5 ? (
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
                                <><Loader2 size={14} className="animate-spin" /> Renewing...</>
                            ) : (
                                <><RefreshCw size={14} /> Complete Renewal</>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </ModalBasic>
    );
}

export default ContractRenewalWizard;
