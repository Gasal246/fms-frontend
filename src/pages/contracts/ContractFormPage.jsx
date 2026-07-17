import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, FieldArray, useFormikContext } from 'formik';
import * as Yup from 'yup';
import { getCompanies } from '../../features/companies/companyThunk';
import { fetchCamps } from '../../features/camps/campThunk';
import { fetchBuildingsList } from '../../features/buildings/buildingThunk';
import { fetchRooms } from '../../features/rooms/roomThunk';
import {
    createContract,
    editContract,
    getContractById,
    getContractOccupancy,
    getContractDocuments,
    uploadContractDocument,
    removeContractDocument,
    removeContract
} from '../../features/contracts/contractThunk';
import StatusBadgeDropdown from '../../components/StatusBadgeDropdown';
import ModalBasic from '../../components/ModalBasic';
import DropdownClassic from '../../components/DropdownClassic';
import SingleDatePicker from '../../components/SingleDatePicker';
import { useToast } from '../../context/ToastContext';
import {
    FileText, User, MapPin, CreditCard, Shield,
    ChevronDown, ChevronUp, Plus, X, Check,
    AlertCircle, ArrowLeft, Loader2, Calendar, Info,
    Building, Trash2, Download, UploadCloud
} from 'lucide-react';

const BILLING_MODELS = ['Per Room', 'Per Bed', 'Per Head', 'Flat Fee'];
const CURRENCIES = ['SAR', 'AED', 'USD', 'EUR', 'GBP', 'QAR'];
const DOCUMENT_TYPES = ['Contract Copy', 'Purchase Order', 'Insurance', 'Compliance Certificate', 'Worker List', 'Other'];
const CONTRACT_STATUSES = ['Approved', 'Expiring Soon', 'Expired', 'Suspended', 'Terminated'];

const contractValidationSchema = Yup.object().shape({
    company_id: Yup.string().required('Company is required'),
    contract_number: Yup.string()
        .required('Contract number is required')
        .matches(/^[A-Z0-9_-]+$/, 'Only uppercase alphanumeric, hyphens, and underscores allowed'),
    contract_name: Yup.string().required('Contract name is required'),
    billing_model: Yup.string().required('Billing model is required'),
    currency: Yup.string().required('Currency is required'),
    start_date: Yup.string().required('Start date is required'),
    end_date: Yup.string()
        .required('End date is required')
        .test('end-after-start', 'End date must be after start date', function (value) {
            const { start_date } = this.parent;
            if (!start_date || !value) return true;
            return new Date(value) > new Date(start_date);
        }),
    status: Yup.string()
        .oneOf(['Draft', 'Pending Approval', 'Active', 'Expiring Soon', 'Expired', 'Suspended', 'Terminated', 'Scheduled'])
        .required('Status is required'),
    max_head_count: Yup.number().nullable().min(0, 'Cannot be negative'),
    room_count: Yup.number().nullable().min(0, 'Cannot be negative'),
    agreed_rate: Yup.number().nullable().min(0, 'Cannot be negative'),
    expire_alert_days: Yup.number().nullable().min(0, 'Cannot be negative'),
    auto_renew: Yup.boolean().optional(),
    compliance_required: Yup.boolean().optional(),
    notes: Yup.string().optional()
});

const INITIAL_VALUES = {
    company_id: '',
    contract_number: '',
    contract_name: '',
    billing_model: 'Flat Fee',
    currency: 'SAR',
    start_date: '',
    end_date: '',
    status: 'Draft',
    max_head_count: '',
    room_count: '',
    agreed_rate: '',
    expire_alert_days: 30,
    auto_renew: false,
    compliance_required: false,
    notes: '',
};

function FieldWrapper({ label, required, error, touched, children, hint }) {
    const hasError = touched && error;
    return (
        <div className="flex flex-col gap-1.5 w-full">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                {label}
                {required && <span className="text-rose-500 text-sm leading-none">*</span>}
                {hint && (
                    <div className="relative group cursor-help flex items-center justify-center">
                        <Info size={12} className="text-gray-400 dark:text-gray-500 hover:text-violet-500 transition-colors" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs p-2 rounded-lg bg-gray-900 dark:bg-gray-700 text-white text-[10px] sm:text-xs leading-tight shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none text-center">
                            {hint}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-gray-900 dark:border-t-gray-700"></div>
                        </div>
                    </div>
                )}
            </label>
            {children}
            {hasError && (
                <p className="flex items-center gap-1 text-xs text-rose-500 font-medium animate-fade-in">
                    <AlertCircle size={11} className="shrink-0" /> {error}
                </p>
            )}
        </div>
    );
}

