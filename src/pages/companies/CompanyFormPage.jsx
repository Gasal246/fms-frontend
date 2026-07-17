import { useState, useCallback, useEffect, createElement } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, useFormikContext } from 'formik';
import * as Yup from 'yup';
import {
    Building2, User, MapPin, FileText,
    CreditCard, Settings, Shield, ChevronDown, ChevronUp,
    Plus, X, Check, AlertCircle, ArrowLeft, Loader2,
    Calendar, Users, Wand2,
    ToggleLeft, ToggleRight, Info,
} from 'lucide-react';
import { createCompany, editCompany, getCompanies, getCompanyById } from '../../features/companies/companyThunk';
import { fetchCamps } from '../../features/camps/campThunk';
import DropdownClassic from '../../components/DropdownClassic';
import { useToast } from '../../context/ToastContext';
import companySchema from '../../validation/companySchema';
import { DynamicFormRenderer, getCustomFieldsValidationSchema } from '../../components/DynamicFormRenderer';
import { fetchCustomFieldsDefinition } from '../../features/customFields/customFieldAPI';
import {
    useGetCompanyMembershipsQuery,
    useLazySearchGlobalCompaniesQuery,
    useRequestCompanyMembershipMutation,
} from '../../features/companyContext/companyContextApi';

// ─── Constants ───────────────────────────────────────────────────────────────
const COMPANY_TYPES = ['Direct Client', 'Government Entity', 'Private Sector'];
const PAYMENT_TERMS = ['Advance', 'Net 15', 'Net 30', 'Net 45', 'Net 60'];
const BILLING_MODELS = ['Per Head', 'Per Room', 'Flat Camp Fee'];
const STATUSES = ['Active', 'Inactive'];
const CURRENCIES = ['SAR', 'AED', 'USD', 'EUR', 'GBP', 'KWD', 'QAR', 'BHD', 'OMR'];

const INITIAL_VALUES = {
    company_name: '',
    company_code: '',
    company_type: '',
    primary_contact_name: '',
    primary_contact_designation: '',
    primary_contact_phone: '',
    primary_contact_email: '',
    secondary_contact_name: '',
    secondary_contact_phone: '',
    registered_address: '',
    city: '',
    country: '',
    cr_number: '',
    cr_expiry_date: '',
    vat_number: '',
    billing_contact_name: '',
    billing_email: '',
    payment_terms: '',
    billing_model: '',
    currency: '',
    credit_limit: '',
    declared_headcount: '',
    assigned_sites: [],
    account_manager: '',
    onboarded_date: '',
    status: 'Active',
    compliance_required: false,
    last_review_date: '',
    custom_data: {},
};

// ─── Reusable Field Components ───────────────────────────────────────────────

