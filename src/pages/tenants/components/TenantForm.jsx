import React, { memo, useState, useEffect, useMemo, useRef } from 'react';
import { AlertCircle } from 'lucide-react';
import DropdownClassic from '../../../components/DropdownClassic';
import SingleDatePicker from '../../../components/SingleDatePicker';
import { fetchCompanies } from '../../../features/companies/companyAPI';
import { getCamps } from '../../../features/camps/campAPI';
import { useToast } from '../../../context/ToastContext';
import axiosInstance from '../../../services/axiosInstance';
import { fetchContracts } from '../../../features/contracts/contractAPI';
import AvatarUpload from '../../../components/upload/AvatarUpload';

const labelCls = "block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5";
const inputCls = "form-input w-full";

const genderOptions = [
    { id: 'Male', value: 'Male' },
    { id: 'Female', value: 'Female' },
    { id: 'Other', value: 'Other' },
];

const nationalityOptions = [
    { id: 'Emirati', value: 'Emirati' },
    { id: 'Indian', value: 'Indian' },
    { id: 'Pakistani', value: 'Pakistani' },
    { id: 'Egyptian', value: 'Egyptian' },
    { id: 'Filipino', value: 'Filipino' },
    { id: 'Nepalese', value: 'Nepalese' },
    { id: 'Sri Lankan', value: 'Sri Lankan' },
    { id: 'Bangladeshi', value: 'Bangladeshi' },
    { id: 'Other', value: 'Other' },
];

