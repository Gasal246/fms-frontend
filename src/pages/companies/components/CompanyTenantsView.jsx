import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    getCompanyTenants,
    assignToCompanyThunk,
    unassignFromCompanyThunk,
    getCompanyAttendanceHistory,
} from '../../../features/companies/companyThunk';
import { fetchTenants } from '../../../features/tenants/tenantAPI';
import {
    User, CalendarDays, Loader2, Search, History,
    LogIn, LogOut, X, ChevronRight, CheckCircle2, XCircle, Home,
} from 'lucide-react';
import AssignTenantToRoomModal from './AssignTenantToRoomModal';
import SingleDatePicker from '../../../components/SingleDatePicker';
import { useToast } from '../../../context/ToastContext';

function CompanyTenantsView({ company, onClose }) {
    const dispatch = useDispatch();
    const toast = useToast();
    const {
        companyTenants, companyTenantsTotal, companyTenantsStatus,
        attendanceHistory, attendanceHistoryStatus,
    } = useSelector(s => s.companies);
    const [viewMode, setViewMode] = useState('history'); // 'history' | 'assign'
    const [searchQuery, setSearchQuery] = useState('');
    const [assignSearchQuery, setAssignSearchQuery] = useState('');
    const [page, setPage] = useState(1);
    const [selectedTenant, setSelectedTenant] = useState(null);
    const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [assignToRoomModalOpen, setAssignToRoomModalOpen] = useState(false);
    const limit = 10;

    // Unassign Confirmation Modal State
    const [tenantToUnassign, setTenantToUnassign] = useState(null);

    // Assign Mode States
    const [unassignedTenants, setUnassignedTenants] = useState([]);
    const [unassignedLoading, setUnassignedLoading] = useState(false);
    const [selectedUnassignedIds, setSelectedUnassignedIds] = useState([]);
    const [assigning, setAssigning] = useState(false);
    const [saveMsg, setSaveMsg] = useState('');

    // Load assigned tenants
    useEffect(() => {
        const t = setTimeout(() => {
            dispatch(getCompanyTenants({
                companyId: company.id,
                params: { page, limit, ...(searchQuery && { search: searchQuery }) },
            }));
        }, 300);
        return () => clearTimeout(t);
    }, [dispatch, company.id, page, searchQuery]);

    // Load attendance when tenant or date changes
    useEffect(() => {
        if (selectedTenant && viewMode === 'history') {
            dispatch(getCompanyAttendanceHistory({
                user_id: selectedTenant._id || selectedTenant.id,
                user_type: 'tenant',
                date: selectedDate,
            }));
        }
    }, [dispatch, selectedTenant, selectedDate, viewMode]);

    const loadUnassignedTenants = useCallback(async () => {
        setUnassignedLoading(true);
        try {
            const res = await fetchTenants({ company_id: 'null', limit: 500 });
            let items = [];
            if (res?.tenants && Array.isArray(res.tenants)) items = res.tenants;
            else if (Array.isArray(res)) items = res;
            else if (res?.data && Array.isArray(res.data)) items = res.data;
            else if (res?.items && Array.isArray(res.items)) items = res.items;

            // Filter out already assigned tenants
            items = items.filter(t => {
                let hasCompany = false;
                if (t.company_id) {
                    if (typeof t.company_id === 'object') {
                        const cid = t.company_id._id || t.company_id.id;
                        hasCompany = !!(cid && cid !== 'null' && cid !== 'undefined');
                    } else if (typeof t.company_id === 'string') {
                        hasCompany = t.company_id !== 'null' && t.company_id !== 'undefined' && t.company_id.trim() !== '';
                    } else {
                        hasCompany = true;
                    }
                }
                return !hasCompany && !companyTenants.some(ct => (ct._id || ct.id) === (t._id || t.id));
            });

            setUnassignedTenants(items);
        } catch (error) {
            console.error('Failed to load unassigned tenants', error);
        } finally {
            setUnassignedLoading(false);
        }
    }, [companyTenants]);

    useEffect(() => {
        if (viewMode === 'assign') loadUnassignedTenants();
    }, [viewMode, loadUnassignedTenants]);

    // Sync selectedTenant with live updates from companyTenants
    useEffect(() => {
        if (selectedTenant && companyTenants.length > 0) {
            const liveTenant = companyTenants.find(t => (t._id || t.id) === (selectedTenant._id || selectedTenant.id));
            if (liveTenant && JSON.stringify(liveTenant) !== JSON.stringify(selectedTenant)) {
                setSelectedTenant(liveTenant);
            }
        }
    }, [companyTenants, selectedTenant]);

    const handleViewHistory = (tenant) => {
        setSelectedTenant(tenant);
        dispatch(getCompanyAttendanceHistory({
            user_id: tenant._id || tenant.id,
            user_type: 'tenant',
            date: selectedDate,
        }));
    };

    const handleUnassignClick = (tenant) => {
        setTenantToUnassign(tenant);
    };

    const confirmUnassign = async () => {
        if (!tenantToUnassign) return;
        try {
            const tenantId = tenantToUnassign._id || tenantToUnassign.id;
            await dispatch(unassignFromCompanyThunk({ companyId: company.id, data: { tenant_ids: [tenantId] } })).unwrap();
            if ((selectedTenant?._id || selectedTenant?.id) === tenantId) setSelectedTenant(null);
            dispatch(getCompanyTenants({ companyId: company.id, params: { page, limit, ...(searchQuery && { search: searchQuery }) } }));
            toast.success('Tenant unassigned successfully');
        } catch (e) {
            console.error('Failed to unassign tenant', e);
            toast.error(e?.message || e || 'Failed to unassign tenant');
        } finally {
            setTenantToUnassign(null);
        }
    };

    const handleAssignSave = async () => {
        if (selectedUnassignedIds.length === 0) return;
        setAssigning(true);
        setSaveMsg('');
        try {
            await dispatch(assignToCompanyThunk({ companyId: company.id, data: { tenant_ids: selectedUnassignedIds } })).unwrap();
            toast.success(`${selectedUnassignedIds.length} tenant(s) assigned successfully.`);
            setSelectedUnassignedIds([]);
            dispatch(getCompanyTenants({ companyId: company.id, params: { page, limit } }));

            setTimeout(() => {
                setViewMode('history');
            }, 1200);
        } catch (e) {
            toast.error(e?.message || e || 'Failed to assign tenants.');
        } finally {
            setAssigning(false);
        }
    };

    const formatDateTime = (d) => {
        if (!d) return '—';
        const dateObj = new Date(d);
        if (dateObj.toString() === 'Invalid Date') return String(d);
        return dateObj.toLocaleString('en-US', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit', hour12: true,
        });
    };

    const totalPages = Math.ceil(companyTenantsTotal / limit);

    return (
        <div className="flex flex-col flex-1 min-h-0">
            {/* Header / Tabs */}
            <div className="px-5 pt-4 pb-2 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center gap-4 flex-wrap">
                <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                    <button
                        onClick={() => setViewMode('history')}
                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${viewMode === 'history' ? 'bg-white dark:bg-gray-700 text-violet-600 dark:text-violet-400 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                    >
                        Attendance History
                    </button>
                    <button
                        onClick={() => setViewMode('assign')}
                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${viewMode === 'assign' ? 'bg-white dark:bg-gray-700 text-violet-600 dark:text-violet-400 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                    >
                        Assign Tenants
                    </button>
                </div>
                {viewMode === 'history' && (
                    <div className="flex items-center gap-2">
                        <SingleDatePicker
                            date={selectedDate}
                            setDate={setSelectedDate}
                            maxDate={new Date().toISOString().split('T')[0]}
                        />
                    </div>
                )}
            </div>


            <div className="flex flex-col md:flex-row flex-1 min-h-0 md:divide-x divide-gray-100 dark:divide-gray-700 overflow-y-auto md:overflow-y-hidden">
                {/* Left: Tenant List */}
                <div className="w-full md:w-64 flex-shrink-0 h-64 md:h-auto overflow-y-auto px-3 py-3 space-y-1 relative border-b md:border-b-0 border-gray-100 dark:border-gray-700 flex flex-col">
                    {/* Assigned Tenant Search Bar */}
                    <div className="mb-3 px-1">
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                id="company-tenant-search"
                                type="text"
                                placeholder="Search assigned tenants…"
                                value={searchQuery}
                                onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
                                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                            />
                        </div>
                        <div className="text-xs font-medium text-gray-400 mt-2 ml-1">{companyTenantsTotal} assigned</div>
                    </div>
                    {companyTenantsStatus === 'loading' && companyTenants.length === 0 ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 size={20} className="animate-spin text-violet-500" />
                        </div>
                    ) : companyTenants.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                            <User size={28} className="mb-2 opacity-40" />
                            <p className="text-sm">No tenants found</p>
                        </div>
                    ) : (
                        <>
                            {companyTenantsStatus === 'loading' && (
                                <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 flex justify-center z-10 pt-10">
                                    <Loader2 size={24} className="animate-spin text-violet-500" />
                                </div>
                            )}
                            {companyTenants.map(t => (
                                <div
                                    key={t._id || t.id}
                                    onClick={() => handleViewHistory(t)}
                                    className={`w-full text-left px-3 py-2.5 rounded-xl transition-all group flex items-start justify-between cursor-pointer ${(selectedTenant?._id || selectedTenant?.id) === (t._id || t.id)
                                        ? 'bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/30'
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-700/30 border border-transparent'
                                        }`}
                                >
                                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                            {(t.name || t.full_name || '?')[0].toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{t.name || t.full_name}</div>
                                            <div className="text-xs text-gray-400 truncate">{t.email || t.phone || ''}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleUnassignClick(t); }}
                                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0"
                                        title="Unassign Tenant"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                        </>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
                            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="text-xs text-gray-500 hover:text-violet-500 disabled:opacity-30">← Prev</button>
                            <span className="text-xs text-gray-400">{page}/{totalPages}</span>
                            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="text-xs text-gray-500 hover:text-violet-500 disabled:opacity-30">Next →</button>
                        </div>
                    )}
                </div>

                {/* Right: Panel */}
                <div className="flex-1 overflow-y-auto px-4 md:px-5 py-4">
                    {viewMode === 'history' ? (
                        !selectedTenant ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-300 dark:text-gray-600">
                                <History size={36} className="mb-3" />
                                <p className="text-sm">Select a tenant to view their attendance history</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {/* Tenant Header */}
                                <div className="flex items-center justify-between flex-wrap gap-3">
                                    <div className="flex items-center gap-4">
                                        <div>
                                            <h4 className="font-semibold text-gray-800 dark:text-gray-100">
                                                {selectedTenant.name || selectedTenant.full_name}
                                            </h4>
                                            <p className="text-xs text-gray-400">{selectedTenant.email}</p>
                                        </div>
                                        {(selectedTenant.allocation_status === 'yes' || selectedTenant.allocation_status === true || selectedTenant.allocated === true) ? (
                                            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5 border border-emerald-100 dark:border-emerald-500/20">
                                                <CheckCircle2 size={14} /> Room Assigned
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs font-bold flex items-center gap-1.5 border border-gray-200 dark:border-gray-700">
                                                <Home size={14} /> Unassigned
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs font-medium text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                                        {new Date(selectedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                                    </span>
                                </div>

                                {/* Attendance Table */}
                                {attendanceHistoryStatus === 'loading' ? (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 size={20} className="animate-spin text-violet-500" />
                                    </div>
                                ) : attendanceHistory.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                                        <History size={28} className="mb-2 opacity-40" />
                                        <p className="text-sm">No attendance records for this date</p>
                                        <p className="text-xs mt-1 text-gray-300 dark:text-gray-600">Try selecting a different date</p>
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-gray-100 dark:border-gray-700 overflow-x-auto">
                                        <table className="w-full text-sm min-w-[500px]">
                                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                                <tr>
                                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Check-In</th>
                                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Check-Out</th>
                                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Notes</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {attendanceHistory.map((h, i) => {
                                                    const isPresent = h.status === 'present' || h.check_in || h.checkIn || h.check_in_time;
                                                    return (
                                                        <tr key={h._id || i} className="border-t border-gray-50 dark:border-gray-700/50 hover:bg-gray-50/50 dark:hover:bg-gray-700/20 transition-colors">
                                                            <td className="px-4 py-3">
                                                                {isPresent ? (
                                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold border border-emerald-100 dark:border-emerald-500/20">
                                                                        <CheckCircle2 size={11} /> Present
                                                                    </span>
                                                                ) : (
                                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400 text-xs font-semibold border border-red-100 dark:border-red-500/20">
                                                                        <XCircle size={11} /> Absent
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                {(h.check_in || h.check_in_time || h.checkIn) ? (
                                                                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                                                                        <LogIn size={12} />
                                                                        <span className="text-xs">{formatDateTime(h.check_in || h.check_in_time || h.checkIn)}</span>
                                                                    </div>
                                                                ) : <span className="text-xs text-gray-400">—</span>}
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                {(h.check_out || h.check_out_time || h.checkOut) ? (
                                                                    <div className="flex items-center gap-1.5 text-red-500 dark:text-red-400">
                                                                        <LogOut size={12} />
                                                                        <span className="text-xs">{formatDateTime(h.check_out || h.check_out_time || h.checkOut)}</span>
                                                                    </div>
                                                                ) : (
                                                                    isPresent
                                                                        ? <span className="text-xs text-amber-500 font-medium">Still checked in</span>
                                                                        : <span className="text-xs text-gray-400">—</span>
                                                                )}
                                                            </td>
                                                            <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                                                                {h.notes || h.is_manual ? (
                                                                    <div>
                                                                        {h.notes && <span>{h.notes}</span>}
                                                                        {h.is_manual && <span className="ml-1 text-[10px] bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded font-medium">Manual</span>}
                                                                    </div>
                                                                ) : '—'}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )
                    ) : (
                        /* Assign Mode */
                        <div className="flex flex-col h-full">
                            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-2">Assign New Tenants</h3>
                            <div className="relative w-full mb-4">
                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search new tenants..."
                                    value={assignSearchQuery}
                                    onChange={e => setAssignSearchQuery(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                                />
                            </div>

                            {saveMsg && (
                                <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-sm font-medium">
                                    {saveMsg}
                                </div>
                            )}

                            <div className="flex-1 overflow-y-auto space-y-2 pr-2 relative">
                                {unassignedLoading && unassignedTenants.length === 0 ? (
                                    <div className="flex items-center gap-2 text-sm text-gray-400 py-4 justify-center">
                                        <Loader2 size={16} className="animate-spin" /> Loading unassigned tenants...
                                    </div>
                                ) : unassignedTenants.length === 0 ? (
                                    <p className="text-sm text-gray-400 dark:text-gray-500 italic text-center py-8">
                                        No unassigned tenants available.
                                    </p>
                                ) : (
                                    <>
                                        {unassignedLoading && (
                                            <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 flex justify-center z-10 pt-10 rounded-xl">
                                                <Loader2 size={24} className="animate-spin text-violet-500" />
                                            </div>
                                        )}
                                        {unassignedTenants
                                            .filter(tenant => {
                                                if (!assignSearchQuery) return true;
                                                const searchLower = (assignSearchQuery || '').toLowerCase();
                                                return (tenant.name || tenant.full_name || '').toLowerCase().includes(searchLower) ||
                                                       (tenant.email || '').toLowerCase().includes(searchLower);
                                            })
                                            .map(tenant => {
                                            const tId = tenant.id || tenant._id;
                                            const isSelected = selectedUnassignedIds.includes(tId);
                                            return (
                                                <label
                                                    key={tId}
                                                    htmlFor={`tenant-check-${tId}`}
                                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition-all ${isSelected
                                                        ? 'border-violet-300 dark:border-violet-500/40 bg-violet-50 dark:bg-violet-500/10'
                                                        : 'border-gray-100 dark:border-gray-700 hover:border-violet-200 dark:hover:border-violet-500/30 bg-white dark:bg-gray-800'
                                                        }`}
                                                >
                                                    <input
                                                        id={`tenant-check-${tId}`}
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() => setSelectedUnassignedIds(prev =>
                                                            prev.includes(tId) ? prev.filter(x => x !== tId) : [...prev, tId]
                                                        )}
                                                        className="form-checkbox shrink-0"
                                                    />
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                                            {(tenant.name || tenant.full_name || '?')[0].toUpperCase()}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-200 block truncate">
                                                                {tenant.name || tenant.full_name}
                                                            </span>
                                                            <span className="text-xs text-gray-400 block truncate">{tenant.email}</span>
                                                        </div>
                                                    </div>
                                                </label>
                                            );
                                        })}
                                    </>
                                )}
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                                <button
                                    onClick={handleAssignSave}
                                    disabled={assigning || selectedUnassignedIds.length === 0}
                                    className="btn bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 disabled:opacity-60 inline-flex items-center gap-2"
                                >
                                    {assigning ? <Loader2 size={14} className="animate-spin" /> : <ChevronRight size={14} />}
                                    {assigning ? 'Assigning...' : `Assign Selected (${selectedUnassignedIds.length})`}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                <button onClick={onClose} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                    Close
                </button>
            </div>

            {/* Assign to Room Modal */}
            <AssignTenantToRoomModal
                isOpen={assignToRoomModalOpen}
                setIsOpen={setAssignToRoomModalOpen}
                tenant={selectedTenant}
                company={company}
                onAssignmentSuccess={() => {
                    // Refresh data
                    dispatch(getCompanyTenants({ companyId: company.id, params: { page, limit, search: searchQuery } }));
                    // Optimistic update for live UI feedback
                    setSelectedTenant(prev => prev ? { ...prev, allocation_status: true } : prev);
                }}
            />

            {/* Unassign Confirmation Modal */}
            {tenantToUnassign && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 w-full max-w-sm p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-500/10 flex items-center justify-center mb-4">
                                <XCircle size={24} className="text-red-500" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Remove Tenant?</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                                Are you sure you want to remove <span className="font-semibold text-gray-800 dark:text-gray-200">{tenantToUnassign.name || tenantToUnassign.full_name}</span> from this company? They will be unassigned from any rooms associated with this company as well.
                            </p>
                            <div className="flex w-full gap-3">
                                <button
                                    onClick={() => setTenantToUnassign(null)}
                                    className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-medium text-sm hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmUnassign}
                                    className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium text-sm transition-colors shadow-lg shadow-red-500/25"
                                >
                                    Yes, Remove
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CompanyTenantsView;