function FieldWrapper({ label, required, error, touched, children, hint }) {
    const hasError = touched && error;
    return (
        <div className="flex flex-col gap-1.5">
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

function TextInput({ name, placeholder, type = 'text', ...props }) {
    return (
        <Field name={name}>
            {({ field, meta }) => (
                <FieldWrapper label={props.label} required={props.required} error={meta.error} touched={meta.touched} hint={props.hint}>
                    <input
                        {...field}
                        id={`field-${name}`}
                        type={type}
                        placeholder={placeholder}
                        className={inputClass(meta.touched && meta.error)}
                    />
                </FieldWrapper>
            )}
        </Field>
    );
}

function CompanyCodeInput({ name, placeholder, hint }) {
    const { values, setFieldValue, setFieldTouched } = useFormikContext();
    const toast = useToast();
    
    const handleGenerate = () => {
        if (!values.company_name) {
            toast.error("Please enter a company name first to generate a code.");
            return;
        }
        const generated = values.company_name
            .toUpperCase()
            .replace(/[^A-Z0-9\s]/g, '')
            .trim()
            .replace(/\s+/g, '_');
        
        setFieldValue(name, generated);
        setFieldTouched(name, true, false);
    };

    return (
        <Field name={name}>
            {({ field, meta }) => (
                <FieldWrapper label="Company Code" required={true} error={meta.error} touched={meta.touched} hint={hint}>
                    <div className="relative flex items-center">
                        <input
                            {...field}
                            id={`field-${name}`}
                            type="text"
                            placeholder={placeholder}
                            className={inputClass(meta.touched && meta.error)}
                        />
                        <button
                            type="button"
                            onClick={handleGenerate}
                            className="absolute right-2 px-2 py-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10 hover:bg-violet-100 dark:hover:bg-violet-500/20 rounded transition-colors flex items-center gap-1"
                            title="Generate from Company Name"
                        >
                            <Wand2 size={12} /> Gen
                        </button>
                    </div>
                </FieldWrapper>
            )}
        </Field>
    );
}

function TextAreaInput({ name, placeholder, rows = 3, ...props }) {
    return (
        <Field name={name}>
            {({ field, meta }) => (
                <FieldWrapper label={props.label} required={props.required} error={meta.error} touched={meta.touched} hint={props.hint}>
                    <textarea
                        {...field}
                        id={`field-${name}`}
                        rows={rows}
                        placeholder={placeholder}
                        className={`${inputClass(meta.touched && meta.error)} resize-none`}
                    />
                </FieldWrapper>
            )}
        </Field>
    );
}

function SelectInput({ name, options, placeholder = '— Select —', ...props }) {
    const { setFieldValue, setFieldTouched } = useFormikContext();
    return (
        <Field name={name}>
            {({ field, meta }) => {
                const dropdownOptions = [
                    { id: '', value: placeholder },
                    ...options.map(opt => ({ id: opt, value: opt }))
                ];

                return (
                    <FieldWrapper label={props.label} required={props.required} error={meta.error} touched={meta.touched} hint={props.hint}>
                        <div className="w-full flex [&>div]:w-full">
                            <DropdownClassic
                                options={dropdownOptions}
                                selected={field.value}
                                setSelected={(val) => {
                                    setFieldValue(name, val);
                                    setFieldTouched(name, true, false);
                                }}
                                className={`${inputClass(meta.touched && meta.error)} flex items-center justify-between text-left cursor-pointer shadow-sm w-full`}
                            />
                        </div>
                    </FieldWrapper>
                );
            }}
        </Field>
    );
}

function DateInput({ name, min, ...props }) {
    return (
        <Field name={name}>
            {({ field, meta }) => (
                <FieldWrapper label={props.label} required={props.required} error={meta.error} touched={meta.touched} hint={props.hint}>
                    <div className="relative">
                        <input
                            {...field}
                            id={`field-${name}`}
                            type="date"
                            min={min}
                            className={`${inputClass(meta.touched && meta.error)} cursor-pointer`}
                        />
                        <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                </FieldWrapper>
            )}
        </Field>
    );
}

function ToggleInput({ name, ...props }) {
    const { values, setFieldValue } = useFormikContext();
    const isOn = values[name];
    return (
        <FieldWrapper label={props.label} required={props.required} hint={props.hint}>
            <button
                type="button"
                id={`field-${name}`}
                onClick={() => setFieldValue(name, !isOn)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 ${isOn
                    ? 'bg-violet-500 border-violet-500 text-white shadow-lg shadow-violet-500/20'
                    : 'bg-white dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'
                    }`}
            >
                {isOn
                    ? <><ToggleRight size={18} /> Enabled</>
                    : <><ToggleLeft size={18} /> Disabled</>
                }
            </button>
        </FieldWrapper>
    );
}

function ScrollToError() {
    const { errors, isSubmitting, isValidating } = useFormikContext();

    useEffect(() => {
        if (isSubmitting && !isValidating && Object.keys(errors).length > 0) {
            const errorKeys = Object.keys(errors);
            if (errorKeys.length > 0) {
                // Find the first field element by id
                for (const key of errorKeys) {
                    const el = document.getElementById(`field-${key}`);
                    if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        el.focus({ preventScroll: true });
                        break;
                    }
                }
            }
        }
    }, [errors, isSubmitting, isValidating]);
    return null;
}

// ─── Section Card ─────────────────────────────────────────────────────────────
function SectionCard({ id, icon: Icon, title, subtitle, children, defaultOpen = true, accentColor = 'violet' }) {
    const [open, setOpen] = useState(defaultOpen);

    const accents = {
        violet: { bg: 'bg-violet-500/10', text: 'text-violet-500', border: 'border-violet-500/20', ring: 'ring-violet-500/10' },
        blue: { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20', ring: 'ring-blue-500/10' },
        emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20', ring: 'ring-emerald-500/10' },
        amber: { bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/20', ring: 'ring-amber-500/10' },
        rose: { bg: 'bg-rose-500/10', text: 'text-rose-500', border: 'border-rose-500/20', ring: 'ring-rose-500/10' },
        indigo: { bg: 'bg-indigo-500/10', text: 'text-indigo-500', border: 'border-indigo-500/20', ring: 'ring-indigo-500/10' },
        teal: { bg: 'bg-teal-500/10', text: 'text-teal-500', border: 'border-teal-500/20', ring: 'ring-teal-500/10' },
        orange: { bg: 'bg-orange-500/10', text: 'text-orange-500', border: 'border-orange-500/20', ring: 'ring-orange-500/10' },
    };
    const a = accents[accentColor] || accents.violet;

    return (
        <div id={id} className={`bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm transition-all duration-300`}>
            {/* Header */}
            <button
                type="button"
                onClick={() => setOpen(v => !v)}
                className={`w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 dark:hover:bg-gray-700/20 transition-colors group rounded-t-2xl ${!open ? 'rounded-b-2xl' : ''}`}
            >
                <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl ${a.bg} flex items-center justify-center ring-1 ${a.ring}`}>
                        {createElement(Icon, { size: 17, className: a.text })}
                    </div>
                    <div className="text-left">
                        <div className="text-sm font-bold text-gray-800 dark:text-gray-100">{title}</div>
                        {subtitle && <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{subtitle}</div>}
                    </div>
                </div>
                <div className={`w-7 h-7 rounded-lg ${a.bg} flex items-center justify-center transition-transform duration-200 ${open ? '' : ''}`}>
                    {open
                        ? <ChevronUp size={14} className={a.text} />
                        : <ChevronDown size={14} className={a.text} />
                    }
                </div>
            </button>

            {/* Body */}
            <div className={`transition-all duration-300 ease-in-out ${open ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
                <div className={`px-6 pb-6 pt-2 border-t ${a.border}`}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 pt-4">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Multi-select Sites field ─────────────────────────────────────────────────
function SitesMultiSelect({ sites }) {
    const { values, setFieldValue } = useFormikContext();
    const selected = values.assigned_sites || [];
    const [query, setQuery] = useState('');
    const filtered = sites.filter(s =>
        (s.name || '').toLowerCase().includes((query || '').toLowerCase()) && !selected.includes(s.id)
    );

    const toggle = (id) => {
        if (selected.includes(id)) {
            setFieldValue('assigned_sites', selected.filter(s => s !== id));
        } else {
            setFieldValue('assigned_sites', [...selected, id]);
        }
    };

    const selectedSiteNames = selected.map(id => {
        const site = sites.find(s => s.id === id);
        return site ? site.name : id;
    });

    return (
        <div className="md:col-span-2 flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Assigned Sites
                <div className="relative group cursor-help flex items-center justify-center">
                    <Info size={12} className="text-gray-400 dark:text-gray-500 hover:text-violet-500 transition-colors" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs p-2 rounded-lg bg-gray-900 dark:bg-gray-700 text-white text-[10px] sm:text-xs leading-tight shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none text-center">
                        Assign camps/sites to this company
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-gray-900 dark:border-t-gray-700"></div>
                    </div>
                </div>
            </label>
            {selectedSiteNames.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                    {selected.map((id, i) => (
                        <span key={id} className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 text-xs font-semibold border border-violet-200 dark:border-violet-500/20">
                            {selectedSiteNames[i]}
                            <button type="button" onClick={() => toggle(id)} className="hover:text-rose-500 transition-colors">
                                <X size={11} />
                            </button>
                        </span>
                    ))}
                </div>
            )}
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search and add sites…"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition-all"
                />
            </div>
            {query && filtered.length > 0 && (
                <div className="border border-gray-100 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 shadow-lg overflow-hidden max-h-40 overflow-y-auto mt-1 absolute w-full z-10">
                    {filtered.map(s => (
                        <button
                            key={s.id}
                            type="button"
                            onClick={() => { toggle(s.id); setQuery(''); }}
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-colors flex items-center gap-2"
                        >
                            <Plus size={13} className="text-violet-500" /> {s.name}
                        </button>
                    ))}
                </div>
            )}
            {query && filtered.length === 0 && (
                <p className="text-xs text-gray-400 dark:text-gray-500 px-1 mt-1">No matching sites found</p>
            )}
        </div>
    );
}

// ─── Progress Indicator ───────────────────────────────────────────────────────
const SECTIONS = [
    { id: 'sec-company', label: 'Company' },
    { id: 'sec-primary', label: 'Primary' },
    { id: 'sec-secondary', label: 'Secondary' },
    { id: 'sec-address', label: 'Address' },
    { id: 'sec-legal', label: 'Legal' },
    { id: 'sec-billing', label: 'Billing' },
    { id: 'sec-ops', label: 'Operations' },
    { id: 'sec-compliance', label: 'Compliance' },
    { id: 'sec-custom', label: 'Custom Fields' },
];

function SectionNav() {
    return (
        <nav className="hidden xl:flex flex-col gap-1 sticky top-8 w-36 shrink-0 z-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2 px-2">Sections</p>
            {SECTIONS.map((s) => (
                <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="px-3 py-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-lg transition-all"
                >
                    {s.label}
                </a>
            ))}
        </nav>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
function CompanyFormPage() {
    const { id } = useParams();
    const isEditMode = !!id;
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const toast = useToast();
    const rawCamps = useSelector(state => state.camps?.camps || []);
    const sites = rawCamps.map(c => ({ id: c.id || c._id, name: c.name || c.camp_name }));
    const today = new Date().toISOString().split('T')[0];

    const [initialValues, setInitialValues] = useState(INITIAL_VALUES);
    const [isLoadingData, setIsLoadingData] = useState(isEditMode);
    const [validationSchema, setValidationSchema] = useState(companySchema);
    const [onboardingReady, setOnboardingReady] = useState(isEditMode);
    const [selectedMembership, setSelectedMembership] = useState(null);
    const [companySearch, setCompanySearch] = useState('');
    const [fallbackSetupUrl, setFallbackSetupUrl] = useState('');
    const [searchCompanies, { data: searchResults = [], isFetching: isSearching }] = useLazySearchGlobalCompaniesQuery();
    const [requestMembership, { isLoading: isRequesting }] = useRequestCompanyMembershipMutation();
    const { data: clientMemberships = [], isLoading: membershipsLoading, refetch: refetchMemberships } = useGetCompanyMembershipsQuery(undefined, { skip: isEditMode });

    const beginApprovedMembership = useCallback((membership) => {
        const account = membership.account || {};
        setSelectedMembership(membership);
        setInitialValues(current => ({
            ...current,
            company_name: account.companyName || current.company_name,
            primary_contact_email: account.loginEmail || current.primary_contact_email,
            billing_email: account.loginEmail || current.billing_email,
        }));
        setOnboardingReady(true);
    }, []);

    const handleCompanySearch = useCallback(async () => {
        const query = companySearch.trim();
        if (query.length < 2) {
            toast.error('Enter at least 2 characters to search.');
            return;
        }
        try {
            await searchCompanies(query).unwrap();
        } catch (error) {
            toast.error(error?.data?.message || error?.message || 'Unable to search global companies.');
        }
    }, [companySearch, searchCompanies, toast]);

    const handleMembershipRequest = useCallback(async (account) => {
        try {
            await requestMembership(account.id).unwrap();
            await refetchMemberships();
            toast.success(`Approval request sent to ${account.companyName}.`);
        } catch (error) {
            toast.error(error?.data?.message || error?.message || 'Unable to send membership request.');
        }
    }, [requestMembership, refetchMemberships, toast]);

    // Fetch custom field definition to build schema
    useEffect(() => {
        fetchCustomFieldsDefinition('company_onboarding')
            .then(data => {
                if (data?.fields) {
                    const dynamicShape = getCustomFieldsValidationSchema(data.fields);
                    const combined = Yup.object().shape({
                        ...companySchema.fields,
                        custom_data: Yup.object().shape(dynamicShape)
                    });
                    setValidationSchema(combined);
                }
            })
            .catch(err => console.error(err));
    }, []);

    // Load sites for the multi-select
    useEffect(() => {
        dispatch(fetchCamps({ limit: 200 }));
    }, [dispatch]);

    // Hydrate data if editing
    useEffect(() => {
        if (isEditMode) {
            setIsLoadingData(true);
            dispatch(getCompanyById(id))
                .unwrap()
                .then(data => {
                    const c = data?.data || data;
                    if (c) {
                        setInitialValues({
                            ...INITIAL_VALUES,
                            company_name: c.company_name || c.name || '',
                            company_code: c.company_code || c.code || '',
                            company_type: c.company_type || '',
                            primary_contact_name: c.primary_contact_name || c.contact_person || '',
                            primary_contact_designation: c.primary_contact_designation || '',
                            primary_contact_phone: c.primary_contact_phone || c.phone || '',
                            primary_contact_email: c.primary_contact_email || c.email || '',
                            secondary_contact_name: c.secondary_contact_name || '',
                            secondary_contact_phone: c.secondary_contact_phone || '',
                            registered_address: c.registered_address || c.address || '',
                            city: c.city || '',
                            country: c.country || '',
                            cr_number: c.cr_number || '',
                            cr_expiry_date: c.cr_expiry_date ? new Date(c.cr_expiry_date).toISOString().split('T')[0] : '',
                            vat_number: c.vat_number || '',
                            billing_contact_name: c.billing_contact_name || '',
                            billing_email: c.billing_email || '',
                            payment_terms: c.payment_terms || '',
                            billing_model: c.billing_model || '',
                            currency: c.currency || '',
                            credit_limit: c.credit_limit || '',
                            declared_headcount: c.declared_headcount || '',
                            assigned_sites: Array.isArray(c.assigned_sites) ? c.assigned_sites.map(s => (typeof s === 'object' ? s._id || s.id : s)) : [],
                            account_manager: c.account_manager || '',
                            onboarded_date: c.onboarded_date ? new Date(c.onboarded_date).toISOString().split('T')[0] : '',
                            status: c.status || 'Active',
                            compliance_required: !!c.compliance_required,
                            last_review_date: c.last_review_date ? new Date(c.last_review_date).toISOString().split('T')[0] : '',
                            custom_data: c.custom_data || {},
                        });
                    }
                })
                .catch(() => {
                    toast.error("Failed to load company details");
                    navigate('/client/companies');
                })
                .finally(() => setIsLoadingData(false));
        }
    }, [isEditMode, id, dispatch, navigate, toast]);


    const handleSubmit = useCallback(async (values, { setSubmitting }) => {
        try {
            // Build payload — exclude system fields
            const payload = {
                membership_id: selectedMembership?.id || undefined,
                company_name: values.company_name,
                company_code: values.company_code,
                company_type: values.company_type,
                primary_contact_name: values.primary_contact_name,
                primary_contact_designation: values.primary_contact_designation || undefined,
                primary_contact_phone: values.primary_contact_phone,
                primary_contact_email: values.primary_contact_email,
                secondary_contact_name: values.secondary_contact_name || undefined,
                secondary_contact_phone: values.secondary_contact_phone || undefined,
                registered_address: values.registered_address || undefined,
                city: values.city || undefined,
                country: values.country,
                cr_number: values.cr_number || undefined,
                cr_expiry_date: values.cr_expiry_date || undefined,
                vat_number: values.vat_number || undefined,
                billing_contact_name: values.billing_contact_name,
                billing_email: values.billing_email,
                payment_terms: values.payment_terms,
                billing_model: values.billing_model,
                currency: values.currency,
                credit_limit: values.credit_limit !== '' ? Number(values.credit_limit) : undefined,
                declared_headcount: values.declared_headcount !== '' ? Number(values.declared_headcount) : undefined,
                assigned_sites: values.assigned_sites.length > 0 ? values.assigned_sites : undefined,
                account_manager: values.account_manager || undefined,
                onboarded_date: values.onboarded_date || undefined,
                status: values.status,
                compliance_required: values.compliance_required,
                last_review_date: values.last_review_date || undefined,
                custom_data: values.custom_data || {},
            };

            if (isEditMode) {
                await dispatch(editCompany({ id, data: payload })).unwrap();
                toast.success('Company updated successfully!');
            } else {
                const created = await dispatch(createCompany(payload)).unwrap();
                const setup = created?.data?.accountSetup || created?.accountSetup;
                toast.success('Company created successfully!');
                if (setup?.setupUrl && setup?.delivery?.delivered === false) {
                    setFallbackSetupUrl(setup.setupUrl);
                    toast.warning('SMTP delivery failed. Copy the setup link shown on screen.');
                    return;
                }
            }
            dispatch(getCompanies({ page: 1, limit: 10 }));
            navigate('/client/companies');
        } catch (err) {
            const message = err?.response?.data?.message || err?.message || (typeof err === 'string' ? err : 'Failed to save company. Please try again.');
            toast.error(message);
        } finally {
            setSubmitting(false);
        }
    }, [dispatch, navigate, toast, isEditMode, id, selectedMembership]);

    if (isLoadingData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <Loader2 size={32} className="animate-spin text-violet-500" />
            </div>
        );
    }

    if (!isEditMode && !onboardingReady) {
        const approved = clientMemberships.filter(membership => membership.status === 'ApprovedAwaitingClientSetup');
        const pending = clientMemberships.filter(membership => membership.status === 'PendingCompanyApproval');
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-8">
                <div className="max-w-3xl mx-auto">
                    <button type="button" onClick={() => navigate('/client/companies')} className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-violet-600 mb-5">
                        <ArrowLeft size={16} /> Back to Companies
                    </button>
                    <div className="rounded-3xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 sm:p-8 shadow-sm">
                        <div className="flex items-start gap-4 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-violet-500 text-white flex items-center justify-center"><Building2 size={23} /></div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Find the global company account</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Search by company name or Company Portal login email before creating a new record.</p>
                            </div>
                        </div>

                        {approved.length > 0 && (
                            <div className="mb-6 rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-4">
                                <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 mb-3">Approved requests ready for Client Admin setup</p>
                                <div className="space-y-2">
                                    {approved.map(membership => (
                                        <div key={membership.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/80 dark:bg-gray-800 p-3">
                                            <div><p className="font-semibold text-gray-900 dark:text-white">{membership.account?.companyName}</p><p className="text-xs text-gray-500">{membership.account?.loginEmail}</p></div>
                                            <button type="button" onClick={() => beginApprovedMembership(membership)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700">Complete setup</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                value={companySearch}
                                onChange={event => setCompanySearch(event.target.value)}
                                onKeyDown={event => { if (event.key === 'Enter') handleCompanySearch(); }}
                                placeholder="Company name or login email"
                                className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-violet-500"
                            />
                            <button type="button" onClick={handleCompanySearch} disabled={isSearching} className="px-5 py-3 rounded-xl bg-violet-600 text-white font-semibold disabled:opacity-60">
                                {isSearching ? <Loader2 size={18} className="animate-spin" /> : 'Search'}
                            </button>
                        </div>

                        {searchResults.length > 0 && (
                            <div className="mt-4 space-y-2">
                                {searchResults.map(account => {
                                    const existing = clientMemberships.find(membership => membership.account?.id === account.id && !['Rejected', 'Revoked'].includes(membership.status));
                                    return (
                                        <div key={account.id} className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                                            <div><p className="font-semibold text-gray-900 dark:text-white">{account.companyName}</p><p className="text-xs text-gray-500 dark:text-gray-400">{account.loginEmail}</p></div>
                                            <button type="button" disabled={!!existing || isRequesting} onClick={() => handleMembershipRequest(account)} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold disabled:bg-gray-300 dark:disabled:bg-gray-700">
                                                {existing ? existing.status.replace(/([A-Z])/g, ' $1').trim() : 'Request membership'}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {pending.length > 0 && <p className="mt-4 text-xs text-amber-700 dark:text-amber-300">{pending.length} membership request{pending.length === 1 ? ' is' : 's are'} awaiting Company approval.</p>}
                        {membershipsLoading && <div className="mt-4 flex items-center gap-2 text-sm text-gray-500"><Loader2 size={15} className="animate-spin" /> Loading requests…</div>}

                        <div className="mt-7 pt-6 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div><p className="font-semibold text-gray-900 dark:text-white">No global account exists?</p><p className="text-xs text-gray-500 dark:text-gray-400">Create the client-specific company and send a secure password setup link.</p></div>
                            <button type="button" onClick={() => setOnboardingReady(true)} className="px-5 py-2.5 rounded-xl border border-violet-300 dark:border-violet-500/50 text-violet-700 dark:text-violet-300 font-semibold hover:bg-violet-50 dark:hover:bg-violet-500/10">Create new company</button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            {fallbackSetupUrl && (
                <div className="fixed inset-0 z-[100] bg-gray-950/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-xl rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 shadow-2xl">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Company setup link</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">SMTP delivery was unavailable. Share this one-time link securely with the Company Admin.</p>
                        <div className="mt-4 flex gap-2">
                            <input readOnly value={fallbackSetupUrl} className="min-w-0 flex-1 px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs text-gray-700 dark:text-gray-200" />
                            <button type="button" onClick={async () => { await navigator.clipboard.writeText(fallbackSetupUrl); toast.success('Setup link copied.'); }} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold">Copy</button>
                        </div>
                        <button type="button" onClick={() => navigate('/client/companies')} className="mt-5 w-full px-4 py-2.5 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-semibold">Done</button>
                    </div>
                </div>
            )}
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* ── Page Header ── */}
                <div className="mb-8">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 font-medium transition-colors mb-4 group"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                        Back to Companies
                    </button>

                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-violet-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                            <Building2 size={22} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-50">
                                {isEditMode ? 'Edit Company' : 'Create Company'}
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                                {isEditMode ? 'Update company details and information.' : 'Fill in the details below to onboard a new company to the platform.'}
                            </p>
                        </div>
                    </div>
                </div>

                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                    validateOnBlur={true}
                    validateOnChange={false}
                    enableReinitialize={true}
                >
                    {({ values, errors, touched, isSubmitting, submitCount, dirty }) => {
                        const hasErrors = submitCount > 0 && Object.keys(errors).length > 0;

                        return (
                            <Form noValidate>
                                <ScrollToError />
                                <div className="flex gap-8 items-start relative">
                                    {/* ── Sticky Side Nav ── */}
                                    <SectionNav />

                                    {/* ── Form Body ── */}
                                    <div className="flex-1 min-w-0 space-y-5">

                                        {/* Global error banner */}
                                        {hasErrors && (
                                            <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-sm animate-fade-in">
                                                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                                                <div>
                                                    <p className="font-semibold">Please fix the errors below before submitting.</p>
                                                    <p className="text-xs mt-0.5 text-rose-500">
                                                        {Object.keys(errors).length} field{Object.keys(errors).length !== 1 ? 's' : ''} need attention.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* ════ Section 1: Company Info ════ */}
                                        <SectionCard id="sec-company" icon={Building2} title="Company Information" subtitle="Core identity and type" accentColor="violet" defaultOpen={true}>
                                            <TextInput name="company_name" label="Company Name" required placeholder="e.g. Aramco Services" />
                                            <CompanyCodeInput
                                                name="company_code"
                                                placeholder="e.g. ARAMCO_001"
                                                hint="Uppercase letters, digits, underscores and hyphens only"
                                            />
                                            <SelectInput name="company_type" label="Company Type" required options={COMPANY_TYPES} placeholder="— Select company type —" />
                                            <SelectInput name="status" label="Status" required options={STATUSES} />
                                        </SectionCard>

                                        {/* ════ Section 2: Primary Contact ════ */}
                                        <SectionCard id="sec-primary" icon={User} title="Primary Contact" subtitle="Main point of contact" accentColor="blue" defaultOpen={true}>
                                            <TextInput name="primary_contact_name" label="Contact Name" required placeholder="e.g. Ahmed Al-Rashid" />
                                            <TextInput name="primary_contact_designation" label="Designation" placeholder="e.g. Operations Manager" />
                                            <TextInput name="primary_contact_phone" label="Phone Number" required placeholder="+966 50 000 0000" />
                                            <TextInput name="primary_contact_email" label="Email Address" required placeholder="ahmed@company.com" type="email" />
                                        </SectionCard>

                                        {/* ════ Section 3: Secondary Contact ════ */}
                                        <SectionCard id="sec-secondary" icon={Users} title="Secondary Contact" subtitle="Backup contact (optional)" accentColor="indigo" defaultOpen={false}>
                                            <TextInput name="secondary_contact_name" label="Contact Name" placeholder="e.g. Sara Mohammed" />
                                            <TextInput name="secondary_contact_phone" label="Phone Number" placeholder="+966 55 000 0000" />
                                        </SectionCard>

                                        {/* ════ Section 4: Address ════ */}
                                        <SectionCard id="sec-address" icon={MapPin} title="Address Information" subtitle="Location and region details" accentColor="emerald" defaultOpen={false}>
                                            <div className="md:col-span-2">
                                                <TextAreaInput name="registered_address" label="Registered Address" required placeholder="Street address, PO Box…" rows={2} />
                                            </div>
                                            <TextInput name="city" label="City" required placeholder="e.g. Riyadh" />
                                            <TextInput name="country" label="Country" required placeholder="e.g. Saudi Arabia" />
                                        </SectionCard>

                                        {/* ════ Section 5: Legal ════ */}
                                        <SectionCard id="sec-legal" icon={FileText} title="Legal & Registration" subtitle="CR and tax information" accentColor="amber" defaultOpen={false}>
                                            <TextInput name="cr_number" label="CR Number" placeholder="e.g. 1010123456" hint="Commercial Registration Number" />
                                            <DateInput
                                                name="cr_expiry_date"
                                                label={`CR Expiry Date`}
                                                required={!!values.cr_number}
                                                min={today}
                                            />
                                            <TextInput name="vat_number" label="VAT / Tax Number" placeholder="e.g. 300000000000003" />
                                        </SectionCard>

                                        {/* ════ Section 6: Billing ════ */}
                                        <SectionCard id="sec-billing" icon={CreditCard} title="Billing & Commercial" subtitle="Invoicing, payment and currency" accentColor="rose" defaultOpen={false}>
                                            <TextInput name="billing_contact_name" label="Billing Contact Name" required placeholder="e.g. Finance Department" />
                                            <TextInput name="billing_email" label="Billing Email" required placeholder="billing@company.com" type="email" />
                                            <SelectInput name="payment_terms" label="Payment Terms" required options={PAYMENT_TERMS} />
                                            <SelectInput name="billing_model" label="Billing Model" required options={BILLING_MODELS} />
                                            <SelectInput name="currency" label="Currency" required options={CURRENCIES} />
                                            <TextInput name="credit_limit" label="Credit Limit" placeholder="0.00" type="number" hint="Must be zero or greater" />
                                        </SectionCard>

                                        {/* ════ Section 7: Operational ════ */}
                                        <SectionCard id="sec-ops" icon={Settings} title="Operational Information" subtitle="Headcount, sites and status" accentColor="teal" defaultOpen={false}>
                                            <TextInput name="declared_headcount" label="Declared Headcount" required placeholder="e.g. 500" type="number" />
                                            <TextInput
                                                name="account_manager"
                                                label={`Account Manager`}
                                                placeholder="Manager name"
                                            />
                                            <DateInput name="onboarded_date" label="Onboarded Date" required />
                                            <SitesMultiSelect sites={sites} />
                                        </SectionCard>

                                        {/* ════ Section 8: Compliance ════ */}
                                        <SectionCard id="sec-compliance" icon={Shield} title="Compliance" subtitle="Compliance tracking and audit" accentColor="orange" defaultOpen={false}>
                                            <div>
                                                <ToggleInput name="compliance_required" label="Compliance Required" hint="Toggle if periodic compliance reviews are mandatory" />
                                            </div>
                                            <DateInput
                                                name="last_review_date"
                                                label={`Last Review Date`}
                                                required={values.compliance_required}
                                            />
                                            {values.compliance_required && !values.last_review_date && touched.last_review_date && (
                                                <div className="md:col-span-2">
                                                    <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-medium">
                                                        <AlertCircle size={14} className="shrink-0" />
                                                        Last Review Date is required when compliance is enabled.
                                                    </div>
                                                </div>
                                            )}
                                        </SectionCard>

                                        {/* ════ Section 9: Custom Fields ════ */}
                                        <SectionCard id="sec-custom" icon={Settings} title="Custom Fields" subtitle="Dynamic attributes from configuration" accentColor="rose" defaultOpen={true}>
                                            <DynamicFormRenderer moduleName="company_onboarding" customFieldsPrefix="custom_data" />
                                        </SectionCard>

                                        {/* ── Footer Actions ── */}
                                        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm px-6 py-4">
                                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                                                <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1.5">
                                                    <Info size={12} /> System fields (ID, timestamps) are managed automatically.
                                                </p>
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate('/client/companies')}
                                                        disabled={isSubmitting}
                                                        className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 transition-all"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        id="create-company-submit-btn"
                                                        type="submit"
                                                        disabled={isSubmitting || (isEditMode && !dirty)}
                                                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 active:bg-violet-700 text-white text-sm font-bold shadow-lg shadow-violet-500/25 disabled:opacity-60 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98]"
                                                    >
                                                        {isSubmitting ? (
                                                            <>
                                                                <Loader2 size={15} className="animate-spin" />
                                                                {isEditMode ? 'Saving…' : 'Creating…'}
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Check size={15} />
                                                                {isEditMode ? 'Save Changes' : 'Create Company'}
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                    </div>{/* end form body */}
                                </div>
                            </Form>
                        );
                    }}
                </Formik>
            </div>
        </div>
    );
}

export default CompanyFormPage;
