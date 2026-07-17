import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCompanyById, getCompanyTenants, getCompanyRooms } from '../../features/companies/companyThunk';
import { getContracts } from '../../features/contracts/contractThunk';
import { fetchImportJobs } from '../../features/tenantImport/tenantImportAPI';
import { fetchCustomFieldsDefinition } from '../../features/customFields/customFieldAPI';
import {
    Building2, ArrowLeft, Mail, Phone, MapPin, Users,
    Hash, BedDouble, UserCheck, ExternalLink,
    ChevronDown, CreditCard, Shield, Globe, FileText, Settings,
    Loader2, Calendar, History, AlertCircle
} from 'lucide-react';
import moment from 'moment';
import { ImportStatusBadge } from '../../components/ImportComponents';

function CompanyDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [activeTab, setActiveTab] = useState('overview');
    const [tenantPage, setTenantPage] = useState(1);
    const tenantLimit = 10;

    const { companies, currentCompany, companyTenants, companyTenantsTotal, companyTenantsStatus, companyRooms } = useSelector(s => s.companies);
    const { contracts } = useSelector(s => s.contracts);

    // Custom Fields schema definitions state (to match keys with labels)
    const [customFieldSchema, setCustomFieldSchema] = useState([]);
    const [importsHistory, setImportsHistory] = useState([]);
    const [importsLoading, setImportsLoading] = useState(false);

    // Prioritize the dedicated single-company state
    const company = (currentCompany && (currentCompany.id === id || currentCompany._id === id))
        ? currentCompany
        : companies.find(c => c.id === id || c._id === id);

    useEffect(() => {
        dispatch(getCompanyById(id));
        setTenantPage(1);
        dispatch(getCompanyTenants({ params: { page: 1, limit: tenantLimit, company_id: id } }));
        dispatch(getCompanyRooms({ params: { page: 1, limit: 100, company_id: id } }));
        dispatch(getContracts({ company_id: id }));
    }, [dispatch, id]);

    // Load custom fields schema definitions and import jobs
    useEffect(() => {
        fetchCustomFieldsDefinition('company_onboarding')
            .then(data => {
                if (data?.fields) {
                    setCustomFieldSchema(data.fields);
                }
            })
            .catch(err => console.error(err));

        setImportsLoading(true);
        fetchImportJobs()
            .then(data => {
                const list = data?.jobs || data?.items || data?.data || [];
                setImportsHistory(list);
            })
            .catch(err => console.error(err))
            .finally(() => setImportsLoading(false));
    }, [id]);

    const handleLoadMoreTenants = () => {
        const nextPage = tenantPage + 1;
        setTenantPage(nextPage);
        dispatch(getCompanyTenants({ company_id: id, params: { page: nextPage, limit: tenantLimit } }));
    };

    if (!company) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
                <Loader2 size={32} className="animate-spin text-violet-500" />
            </div>
        );
    }

    const infoItems = [
        { icon: Building2, label: 'Type', value: company.company_type || '—' },
        { icon: Hash, label: 'Code', value: company.code || company.company_code || '—' },
        { icon: Mail, label: 'Email', value: company.primary_contact_email || company.email || '—' },
        { icon: Phone, label: 'Phone', value: company.primary_contact_phone || company.phone || '—' },
        { icon: Users, label: 'Primary Contact', value: company.primary_contact_name || company.contactPerson || '—' },
        { icon: Globe, label: 'Country', value: company.country || '—' },
        { icon: MapPin, label: 'City', value: company.city || '—' },
        { icon: FileText, label: 'CR Number', value: company.cr_number || '—' },
        { icon: FileText, label: 'VAT Number', value: company.vat_number || '—' },
        { icon: CreditCard, label: 'Billing Model', value: company.billing_model || '—' },
        { icon: CreditCard, label: 'Currency', value: company.currency || '—' },
        { icon: Settings, label: 'Declared Headcount', value: company.declared_headcount || company.employeeCount || '—' },
        { icon: Shield, label: 'Compliance Required', value: company.compliance_required ? 'Yes' : 'No' },
    ];

    // Build map for dynamic custom field values display
    const customData = company.custom_data || {};
    const formattedCustomFields = customFieldSchema.map(field => {
        const val = customData[field.key];
        const displayVal = Array.isArray(val)
            ? val.join(', ')
            : typeof val === 'boolean'
                ? (val ? 'Yes' : 'No')
                : (val ?? '—');
        return {
            label: field.label,
            value: displayVal
        };
    }).filter(f => f.value !== '—');

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white py-6 md:py-8 px-4 transition-colors duration-200">
            <div className="max-w-6xl mx-auto bg-white/60 dark:bg-gray-800/40 backdrop-blur-md rounded-[2.5rem] border border-gray-200/80 dark:border-gray-700/60 shadow-lg shadow-violet-500/5 p-6 md:p-10">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-3 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:scale-105 transition-all group active:scale-95 shrink-0"
                            title="Back to Companies"
                        >
                            <ArrowLeft size={20} className="text-gray-500 dark:text-gray-400 group-hover:text-violet-600 transition-colors" />
                        </button>

                        <div className="flex items-center gap-5">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center shrink-0 shadow-lg shadow-violet-500/30">
                                <Building2 size={32} className="text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl md:text-3xl text-gray-900 dark:text-white font-black tracking-tight flex items-center gap-3">
                                    {company.name}
                                    <span className={`px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold rounded-md shadow-sm border ${
                                        company.status === 1 || company.status === true || company.status === 'Active' || company.status === '1'
                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                                            : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-600'
                                    }`}>
                                        {company.status}
                                    </span>
                                </h1>
                                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mt-1">
                                    {company.company_type || 'Client'}
                                    {company.alias && ` • ${company.alias}`}
                                </p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate(`/client/companies/edit/${company.id || company._id}`)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-xs font-bold transition-all shadow-md shadow-violet-500/25 self-start md:self-auto"
                    >
                        Edit Company
                    </button>
                </div>

                {/* Quick Summary Stats Row */}
                <div className="flex flex-wrap gap-4 mb-8 p-4 bg-white/50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700/50">
                    <div className="flex items-center gap-3 pr-6 border-r border-gray-200 dark:border-gray-700/60 last:border-0">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
                            <Calendar size={14} className="text-indigo-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Onboarded Date</p>
                            <p className="text-sm font-bold text-gray-900 dark:text-white leading-none">{company.createdAt ? moment(company.createdAt).format('DD MMM YYYY') : '—'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 pr-6 border-r border-gray-200 dark:border-gray-700/60 last:border-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                            <CreditCard size={14} className="text-emerald-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Currency</p>
                            <p className="text-sm font-bold text-gray-900 dark:text-white leading-none">{company.currency || '—'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 pr-6 border-r border-gray-200 dark:border-gray-700/60 last:border-0">
                        <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
                            <Building2 size={14} className="text-violet-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Billing Model</p>
                            <p className="text-sm font-bold text-gray-900 dark:text-white leading-none">{company.billing_model || '—'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 pr-6 border-r border-gray-200 dark:border-gray-700/60 last:border-0">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                            <Users size={14} className="text-blue-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Declared Headcount</p>
                            <p className="text-sm font-bold text-gray-900 dark:text-white leading-none">{company.declared_headcount || company.employeeCount || '—'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center">
                            <Shield size={14} className="text-rose-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Compliance Required</p>
                            <p className="text-sm font-bold text-gray-900 dark:text-white leading-none">{company.compliance_required ? 'Yes' : 'No'}</p>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-6 border-b border-gray-200 dark:border-gray-700/60 mb-8 overflow-x-auto no-scrollbar whitespace-nowrap">
                    {[
                        { id: 'overview', label: 'Overview' },
                        { id: 'contracts', label: 'Contracts' },
                        { id: 'custom_fields', label: 'Custom Fields' },
                        { id: 'tenants_rooms', label: 'Tenants & Rooms' },
                        { id: 'imports', label: 'Import History' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`pb-3 text-sm font-bold transition-all border-b-2 relative ${activeTab === tab.id
                                    ? 'text-violet-600 dark:text-violet-400 border-violet-600 dark:border-violet-400'
                                    : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="min-h-[300px]">
                    {activeTab === 'overview' && (
                        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50">
                                <Building2 size={18} className="text-violet-500" />
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Company Information</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-8">
                                {infoItems.map(({ icon, label, value }) => (
                                    <InfoItem key={label} icon={icon} label={label} value={value} />
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'contracts' && (
                        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-sm p-6">
                            <div className="flex items-center justify-between mb-6 border-b border-gray-100 dark:border-gray-700/50 pb-4">
                                <div className="flex items-center gap-2">
                                    <FileText size={18} className="text-violet-500" />
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Active Contracts</h2>
                                </div>
                                <button
                                    onClick={() => navigate('/client/contracts/create')}
                                    className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline bg-violet-50 dark:bg-violet-500/10 px-3 py-1.5 rounded-lg transition-all"
                                >
                                    + Add Contract
                                </button>
                            </div>
                            {contracts.length === 0 ? (
                                <p className="text-xs text-gray-400 text-center py-8">No contracts linked to this company yet.</p>
                            ) : (
                                <div className="overflow-x-auto border border-gray-100 dark:border-gray-700/40 rounded-xl">
                                    <table className="w-full text-xs text-left">
                                        <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-700/40">
                                            <tr>
                                                <th className="px-4 py-3 text-gray-500 uppercase tracking-wider font-semibold">Contract Number</th>
                                                <th className="px-4 py-3 text-gray-500 uppercase tracking-wider font-semibold">Name</th>
                                                <th className="px-4 py-3 text-gray-500 uppercase tracking-wider font-semibold">Billing Model</th>
                                                <th className="px-4 py-3 text-gray-500 uppercase tracking-wider font-semibold">Dates</th>
                                                <th className="px-4 py-3 text-gray-500 uppercase tracking-wider font-semibold">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700/20">
                                            {contracts.map(c => (
                                                <tr key={c.id} className="hover:bg-gray-50/30 dark:hover:bg-gray-850/20 transition-colors">
                                                    <td className="px-4 py-3 font-mono font-medium text-gray-800 dark:text-white">
                                                        {c.contractNumber}
                                                    </td>
                                                    <td className="px-4 py-3 font-bold text-gray-855 dark:text-gray-150">
                                                        <button onClick={() => navigate(`/client/contracts/${c.id}`)} className="hover:underline text-violet-600 dark:text-violet-600">
                                                            {c.contractName}
                                                        </button>
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{c.billingModel}</td>
                                                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{c.startDate} - {c.endDate}</td>
                                                    <td className="px-4 py-3">
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                                            {c.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'custom_fields' && (
                        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50">
                                <Settings size={18} className="text-violet-500" />
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Onboarding Metadata Custom Fields</h2>
                            </div>
                            {formattedCustomFields.length === 0 ? (
                                <p className="text-xs text-gray-400 text-center py-8">No custom onboarding values set.</p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {formattedCustomFields.map(f => (
                                        <div key={f.label} className="p-4 bg-white dark:bg-gray-800/40 border border-gray-200/50 dark:border-gray-700/30 rounded-2xl shadow-sm">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{f.label}</p>
                                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mt-1">{f.value}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'tenants_rooms' && (
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Assigned Tenants */}
                            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-sm overflow-hidden flex flex-col">
                                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-700/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center">
                                            <UserCheck size={16} className="text-violet-600 dark:text-violet-400" />
                                        </div>
                                        <h2 className="text-base font-bold text-gray-900 dark:text-white">Assigned Tenants</h2>
                                        <span className="text-xs font-black text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10 px-2.5 py-1 rounded-lg">{companyTenantsTotal}</span>
                                    </div>
                                    <button
                                        onClick={() => navigate(`/client/companies/tenants?company_id=${company.id || company._id}`)}
                                        className="text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 active:scale-95 group"
                                    >
                                        Manage <ExternalLink size={12} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    </button>
                                </div>
                                <div className="divide-y divide-gray-50/50 dark:divide-gray-700/30 max-h-[350px] overflow-y-auto custom-scrollbar flex-1 bg-white/50 dark:bg-gray-800/30">
                                    {companyTenants.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                                            <div className="w-12 h-12 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-3">
                                                <Users size={20} className="text-gray-400" />
                                            </div>
                                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">No tenants assigned yet</p>
                                        </div>
                                    ) : companyTenants.map(t => (
                                        <div key={t._id || t.id} className="flex items-center gap-4 px-6 py-4 hover:bg-white dark:hover:bg-gray-800/80 transition-colors group">
                                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                                                {(t.name || t.full_name || '?')[0].toUpperCase()}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold text-gray-900 dark:text-gray-105 truncate">{t.name || t.full_name}</p>
                                                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate mt-0.5">{t.email}</p>
                                            </div>
                                        </div>
                                    ))}
                                    {companyTenantsTotal > companyTenants.length && (
                                        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700/50 bg-gray-50/50 dark:bg-gray-800/50 sticky bottom-0 z-10 backdrop-blur-md">
                                            <button
                                                onClick={handleLoadMoreTenants}
                                                className="w-full text-xs font-bold text-violet-600 dark:text-violet-400 hover:text-white bg-violet-50 hover:bg-violet-600 dark:bg-violet-500/10 dark:hover:bg-violet-600 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                                disabled={companyTenantsStatus === 'loading'}
                                            >
                                                {companyTenantsStatus === 'loading' ? (
                                                    <Loader2 size={14} className="animate-spin" />
                                                ) : (
                                                    <>Load More <ChevronDown size={14} /></>
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Assigned Rooms */}
                            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-sm overflow-hidden flex flex-col">
                                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-700/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center">
                                            <BedDouble size={16} className="text-indigo-600 dark:text-indigo-400" />
                                        </div>
                                        <h2 className="text-base font-bold text-gray-900 dark:text-white">Assigned Rooms</h2>
                                        <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-1 rounded-lg">{companyRooms.length}</span>
                                    </div>
                                    <button
                                        onClick={() => navigate(`/client/companies/rooms?company_id=${company.id || company._id}`)}
                                        className="text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 active:scale-95 group"
                                    >
                                        Manage <ExternalLink size={12} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    </button>
                                </div>
                                <div className="divide-y divide-gray-50/50 dark:divide-gray-700/30 max-h-[350px] overflow-y-auto custom-scrollbar flex-1 bg-white/50 dark:bg-gray-800/30">
                                    {companyRooms.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                                            <div className="w-12 h-12 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-3">
                                                <BedDouble size={20} className="text-gray-400" />
                                            </div>
                                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">No rooms assigned yet</p>
                                        </div>
                                    ) : companyRooms.map(r => (
                                        <div
                                            key={r._id || r.id}
                                            className="flex items-center gap-4 px-6 py-4 cursor-pointer hover:bg-white dark:hover:bg-gray-800/80 transition-all group"
                                            onClick={() => navigate(`/client/rooms/${r._id || r.id}`, { state: { roomNumber: r.room_number, company_id: id } })}
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center shrink-0">
                                                <BedDouble size={18} className="text-indigo-500" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">Room {r.room_number || r._id}</p>
                                                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate mt-0.5">{r.room_type || 'Standard Room'}</p>
                                            </div>
                                            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-50 dark:bg-gray-700/50 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <ExternalLink size={14} className="text-gray-400 group-hover:text-indigo-500 transition-colors" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'imports' && (
                        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-white/50 dark:border-gray-700/50 shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50">
                                <History size={18} className="text-violet-500" />
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Bulk Import Runs</h2>
                            </div>
                            {importsLoading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 size={24} className="animate-spin text-violet-500" />
                                </div>
                            ) : importsHistory.length === 0 ? (
                                <p className="text-xs text-gray-400 text-center py-8">No bulk import logs found.</p>
                            ) : (
                                <div className="overflow-x-auto border border-gray-100 dark:border-gray-700/40 rounded-xl">
                                    <table className="w-full text-xs text-left">
                                        <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-700/40">
                                            <tr>
                                                <th className="px-4 py-3 text-gray-500 uppercase tracking-wider font-semibold">File Name</th>
                                                <th className="px-4 py-3 text-gray-500 uppercase tracking-wider font-semibold">Date</th>
                                                <th className="px-4 py-3 text-gray-500 uppercase tracking-wider font-semibold">Status</th>
                                                <th className="px-4 py-3 text-gray-500 uppercase tracking-wider font-semibold">Imported Rows</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {importsHistory.map(job => (
                                                <tr key={job._id || job.id} className="border-b border-gray-50 dark:border-gray-700/20 hover:bg-gray-50/30 dark:hover:bg-gray-850/20 transition-colors">
                                                    <td className="px-4 py-3 font-semibold text-gray-800 dark:text-gray-100 truncate max-w-xs">
                                                        {job.file_name}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-650 dark:text-gray-400">{new Date(job.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-4 py-3"><ImportStatusBadge status={job.status} /></td>
                                                    <td className="px-4 py-3 text-gray-650 dark:text-gray-350">{job.imported_rows}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}

// Helper component for Info items
function InfoItem({ icon: Icon, label, value, valueColor }) {
    return (
        <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-800/80 border border-gray-100 dark:border-gray-700 flex items-center justify-center shrink-0 mt-0.5">
                <Icon size={14} className="text-gray-400 dark:text-gray-500" />
            </div>
            <div>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
                <p className={`text-sm font-semibold ${valueColor || 'text-gray-800 dark:text-gray-200'} truncate`}>{value || '—'}</p>
            </div>
        </div>
    );
}

export default CompanyDetail;