const inputClass = (hasError) =>
    `w-full px-3.5 py-2.5 rounded-xl text-sm border ${hasError
        ? 'border-rose-400 dark:border-rose-500/60 bg-rose-50/30 dark:bg-rose-500/5 focus:ring-rose-500/20 focus:border-rose-400'
        : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 focus:ring-violet-500/20 focus:border-violet-400'
    } text-gray-800 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-500 focus:outline-none focus:ring-2 transition-all duration-200`;

function TextInput({ name, placeholder, type = 'text', disabled, ...props }) {
    return (
        <Field name={name}>
            {({ field, meta }) => (
                <FieldWrapper label={props.label} required={props.required} error={meta.error} touched={meta.touched} hint={props.hint}>
                    <input
                        {...field}
                        id={`field-${name}`}
                        type={type}
                        placeholder={placeholder}
                        disabled={disabled}
                        className={`${inputClass(meta.touched && meta.error)} ${disabled ? 'opacity-60 cursor-not-allowed bg-gray-50 dark:bg-gray-800/40' : ''}`}
                    />
                </FieldWrapper>
            )}
        </Field>
    );
}

function SectionCard({ id, icon: Icon, title, subtitle, children, defaultOpen = true, accentColor = 'violet' }) {
    const [open, setOpen] = useState(defaultOpen);
    const accents = {
        violet: { bg: 'bg-violet-500/10', text: 'text-violet-500', border: 'border-violet-500/20' },
        blue: { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20' },
        emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20' },
        orange: { bg: 'bg-orange-500/10', text: 'text-orange-500', border: 'border-orange-500/20' }
    };
    const a = accents[accentColor] || accents.violet;

    return (
        <div id={id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm overflow-hidden">
            <button
                type="button"
                onClick={() => setOpen(v => !v)}
                className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 dark:hover:bg-gray-700/20 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl ${a.bg} flex items-center justify-center`}>
                        <Icon size={17} className={a.text} />
                    </div>
                    <div className="text-left">
                        <div className="text-sm font-bold text-gray-800 dark:text-gray-100">{title}</div>
                        {subtitle && <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{subtitle}</div>}
                    </div>
                </div>
                <div className={`w-7 h-7 rounded-lg ${a.bg} flex items-center justify-center`}>
                    {open ? <ChevronUp size={14} className={a.text} /> : <ChevronDown size={14} className={a.text} />}
                </div>
            </button>
            <div className={`transition-all duration-300 ${open ? 'block' : 'hidden'}`}>
                <div className={`px-6 pb-6 pt-4 border-t ${a.border} grid grid-cols-1 md:grid-cols-2 gap-5`}>
                    {children}
                </div>
            </div>
        </div>
    );
}

function ContractFormPage() {
    const { id } = useParams();
    const isEditMode = !!id;
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const dispatch = useDispatch();
    const toast = useToast();
    const location = useLocation();
    
    const { selectedRole } = useSelector((state) => state.auth);
    const isClientAdmin = selectedRole?.role_slug === 'ROLE_CLIENT_ADMIN';

    const { companies } = useSelector(s => s.companies);
    const camps = useSelector(s => s.camps?.camps || []);
    const buildings = useSelector(s => s.buildings?.buildings || []);
    const rooms = useSelector(s => s.rooms?.rooms || []);
    const { currentContract, documents: storeDocuments } = useSelector(s => s.contracts);

    const assignmentCompleted = location.state?.assignment_completed === true || searchParams.get('assignment_completed') === 'true';

    const [initialValues, setInitialValues] = useState(INITIAL_VALUES);
    const [isLoading, setIsLoading] = useState(isEditMode);
    // Track live status for the status bar (updated independently of formik)
    const [liveStatus, setLiveStatus] = useState(null);
    const [liveContractData, setLiveContractData] = useState(null);

    // ── Status-change modal states ────────────────────────────────────────────
    const [approveModalOpen, setApproveModalOpen] = useState(false);
    const [assignRoomsModalOpen, setAssignRoomsModalOpen] = useState(false);
    const [terminateModalOpen, setTerminateModalOpen] = useState(false);
    const [directTerminateModalOpen, setDirectTerminateModalOpen] = useState(false);
    const [terminationReason, setTerminationReason] = useState('');
    const [inactiveCompanyModalOpen, setInactiveCompanyModalOpen] = useState(false);
    const [inactiveCompanyId, setInactiveCompanyId] = useState(null);

    // Document upload state
    const [docFile, setDocFile] = useState(null);
    const [docName, setDocName] = useState('');
    const [docType, setDocType] = useState('Contract Copy');
    const [docExpiry, setDocExpiry] = useState('');
    const [docRemarks, setDocRemarks] = useState('');
    const [uploadingDoc, setUploadingDoc] = useState(false);

    useEffect(() => {
        dispatch(getCompanies({ limit: 100 }));
        dispatch(fetchCamps({ limit: 100 }));
        dispatch(fetchBuildingsList({ limit: 100 }));
        dispatch(fetchRooms({ limit: 200 }));
    }, [dispatch]);

    useEffect(() => {
        if (isEditMode) {
            setIsLoading(true);
            dispatch(getContractById(id))
                .unwrap()
                .then(data => {
                    const c = data?.data || data;
                    if (c) {
                        setInitialValues({
                            company_id: c.company_id?._id || c.company_id || '',
                            contract_number: c.contract_number || '',
                            contract_name: c.contract_name || '',
                            billing_model: c.billing_model || 'Flat Fee',
                            currency: c.currency || 'SAR',
                            start_date: c.start_date ? new Date(c.start_date).toISOString().split('T')[0] : '',
                            end_date: c.end_date ? new Date(c.end_date).toISOString().split('T')[0] : '',
                            status: c.status || 'Draft',
                            max_head_count: c.max_head_count || '',
                            room_count: c.room_count || '',
                            agreed_rate: c.agreed_rate || '',
                            expire_alert_days: c.expire_alert_days !== undefined ? c.expire_alert_days : 30,
                            auto_renew: !!c.auto_renew,
                            compliance_required: !!c.compliance_required,
                            notes: c.notes || '',
                        });
                        setLiveStatus(c.status || 'Draft');
                        setLiveContractData(c);
                        dispatch(getContractDocuments(id));
                    }
                })
                .catch(() => {
                    toast.error('Failed to load contract');
                    navigate('/client/contracts');
                })
                .finally(() => setIsLoading(false));
        }
    }, [isEditMode, id, dispatch, navigate, toast]);

    const handleSubmit = async (values, { setSubmitting }) => {
        const selectedCompany = companies.find(c => c.id === values.company_id);
        if (selectedCompany && (selectedCompany.status === 'Inactive' || selectedCompany.status === 0 || selectedCompany.status === '0' || selectedCompany.status === false)) {
            setInactiveCompanyId(values.company_id);
            setInactiveCompanyModalOpen(true);
            setSubmitting(false);
            return;
        }
        try {
            const payload = {
                ...values,
                max_head_count: values.max_head_count ? Number(values.max_head_count) : undefined,
                room_count: values.room_count ? Number(values.room_count) : undefined,
                agreed_rate: values.agreed_rate ? Number(values.agreed_rate) : undefined,
            };

            if (isEditMode) {
                await dispatch(editContract({ id, data: payload })).unwrap();
                toast.success('Contract updated successfully');
            } else {
                await dispatch(createContract(payload)).unwrap();
                toast.success('Contract created successfully');
            }
            navigate('/client/contracts');
        } catch (e) {
            toast.error(e || 'Failed to save contract');
        } finally {
            setSubmitting(false);
        }
    };

    // ── Status-change handlers (same logic as contracts table) ────────────────
    const getStatusOptions = (s) => {
        if (s === 'Draft') return isClientAdmin ? ['Draft', 'Approved'] : ['Draft'];
        if (s === 'Approved') return ['Approved', 'Active'];
        if (s === 'Active') return ['Active', 'Terminated'];
        return [s];
    };

    const handleStatusChange = (newStatus) => {
        if (!liveStatus || newStatus === liveStatus) return;
        if (liveStatus === 'Draft' && newStatus === 'Approved') { setApproveModalOpen(true); return; }
        if (liveStatus === 'Approved' && newStatus === 'Active') {
            const required = parseInt(liveContractData?.room_count || 0);
            const allocated = parseInt(liveContractData?.allocationCount || 0);
            if (allocated < required) { setAssignRoomsModalOpen(true); return; }
            // Rooms already assigned – just activate
            dispatch(editContract({ id, data: { status: 'Active' } }))
                .unwrap()
                .then(() => { toast.success('Contract is now Active'); setLiveStatus('Active'); navigate('/client/contracts'); })
                .catch(e => toast.error(e || 'Failed to activate'));
            return;
        }
        if (liveStatus === 'Active' && newStatus === 'Terminated') {
            const allocated = parseInt(liveContractData?.allocationCount || 0);
            if (allocated > 0) { setTerminateModalOpen(true); return; }
            // No rooms left – open direct terminate modal
            setTerminationReason('');
            setDirectTerminateModalOpen(true);
        }
    };

    const handleDirectTerminate = async () => {
        try {
            await dispatch(editContract({ id, data: { status: 'Terminated', termination_reason: terminationReason } })).unwrap();
            toast.success('Contract terminated');
            setDirectTerminateModalOpen(false);
            setTerminationReason('');
            navigate('/client/contracts');
        } catch (e) {
            toast.error(e || 'Failed to terminate');
        }
    };

    const handleApproveConfirm = async () => {
        try {
            await dispatch(editContract({ id, data: { status: 'Approved' } })).unwrap();
            toast.success('Contract approved');
            setApproveModalOpen(false);
            setLiveStatus('Approved');
            setInitialValues(prev => ({ ...prev, status: 'Approved' }));
        } catch (e) { toast.error(e || 'Failed to approve'); }
    };

    const handleGoToAssignRooms = () => {
        setAssignRoomsModalOpen(false);
        navigate('/client/companies/rooms', {
            state: {
                company_id: liveContractData?.company_id?._id || liveContractData?.company_id?.id || liveContractData?.company_id,
                contract_id: id,
                room_count: liveContractData?.room_count || 0,
                assign_mode: true,
            }
        });
    };

    const handleGoToUnassignRooms = () => {
        setTerminateModalOpen(false);
        navigate('/client/companies/rooms', {
            state: {
                company_id: liveContractData?.company_id?._id || liveContractData?.company_id?.id || liveContractData?.company_id,
                contract_id: id,
                room_count: liveContractData?.room_count || 0,
                assign_mode: true,
                unassign_mode: true,
            }
        });
    };

    // Upload Contract Document
    const handleUploadDoc = async () => {
        if (!isEditMode) {
            toast.warning('Please save the contract before uploading documents.');
            return;
        }
        if (!docFile) {
            toast.error('Please choose a file to upload.');
            return;
        }
        setUploadingDoc(true);
        try {
            const formData = new FormData();
            formData.append('file', docFile);
            formData.append('company_id', initialValues.company_id);
            formData.append('title', docName || docFile.name);
            formData.append('document_number', `DOC-${Date.now()}`);
            formData.append('document_scope', 'company_contract');
            formData.append('document_type', docType);
            formData.append('start_date', new Date().toISOString().split('T')[0]);
            if (docExpiry) formData.append('end_date', docExpiry);
            formData.append('renewal_reminder_days', '30');
            formData.append('is_restricted', 'false');
            if (docRemarks) formData.append('remarks', docRemarks);

            await dispatch(uploadContractDocument({ contractId: id, formData })).unwrap();
            toast.success('Document uploaded successfully');
            dispatch(getContractDocuments(id));
            setDocFile(null);
            setDocName('');
            setDocExpiry('');
            setDocRemarks('');
        } catch (e) {
            toast.error(e || 'Failed to upload document');
        } finally {
            setUploadingDoc(false);
        }
    };

    const handleDeleteDoc = async (docId) => {
        try {
            await dispatch(removeContractDocument(docId)).unwrap();
            toast.success('Document deleted successfully');
            dispatch(getContractDocuments(id));
        } catch (e) {
            toast.error(e || 'Failed to delete document');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <Loader2 size={32} className="animate-spin text-violet-500" />
            </div>
        );
    }

    const pageContent = (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Back Button */}
                <button
                    type="button"
                    onClick={() => navigate('/client/contracts')}
                    className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 font-medium mb-4 group"
                >
                    <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                    Back to Contracts
                </button>

                <div className="mb-8 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-violet-500 flex items-center justify-center shadow-lg shadow-violet-500/30 text-white font-bold text-lg">
                        C
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-50">
                            {isEditMode ? 'Edit Contract' : 'Create Contract'}
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                            {isEditMode ? 'Update contract details, room allocations, and upload certificates.' : 'Register a new commercial contract for client billing.'}
                        </p>
                    </div>
                    {/* Status Badge + Changer (edit mode only) */}
                    {isEditMode && liveStatus && (
                        <div className="ml-auto flex flex-col items-end gap-1">
                            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Status</span>
                            <StatusBadgeDropdown
                                status={liveStatus}
                                options={getStatusOptions(liveStatus)}
                                onChange={handleStatusChange}
                            />
                        </div>
                    )}
                </div>

                <Formik
                    initialValues={initialValues}
                    validationSchema={contractValidationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize={true}
                >
                    {({ values, errors, touched, isSubmitting }) => (
                        <Form className="space-y-6">
                            {/* Section 1: Contract Details */}
                            <SectionCard id="sec-contract" icon={FileText} title="Contract Details" subtitle="Core commercial parameters" accentColor="violet">
                                <Field name="company_id">
                                    {({ field, meta }) => (
                                        <FieldWrapper label="Company" required error={meta.error} touched={meta.touched}>
                                            <DropdownClassic
                                                options={[
                                                    { id: '', value: '— Select Company —' },
                                                    ...companies.map(c => ({ id: c.id, value: c.name }))
                                                ]}
                                                selected={field.value}
                                                setSelected={(val) => {
                                                    const selectedCompany = companies.find(c => c.id === val);
                                                    if (selectedCompany && (selectedCompany.status === 'Inactive' || selectedCompany.status === 0 || selectedCompany.status === '0' || selectedCompany.status === false)) {
                                                        setInactiveCompanyId(val);
                                                        setInactiveCompanyModalOpen(true);
                                                    }
                                                    // Trigger formik field update
                                                    field.onChange({ target: { name: field.name, value: val } });
                                                }}
                                                hasSearch={true}
                                                disabled={isEditMode && (values.status !== 'Draft' || currentContract?.isRenewal || currentContract?.renewedFromContractId)}
                                            />
                                        </FieldWrapper>
                                    )}
                                </Field>

                                <TextInput name="contract_number" label="Contract Number" required placeholder="e.g. CON-2026-001" hint="Uppercase alphanumeric, hyphens, or underscores only" />
                                <TextInput name="contract_name" label="Contract Name" required placeholder="e.g. Aramco Camp Housing contract" />

                                <Field name="billing_model">
                                    {({ field, meta }) => (
                                        <FieldWrapper label="Billing Model" required error={meta.error} touched={meta.touched}>
                                            <DropdownClassic
                                                options={BILLING_MODELS.map(m => ({ id: m, value: m }))}
                                                selected={field.value}
                                                setSelected={(val) => {
                                                    field.onChange({ target: { name: field.name, value: val } });
                                                }}
                                            />
                                        </FieldWrapper>
                                    )}
                                </Field>

                                <Field name="currency">
                                    {({ field, meta }) => (
                                        <FieldWrapper label="Currency" required error={meta.error} touched={meta.touched}>
                                            <DropdownClassic
                                                options={CURRENCIES.map(c => ({ id: c, value: c }))}
                                                selected={field.value}
                                                setSelected={(val) => {
                                                    field.onChange({ target: { name: field.name, value: val } });
                                                }}
                                            />
                                        </FieldWrapper>
                                    )}
                                </Field>



                                <Field name="start_date">
                                    {({ field, meta }) => (
                                        <FieldWrapper label="Start Date" required error={meta.error} touched={meta.touched}>
                                            <SingleDatePicker
                                                date={field.value}
                                                setDate={(date) => field.onChange({ target: { name: field.name, value: date || '' } })}
                                                disabled={isEditMode}
                                            />
                                        </FieldWrapper>
                                    )}
                                </Field>

                                <Field name="end_date">
                                    {({ field, meta }) => (
                                        <FieldWrapper label="End Date" required error={meta.error} touched={meta.touched}>
                                            <SingleDatePicker
                                                date={field.value}
                                                setDate={(date) => field.onChange({ target: { name: field.name, value: date || '' } })}
                                                disabled={isEditMode}
                                            />
                                        </FieldWrapper>
                                    )}
                                </Field>



                                <TextInput name="max_head_count" label="Max Head Count Limit" placeholder="e.g. 500" type="number" />
                                <TextInput name="room_count" label="Room Count" placeholder="e.g. 100" type="number" disabled={isEditMode} />
                                <TextInput name="agreed_rate" label="Agreed Rate" placeholder="0.00" type="number" />
                                <TextInput name="expire_alert_days" label="Expire Alert Days" placeholder="30" type="number" hint="Days before contract end date to mark contract as Expiring Soon (defaults to 30 days)" />


                                <div className="md:col-span-2">
                                    <TextInput name="notes" label="Contract Notes / Remarks" placeholder="Enter special renewal terms, grace period, notices, etc." />
                                </div>
                            </SectionCard>

                            {/* Section 2: Room Assignment Link */}
                            {isEditMode && (
                                <div className="bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-100 dark:border-emerald-850/60 p-6 flex items-center justify-between shadow-sm">
                                    <div>
                                        <h3 className="text-emerald-800 dark:text-emerald-400 font-bold text-sm">
                                            Room Assignments
                                        </h3>
                                        <p className="text-emerald-600 dark:text-emerald-500 text-xs mt-1">
                                            Manage room allocations for this contract ({liveContractData?.allocationCount || 0} / {values.room_count || 0} assigned).
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => navigate(`/client/companies/rooms`, {
                                            state: {
                                                company_id: values.company_id,
                                                contract_id: id,
                                                room_count: values.room_count,
                                                assign_mode: true
                                            }
                                        })}
                                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
                                    >
                                        {(liveContractData?.allocationCount || 0) > 0 ? 'Manage Rooms' : 'Assign Rooms'}
                                    </button>
                                </div>
                            )}

                            {/* Section 2.5: Assigning Confirm */}
                            {isEditMode && assignmentCompleted && values.status !== 'Active' && (
                                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-100 dark:border-amber-800/60 p-6 flex items-center justify-between shadow-sm">
                                    <div>
                                        <h3 className="text-amber-800 dark:text-amber-400 font-bold text-sm">Assignment Completed</h3>
                                        <p className="text-amber-600 dark:text-amber-500 text-xs mt-1">Rooms have been assigned. Please confirm to activate the contract.</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            try {
                                                await dispatch(editContract({ id, data: { status: 'Active' } })).unwrap();
                                                toast.success('Contract activated successfully');
                                                navigate(`/client/contracts`);
                                            } catch (e) {
                                                toast.error(e || 'Failed to activate contract');
                                            }
                                        }}
                                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center gap-2"
                                    >
                                        <Check size={16} /> Assigning Confirm
                                    </button>
                                </div>
                            )}

                            {isEditMode && assignmentCompleted && values.status === 'Active' && (
                                <div className="bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-100 dark:border-emerald-850/60 p-6 flex items-center justify-between shadow-sm">
                                    <div>
                                        <h3 className="text-emerald-800 dark:text-emerald-400 font-bold text-sm">Contract Activated Successfully</h3>
                                        <p className="text-emerald-600 dark:text-emerald-500 text-xs mt-1">Rooms have been allocated and the contract is now Active.</p>
                                    </div>
                                    <span className="px-3 py-1.5 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 rounded-lg text-xs font-semibold">
                                        Active
                                    </span>
                                </div>
                            )}

                            {/* Section 3: Documents Management (Requires Edit Mode to manage properly) */}
                            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-sm space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700/40 pb-3">
                                    <div className="flex items-center gap-2">
                                        <FileText size={18} className="text-violet-500" />
                                        <h2 className="text-sm font-bold text-gray-800 dark:text-gray-100">Contract Documents</h2>
                                    </div>
                                    {!isEditMode && <span className="text-xs text-rose-500">Save contract details first to upload documents</span>}
                                </div>

                                {isEditMode && (
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-gray-50/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700/40">
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-400 uppercase">Document Name</label>
                                            <input
                                                type="text"
                                                value={docName}
                                                onChange={e => setDocName(e.target.value)}
                                                placeholder="e.g. PO Scan"
                                                className="w-full mt-1 px-3 py-2 rounded-xl text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-400 uppercase">Type</label>
                                            <select
                                                value={docType}
                                                onChange={e => setDocType(e.target.value)}
                                                className="w-full mt-1 px-3 py-2 rounded-xl text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                                            >
                                                {DOCUMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-400 uppercase">Expiry Date</label>
                                            <div className="mt-1">
                                                <SingleDatePicker
                                                    date={docExpiry}
                                                    setDate={date => setDocExpiry(date || '')}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-400 uppercase">Remarks</label>
                                            <input
                                                type="text"
                                                value={docRemarks}
                                                onChange={e => setDocRemarks(e.target.value)}
                                                placeholder="Remarks..."
                                                className="w-full mt-1 px-3 py-2 rounded-xl text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                                            />
                                        </div>

                                        <div className="md:col-span-4 flex items-center justify-between gap-4 mt-2">
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="file"
                                                    id="contract-doc-file"
                                                    className="hidden"
                                                    onChange={e => {
                                                        const file = e.target.files?.[0];
                                                        if (file) {
                                                            setDocFile(file);
                                                            if (!docName) setDocName(file.name);
                                                        }
                                                    }}
                                                />
                                                <label
                                                    htmlFor="contract-doc-file"
                                                    className="px-4 py-2 border border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-1.5"
                                                >
                                                    <UploadCloud size={14} /> Choose File
                                                </label>
                                                <span className="text-xs text-gray-500 font-mono">{docFile ? docFile.name : 'No file selected'}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleUploadDoc}
                                                disabled={uploadingDoc}
                                                className="px-4 py-2 bg-violet-500 text-white rounded-xl text-xs font-semibold hover:bg-violet-600 transition-all flex items-center gap-1.5"
                                            >
                                                {uploadingDoc ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />} Upload Document
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {isEditMode && storeDocuments.length > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                        {storeDocuments.map(d => (
                                            <div key={d._id || d.id} className="border border-gray-100 dark:border-gray-700/40 rounded-xl p-4 bg-gray-50/30 dark:bg-gray-800/30 flex items-center justify-between gap-3">
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs font-bold text-gray-800 dark:text-gray-100 truncate">{d.title}</p>
                                                    <p className="text-[10px] text-gray-400">{d.document_type} {d.end_date ? `(Expires: ${new Date(d.end_date).toLocaleDateString()})` : ''}</p>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <a
                                                        href={d.file_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-1.5 text-violet-500 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-lg text-xs font-semibold flex items-center gap-1"
                                                    >
                                                        <Download size={13} />
                                                    </a>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteDoc(d._id || d.id)}
                                                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Form Footer Actions */}
                            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm px-6 py-4 flex items-center justify-between">
                                <p className="text-xs text-gray-400 dark:text-gray-500">
                                    * Required fields must be completed.
                                </p>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => navigate('/client/contracts')}
                                        className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-600 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-sm font-bold shadow-lg shadow-violet-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 size={15} className="animate-spin" /> Saving…
                                            </>
                                        ) : (
                                            <>
                                                <Check size={15} /> {isEditMode ? 'Save Changes' : 'Create Contract'}
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );

    return (
        <>
            {pageContent}

            {/* ── Modal: Draft → Approved ──────────────────────────────────────── */}
            <ModalBasic id="form-approve-modal" modalOpen={approveModalOpen} setModalOpen={setApproveModalOpen} title="Approve Contract">
                <div className="px-5 py-5">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Have you reviewed this contract? Clicking confirm will change the status to{' '}
                        <span className="font-semibold text-cyan-600 dark:text-cyan-400">Approved</span>.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setApproveModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button onClick={handleApproveConfirm} className="btn bg-violet-500 hover:bg-violet-600 text-white text-sm shadow-lg shadow-violet-500/20">
                        Confirm Approve
                    </button>
                </div>
            </ModalBasic>

            {/* ── Modal: Approved → Active – assign rooms first ────────────────── */}
            <ModalBasic id="form-assign-rooms-modal" modalOpen={assignRoomsModalOpen} setModalOpen={setAssignRoomsModalOpen} title="Rooms Must Be Assigned First">
                <div className="px-5 py-5">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        This contract requires <span className="font-bold text-gray-800 dark:text-white">{liveContractData?.room_count || 0}</span> room(s) to be assigned before it can become{' '}
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">Active</span>.
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        Click below to go to the Room Assignment page. Once all rooms are assigned you can come back and activate the contract.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setAssignRoomsModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button onClick={handleGoToAssignRooms} className="btn bg-emerald-500 hover:bg-emerald-600 text-white text-sm shadow-lg shadow-emerald-500/20">
                        Go to Assign Rooms
                    </button>
                </div>
            </ModalBasic>

            {/* ── Modal: Active → Terminated – unassign rooms first ───────────── */}
            <ModalBasic id="form-terminate-modal" modalOpen={terminateModalOpen} setModalOpen={setTerminateModalOpen} title="Unassign Rooms Before Terminating">
                <div className="px-5 py-5">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        This contract still has <span className="font-bold text-red-600 dark:text-red-400">{liveContractData?.allocationCount || 0}</span> room(s) assigned.
                        All rooms must be unassigned before the contract can be terminated.
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        Click below to go to the Room Assignment page. Assigned rooms will be pre-selected so you can unselect them. After unassigning all rooms, the contract will be terminated automatically.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setTerminateModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button onClick={handleGoToUnassignRooms} className="btn bg-red-500 hover:bg-red-600 text-white text-sm shadow-lg shadow-red-500/20">
                        Go to Unassign Rooms
                    </button>
                </div>
            </ModalBasic>

            {/* ── Modal: Active → Terminated (Direct) ───────────── */}
            <ModalBasic id="form-direct-terminate-modal" modalOpen={directTerminateModalOpen} setModalOpen={setDirectTerminateModalOpen} title="Terminate Contract">
                <div className="px-5 py-5">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Are you sure you want to terminate this contract? This action cannot be undone.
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
                    <button onClick={() => { setDirectTerminateModalOpen(false); setTerminationReason(''); }} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button onClick={handleDirectTerminate} className="btn bg-red-500 hover:bg-red-600 text-white text-sm shadow-lg shadow-red-500/20">
                        Terminate Contract
                    </button>
                </div>
            </ModalBasic>

            {/* ── Modal: Inactive Company selected ───────────────────── */}
            <ModalBasic id="form-inactive-company-modal" modalOpen={inactiveCompanyModalOpen} setModalOpen={setInactiveCompanyModalOpen} title="Inactive Company Warning">
                <div className="px-5 py-5 flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                        <AlertCircle size={20} />
                        <span className="font-bold text-sm">Warning: Company is Inactive</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        The selected company is currently <strong>Inactive</strong>.
                        Before creating a contract, you must activate this company.
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Would you like to go to the company edit page and activate it? Note that any unsaved changes to this contract form will be lost.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setInactiveCompanyModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Close
                    </button>
                    {inactiveCompanyId && (
                        <button
                            onClick={() => {
                                setInactiveCompanyModalOpen(false);
                                navigate(`/client/companies/edit/${inactiveCompanyId}`);
                            }}
                            className="btn bg-violet-500 hover:bg-violet-600 text-white text-sm shadow-lg shadow-violet-500/20 font-bold"
                        >
                            Edit Company & Activate
                        </button>
                    )}
                </div>
            </ModalBasic>
        </>
    );
}

export default ContractFormPage;