const TenantForm = memo(({ form, setForm, onSubmit, onCancel, isEdit, error, onDirtyChange }) => {
    const toast = useToast();
    const [committed, setCommitted] = useState(false);
    const [companiesLocal, setCompaniesLocal] = useState([]);
    const [campsLocal, setCampsLocal] = useState([]);
    const [contractsLocal, setContractsLocal] = useState([]);
    const [isOtherNationality, setIsOtherNationality] = useState(false);
    const [otherNationalityVal, setOtherNationalityVal] = useState('');
    const [countryStatesLocal, setCountryStatesLocal] = useState([]);
    const [loadingStates, setLoadingStates] = useState(false);

    useEffect(() => {
        const fetchCompaniesData = async () => {
            try {
                const res = await fetchCompanies({ limit: 100 });
                const companiesData = res?.items || res?.data?.data || res?.data || [];
                setCompaniesLocal(Array.isArray(companiesData) ? companiesData : []);
            } catch (err) { console.error(err); }
        };
        const fetchCampsData = async () => {
            try {
                const res = await getCamps();
                const campsData = res?.data?.items || res?.items || (Array.isArray(res) ? res : (res?.data || []));
                setCampsLocal(campsData);
            } catch (err) { console.error(err); }
        };
        fetchCompaniesData();
        fetchCampsData();
    }, []);

    // Load contracts dynamically when selected company changes
    useEffect(() => {
        const companyId = form.company_id;
        if (companyId) {
            fetchContracts({ company_id: companyId, limit: 100 })
                .then(res => {
                    const list = res?.items || res?.data?.data || res?.data || res || [];
                    setContractsLocal(list);
                })
                .catch(err => console.error(err));
        } else {
            setContractsLocal([]);
            if (form.contract_id) {
                setForm(prev => ({ ...prev, contract_id: '' }));
            }
        }
    }, [form.company_id, setForm]);

    // Split name on edit if first_name/last_name are missing
    useEffect(() => {
        if (isEdit && form) {
            if (!form.first_name && form.name) {
                const parts = form.name.trim().split(/\s+/);
                const first = parts[0] || '';
                const last = parts.slice(1).join(' ') || '';
                setForm(prev => ({
                    ...prev,
                    first_name: first,
                    last_name: last
                }));
            }
        }
    }, [isEdit, form?.name, setForm]);

    const initialFormRef = useRef(null);
    useEffect(() => {
        if (!initialFormRef.current) {
            // Wait for name split to complete before capturing initial state
            if (isEdit && !form.first_name && form.name) return;
            initialFormRef.current = JSON.stringify(form);
        }
    }, [form, isEdit]);

    const isDirty = initialFormRef.current ? initialFormRef.current !== JSON.stringify(form) : false;

    useEffect(() => {
        if (onDirtyChange) {
            onDirtyChange(isDirty);
        }
    }, [isDirty, onDirtyChange]);

    // Check if current form nationality is in preset list
    const presetValues = useMemo(() => nationalityOptions.map(o => o.value), []);
    
    useEffect(() => {
        if (form.nationality) {
            if (presetValues.includes(form.nationality)) {
                setIsOtherNationality(false);
            } else {
                setIsOtherNationality(true);
                setOtherNationalityVal(form.nationality);
            }
        }
    }, [form.nationality, presetValues]);

    const handleNationalityChange = (val) => {
        if (val === 'Other') {
            setIsOtherNationality(true);
            setForm(prev => ({ ...prev, nationality: otherNationalityVal || 'Other' }));
        } else {
            setIsOtherNationality(false);
            setForm(prev => ({ ...prev, nationality: val }));
        }
    };

    const handleOtherNationalityChange = (val) => {
        setOtherNationalityVal(val);
        setForm(prev => ({ ...prev, nationality: val }));
    };

    useEffect(() => {
        if (!form.nationality || form.nationality === 'Other') {
            setCountryStatesLocal([]);
            return;
        }

        const fetchStates = async () => {
            setLoadingStates(true);
            try {
                const response = await axiosInstance.get(`/country-states`, {
                    params: { nationality_name: form.nationality }
                });
                const data = response.data;
                const items = Array.isArray(data) ? data : (data?.items || data?.data || []);
                setCountryStatesLocal(items);
            } catch (err) {
                console.error('Failed to fetch country states:', err);
            } finally {
                setLoadingStates(false);
            }
        };
        fetchStates();
    }, [form.nationality]);

    const stateOptions = useMemo(() => {
        const baseOptions = [{ id: '', value: 'Select Country State' }];
        const fetchedOptions = countryStatesLocal.map(c => ({
            id: c.country_state_name,
            value: c.country_state_name
        }));
        if (form.country_state && !fetchedOptions.some(o => o.id === form.country_state)) {
            fetchedOptions.push({ id: form.country_state, value: form.country_state });
        }
        return [...baseOptions, ...fetchedOptions];
    }, [countryStatesLocal, form.country_state]);

    const companyOptions = useMemo(() => [
        { id: '', value: 'No Company (Unassigned)' },
        ...companiesLocal.map((comp) => ({ id: comp.id || comp._id, value: comp.company_name || comp.alias || comp.name }))
    ], [companiesLocal]);

    const campOptions = useMemo(() => [
        { id: '', value: 'Select Camp' },
        ...campsLocal.map((c) => ({ id: c.id || c._id, value: c.camp_name || c.name || '' }))
    ], [campsLocal]);

    const contractOptions = useMemo(() => [
        { id: '', value: 'No Contract (Unassigned)' },
        ...contractsLocal.map((c) => ({ id: c.id || c._id, value: `${c.contractName || c.contract_name} (${c.contractNumber || c.contract_number})` }))
    ], [contractsLocal]);

    return (
        <div className="px-5 py-4 max-h-[75vh] overflow-y-auto custom-scrollbar">
            <div className="space-y-4">

                {error && (
                    <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 flex items-start gap-2.5 text-red-600 dark:text-red-400 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle size={16} className="shrink-0 mt-0.5" />
                        <span className="text-xs font-bold leading-tight uppercase tracking-tight">
                            {typeof error === 'string' ? error : 'Failed to perform operation'}
                        </span>
                    </div>
                )}

                {/* ── Profile Photo ── */}
                <div className="flex flex-col items-center py-2">
                    <label className={`${labelCls} mb-3 self-start`}>Profile Photo</label>
                    <AvatarUpload
                        key={form?.id || form?._id || 'tenant-new'}
                        currentAvatar={form.user_image || null}
                        entityType="tenant"
                        entityId={form?.id || form?._id}
                        entityName={form.name || form.first_name || 'Tenant'}
                        onSuccess={(url) => setForm(prev => ({ ...prev, user_image: url }))}
                        committed={committed}
                        size={88}
                    />
                    {!(form?.id || form?._id) && (
                        <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500 text-center">
                            Photo will be saved after the tenant is added.
                        </p>
                    )}
                </div>

                {/* ── Employee ID ── */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Employee ID (Optional)</label>
                        <input
                            type="text"
                            maxLength={50}
                            value={form.employee_id || ''}
                            onChange={e => setForm({ ...form, employee_id: e.target.value })}
                            className={inputCls}
                            placeholder="e.g. EMP001 (Auto-generated if empty)"
                        />
                    </div>
                </div>

                {/* ── First Name & Last Name ── */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>First Name *</label>
                        <input
                            type="text"
                            maxLength={25}
                            value={form.first_name || ''}
                            onChange={e => setForm({ ...form, first_name: e.target.value })}
                            className={inputCls}
                            placeholder="First name"
                        />
                    </div>
                    <div>
                        <label className={labelCls}>Last Name *</label>
                        <input
                            type="text"
                            maxLength={25}
                            value={form.last_name || ''}
                            onChange={e => setForm({ ...form, last_name: e.target.value })}
                            className={inputCls}
                            placeholder="Last name"
                        />
                    </div>
                </div>

                {/* ── Email & Phone ── */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Phone *</label>
                        <input
                            type="text"
                            value={form.phone || ''}
                            onChange={e => setForm({ ...form, phone: e.target.value })}
                            className={inputCls}
                            placeholder="+971..."
                        />
                    </div>
                    <div>
                        <label className={labelCls}>Email *</label>
                        <input
                            type="email"
                            value={form.email || ''}
                            onChange={e => setForm({ ...form, email: e.target.value })}
                            className={inputCls}
                            placeholder="email@example.com"
                        />
                    </div>
                </div>

                {/* ── Nationality & Country State ── */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Nationality *</label>
                        <DropdownClassic
                            options={nationalityOptions}
                            selected={isOtherNationality ? 'Other' : (form.nationality || '')}
                            setSelected={(val) => {
                                handleNationalityChange(val);
                                setForm(prev => ({ ...prev, country_state: '' }));
                            }}
                        />
                        {isOtherNationality && (
                            <input
                                type="text"
                                value={otherNationalityVal}
                                onChange={e => handleOtherNationalityChange(e.target.value)}
                                className={`${inputCls} mt-2`}
                                placeholder="Enter nationality"
                            />
                        )}
                    </div>
                    <div>
                        <label className={labelCls}>Country State</label>
                        <DropdownClassic
                            options={stateOptions}
                            selected={form.country_state || ''}
                            setSelected={(val) => setForm({ ...form, country_state: val })}
                            disabled={!form.nationality || form.nationality === 'Other' || loadingStates}
                            placeholder={!form.nationality ? "Select Nationality First" : (loadingStates ? "Loading..." : "Select Country State")}
                        />
                    </div>
                </div>

                {/* ── Gender & Date of Birth ── */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Gender *</label>
                        <DropdownClassic
                            options={genderOptions}
                            selected={form.gender || ''}
                            setSelected={(val) => setForm({ ...form, gender: val })}
                        />
                    </div>
                    <div>
                        <label className={labelCls}>Date Of Birth *</label>
                        <SingleDatePicker
                            date={form.dob ? form.dob.split('T')[0] : ''}
                            setDate={(val) => setForm({ ...form, dob: val })}
                            placeholder="Select date of birth"
                            className="w-full"
                            side="top"
                            maxDate={(() => {
                                const d = new Date();
                                d.setFullYear(d.getFullYear() - 18);
                                return d.toISOString().split('T')[0];
                            })()}
                        />
                    </div>
                </div>

                {/* ── Camp ── */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Camp *</label>
                        <DropdownClassic
                            options={campOptions}
                            selected={campOptions.find(o => o.value === form.camp_id || o.id === form.camp_id)?.id || form.camp_id || ''}
                            setSelected={(id) => setForm({ ...form, camp_id: id })}
                            disabled={isEdit && (form.allocation_status === true || form.allocated === true)}
                        />
                        {isEdit && (form.allocation_status === true || form.allocated === true) && (
                            <span className="text-[10px] text-amber-600 dark:text-amber-500 font-medium mt-1 block">
                                Camp reassignment is locked while the tenant is allocated.
                            </span>
                        )}
                    </div>
                </div>

                {/* ── Company & Contract ── */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Company (Optional)</label>
                        <DropdownClassic
                            options={companyOptions}
                            selected={companyOptions.find(o => o.value === form.company_id || o.id === form.company_id)?.id || form.company_id || ''}
                            setSelected={(id) => {
                                setForm(prev => ({ ...prev, company_id: id, contract_id: '' }));
                            }}
                        />
                    </div>
                    {form.company_id ? (
                        <div>
                            <label className={labelCls}>Contract (Optional)</label>
                            <DropdownClassic
                                options={contractOptions}
                                selected={contractOptions.find(o => o.value === form.contract_id || o.id === form.contract_id)?.id || form.contract_id || ''}
                                setSelected={(id) => setForm(prev => ({ ...prev, contract_id: id }))}
                            />
                        </div>
                    ) : (
                        <div></div>
                    )}
                </div>

                {/* ── Emergency Contact Name & Phone ── */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Emergency Contact Name *</label>
                        <input
                            type="text"
                            maxLength={50}
                            value={form.emergency_contact_name || ''}
                            onChange={e => setForm({ ...form, emergency_contact_name: e.target.value })}
                            className={inputCls}
                            placeholder="Contact full name"
                        />
                    </div>
                    <div>
                        <label className={labelCls}>Emergency Contact Phone *</label>
                        <input
                            type="text"
                            value={form.emergency_contact_phone || ''}
                            onChange={e => setForm({ ...form, emergency_contact_phone: e.target.value })}
                            className={inputCls}
                            placeholder="+971..."
                        />
                    </div>
                </div>

            </div>

            <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                <button
                    onClick={onCancel}
                    className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                >
                    Cancel
                </button>

                <button 
                    onClick={(e) => { setCommitted(true); if(onSubmit) onSubmit(e); }} 
                    disabled={isEdit && !isDirty}
                    className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-all duration-200 shadow-sm active:scale-95 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isEdit ? 'Update Tenant' : 'Add Tenant'}
                </button>
            </div>
        </div>
    );
});

TenantForm.displayName = 'TenantForm';

export default TenantForm;
