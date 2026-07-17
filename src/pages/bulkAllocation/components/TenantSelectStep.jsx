import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Loader2, ChevronRight, ShieldAlert, Users, Search, Trash2, BedDouble,
    SlidersHorizontal, ChevronUp, ChevronDown, Eye
} from 'lucide-react';
import PaginationClassic from '../../../components/PaginationClassic';
import DropdownClassic from '../../../components/DropdownClassic';

export default function TenantSelectStep({
    // navigation
    onBack,
    onNext,
    onCancel,
    // data
    loadingTenants,
    filteredTenants,
    paginatedTenants,
    tenantPage, setTenantPage,
    tenantLimit,
    tenantSearchQuery, setTenantSearchQuery,
    selectedTenants, setSelectedTenants,
    handleTenantToggle,
    handleSelectAllTenants,
    totalAvailableBeds,
    targetCompany,
    selectedRooms,
    checkRoomTypeMismatch,
    camps,
    tenantFilterSiteId, setTenantFilterSiteId,
    tenantFilterStatus, setTenantFilterStatus,
    tenantFilterCompanyId, setTenantFilterCompanyId,
    companies,
    onViewTenantDetail,
}) {
    const navigate = useNavigate();
    const [showFilters, setShowFilters] = useState(false);
    const [showOnlySelectedTenants, setShowOnlySelectedTenants] = useState(false);

    const localFilteredTenants = useMemo(() => {
        if (!showOnlySelectedTenants) return filteredTenants;
        return filteredTenants.filter(t => selectedTenants.some(x => (x.id || x._id) === (t.id || t._id)));
    }, [filteredTenants, showOnlySelectedTenants, selectedTenants]);

    const localPaginatedTenants = useMemo(() => {
        return localFilteredTenants.slice((tenantPage - 1) * tenantLimit, tenantPage * tenantLimit);
    }, [localFilteredTenants, tenantPage, tenantLimit]);

    return (
        <div className="w-1/3 h-full px-2 flex flex-col min-h-0">
            {/* Step header + nav */}
            <div className="mb-4 shrink-0 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-gray-800 dark:text-white">Step 2: Select Tenants</h2>
                    <p className="text-xs text-gray-400 mt-1">Select tenants to allocate — unverified passport holders are shown but cannot be selected</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={onCancel}
                        className="btn bg-transparent border-gray-250 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800/60 text-gray-600 dark:text-gray-300 shadow-xs transition-all active:scale-95 text-xs py-1.5 px-3"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onBack}
                        className="btn bg-transparent border-gray-250 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800/60 text-gray-600 dark:text-gray-300 shadow-xs transition-all active:scale-95 text-xs py-1.5 px-3"
                    >
                        Back
                    </button>
                    <button
                        onClick={onNext}
                        disabled={selectedTenants.length !== totalAvailableBeds || totalAvailableBeds === 0}
                        className="btn bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1.5 border border-transparent disabled:bg-transparent disabled:border-slate-300 dark:disabled:border-slate-700 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm text-xs py-1.5 px-3.5"
                    >
                        Next
                        <ChevronRight size={14} />
                    </button>
                </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0 font-sans">
                {/* Capacity Banner — polished design */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-2xl px-5 py-4 mb-4 shrink-0 shadow-sm flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${totalAvailableBeds > 0 ? 'bg-emerald-50 dark:bg-emerald-500/10' : 'bg-gray-100 dark:bg-gray-700/40'}`}>
                            <BedDouble size={18} className={totalAvailableBeds > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'} />
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Target Allocation Capacity</span>
                            {selectedRooms.length > 0 ? (
                                <span className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 block font-medium">
                                    Up to <strong className="text-gray-800 dark:text-white">{totalAvailableBeds}</strong> tenants for{' '}
                                    <strong className="text-indigo-600 dark:text-indigo-400">{targetCompany ? targetCompany.company_name : 'Owner Rooms'}</strong>
                                </span>
                            ) : (
                                <span className="text-xs text-gray-400 mt-0.5 block italic">Select rooms in Step 1 first.</span>
                            )}
                        </div>
                    </div>
                    <div className="text-right shrink-0">
                        <span className={`text-2xl font-bold leading-none block ${totalAvailableBeds > 0 ? 'text-2xl font-bold text-emerald-500' : 'text-gray-300 dark:text-gray-600'}`}>
                            {totalAvailableBeds > 0 ? totalAvailableBeds : '—'}
                        </span>
                        <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">
                            {totalAvailableBeds > 0 ? 'Beds Locked' : 'No Beds'}
                        </span>
                    </div>
                </div>

                {/* Search and Filters */}
                <div className="p-4 bg-white dark:bg-gray-800/90 border border-gray-200 dark:border-gray-700/60 rounded-2xl shadow-lg flex flex-wrap gap-3 items-end mb-4 shrink-0">
                    <div className="flex flex-col gap-1 flex-grow min-w-[200px] max-w-[280px]">
                        <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Search</label>
                        <div className="relative w-full h-[38px] flex items-center">
                            <input
                                type="text"
                                placeholder="Search by name / ID / phone"
                                value={tenantSearchQuery}
                                onChange={e => setTenantSearchQuery(e.target.value)}
                                className="w-full pl-4 pr-9 py-2.5 text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl outline-none focus:ring-4 focus:ring-indigo-900/5 dark:focus:ring-white/5 text-gray-800 dark:text-gray-200 placeholder-gray-400 font-medium transition-all shadow-sm h-full"
                            />
                            <Search size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Camp</label>
                        <DropdownClassic
                            options={[{ id: '', value: 'All Camps' }, ...camps.map(c => ({ id: c.id || c._id, value: c.camp_name || c.name }))]}
                            selected={tenantFilterSiteId}
                            setSelected={setTenantFilterSiteId}
                            hasSearch={true}
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Company</label>
                        <DropdownClassic
                            options={[{ id: '', value: 'All Companies' }, ...(companies || []).map(c => ({ id: c.id || c._id, value: c.company_name || c.name }))]}
                            selected={tenantFilterCompanyId}
                            setSelected={setTenantFilterCompanyId}
                            hasSearch={true}
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Status</label>
                        <DropdownClassic
                            options={[
                                { id: '', value: 'All Statuses' },
                                { id: '1', value: 'Active' },
                                { id: '2', value: 'Pending' },
                                { id: '5', value: 'Unverified' }
                            ]}
                            selected={tenantFilterStatus}
                            setSelected={setTenantFilterStatus}
                        />
                    </div>

                    {(tenantFilterSiteId || tenantFilterStatus || tenantFilterCompanyId) && (
                        <button
                            onClick={() => {
                                setTenantFilterSiteId('');
                                setTenantFilterStatus('');
                                setTenantFilterCompanyId('');
                            }}
                            className="px-3 py-2 border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-1.5 h-[38px]"
                        >
                            <Trash2 size={13} />
                            Clear
                        </button>
                    )}
                </div>

                {/* List action row */}
                <div className="flex items-center justify-between mb-4 shrink-0 px-1 select-none text-xs">
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="show-only-selected-tenants-checkbox"
                            checked={showOnlySelectedTenants}
                            onChange={e => { setShowOnlySelectedTenants(e.target.checked); setTenantPage(1); }}
                            className="form-checkbox text-violet-500 border-slate-300 dark:border-slate-500 rounded cursor-pointer"
                        />
                        <label
                            htmlFor="show-only-selected-tenants-checkbox"
                            className="text-sm font-semibold text-slate-700 dark:text-slate-300 select-none cursor-pointer"
                        >
                            Show only selected tenants
                        </label>
                    </div>
                    <div className="flex items-center gap-4">
                        {selectedTenants.length > 0 && (
                            <button
                                onClick={() => setSelectedTenants([])}
                                className="text-rose-500 hover:text-rose-400 flex items-center gap-1.5 text-xs font-bold transition-all active:scale-95"
                            >
                                <Trash2 size={13} /> Clear Selection
                            </button>
                        )}
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="select-all-tenants-checkbox"
                                checked={
                                    selectedTenants.length > 0 &&
                                    selectedTenants.length === Math.min(
                                        localFilteredTenants.filter(t => t.passport_verification_status === 'Verified').length,
                                        totalAvailableBeds || Infinity
                                    )
                                }
                                onChange={handleSelectAllTenants}
                                className="form-checkbox text-violet-500 border-slate-300 dark:border-slate-500 rounded cursor-pointer"
                            />
                            <label htmlFor="select-all-tenants-checkbox" className="text-sm font-semibold text-slate-700 dark:text-slate-300 select-none cursor-pointer">
                                Select All
                            </label>
                        </div>
                    </div>
                </div>

                {/* Tenants table */}
                <div className="flex-1 overflow-auto rounded-xl min-h-0">
                    {loadingTenants ? (
                        <div className="flex flex-col justify-center items-center h-48 gap-2">
                            <Loader2 className="animate-spin text-indigo-500" size={24} />
                            <span className="text-xs text-gray-400">Loading tenants...</span>
                        </div>
                    ) : localFilteredTenants.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                            <Users size={28} className="opacity-30 mb-2" />
                            <span className="text-xs italic">No eligible tenants found.</span>
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-lg shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="table-auto w-full">
                                    <thead>
                                        <tr className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700/60 bg-gray-50 dark:bg-gray-800/60">
                                            <th className="px-4 py-3 w-8 text-center">
                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        selectedTenants.length > 0 &&
                                                        selectedTenants.length === Math.min(
                                                            localFilteredTenants.filter(t => t.passport_verification_status === 'Verified').length,
                                                            totalAvailableBeds || Infinity
                                                        )
                                                    }
                                                    onChange={handleSelectAllTenants}
                                                    className="form-checkbox text-violet-500 rounded cursor-pointer"
                                                />
                                            </th>
                                            <th className="px-4 py-3 whitespace-nowrap text-left">Name</th>
                                            <th className="px-4 py-3 whitespace-nowrap text-left">Phone</th>
                                            <th className="px-4 py-3 whitespace-nowrap text-left">Status</th>
                                            <th className="px-4 py-3 whitespace-nowrap text-left">Compliance</th>
                                            <th className="px-4 py-3 whitespace-nowrap text-left">Allocation</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm divide-y divide-gray-100 dark:divide-gray-700/40">
                                        {localPaginatedTenants.map(t => {
                                            const isSelected = selectedTenants.some(x => (x.id || x._id) === (t.id || t._id));
                                            const isLimitReached = selectedTenants.length >= totalAvailableBeds;
                                            const isPassportNotVerified = t.passport_verification_status !== 'Verified';
                                            const isDisabled = !isSelected && isLimitReached;
                                            const initial = t.name ? t.name.charAt(0).toUpperCase() : '?';

                                            const s = Number(t.status);
                                            let statusLabel = 'Unknown', dotColor = 'bg-gray-400', textColor = 'text-gray-500';
                                            if (s === 1) { statusLabel = 'Active'; dotColor = 'bg-emerald-500'; textColor = 'text-emerald-600 dark:text-emerald-400'; }
                                            else if (s === 2) { statusLabel = 'Pending'; dotColor = 'bg-amber-500'; textColor = 'text-amber-600'; }
                                            else if (s === 5) { statusLabel = 'Unverified'; dotColor = 'bg-violet-500'; textColor = 'text-violet-500'; }

                                            const score = t.compliance_score || 0;
                                            let complianceColor = 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400';
                                            if (score === 100) complianceColor = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400';
                                            else if (score >= 50) complianceColor = 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400';

                                            const pv = t.passport_verification_status || 'Pending';
                                            let passportColor = 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
                                            if (pv === 'Verified') passportColor = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400';
                                            else if (pv === 'Rejected') passportColor = 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400';
                                            else if (pv === 'Pending') passportColor = 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400';

                                            return (
                                                <tr
                                                    key={t.id || t._id}
                                                    onClick={() => !isDisabled && handleTenantToggle(t)}
                                                    className={`transition-all duration-200 group ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50 dark:hover:bg-gray-700/20 cursor-pointer'} ${isSelected ? 'bg-violet-50/60 dark:bg-violet-900/10' : ''}`}
                                                >
                                                    <td className="px-4 py-3 text-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            disabled={isDisabled}
                                                            onChange={() => { }}
                                                            onClick={e => {
                                                                e.stopPropagation();
                                                                if (!isDisabled) handleTenantToggle(t);
                                                            }}
                                                            className="w-4 h-4 text-violet-600 bg-white dark:bg-gray-900 border-slate-300 dark:border-slate-600 focus:ring-violet-500 dark:focus:ring-violet-600 focus:ring-2 rounded transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            {t.image ? (
                                                                <img src={t.image} alt={t.name} className="w-9 h-9 rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-700 shrink-0" />
                                                            ) : (
                                                                <div className="w-9 h-9 rounded-full shrink-0 ring-2 ring-gray-200 dark:ring-gray-700 bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center">
                                                                    <span className="text-xs font-bold text-violet-600 dark:text-violet-400 select-none">{initial}</span>
                                                                </div>
                                                            )}
                                                            <div className="min-w-0">
                                                                <div className="font-medium text-sm text-gray-800 dark:text-gray-100 truncate flex items-center gap-1.5 flex-wrap">
                                                                    <button
                                                                        type="button"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            onViewTenantDetail(t.id || t._id);
                                                                        }}
                                                                        className="font-medium text-sm text-gray-800 dark:text-gray-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors truncate block text-left shrink-0"
                                                                        title="Click to view details"
                                                                    >
                                                                        {t.name}
                                                                    </button>
                                                                    {checkRoomTypeMismatch(t) && (
                                                                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-[9px] font-bold text-amber-500 uppercase border border-amber-500/20 shrink-0" title="Room type mismatch">
                                                                            Mismatch
                                                                        </span>
                                                                    )}
                                                                    {targetCompany && (() => {
                                                                        const targetCId = targetCompany.id || targetCompany._id;
                                                                        const tCId = t.company_id?.id || t.company_id?._id || t.company_id;
                                                                        if (tCId === targetCId) return null;
                                                                        return (
                                                                            <span
                                                                                className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border shrink-0 ${!tCId ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'}`}
                                                                                title={!tCId ? 'No company — will be assigned to room company on allocation' : 'Different company — will be moved to room company on allocation'}
                                                                            >
                                                                                {!tCId ? 'No Company' : 'Diff. Company'}
                                                                            </span>
                                                                        );
                                                                    })()}
                                                                </div>
                                                                <div className="text-[10px] text-gray-400 dark:text-gray-500 font-mono mt-0.5 truncate">{t.employee_id || t.uuid || 'No ID'}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">{t.phone || '—'}</td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-1.5">
                                                            <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                                                            <span className={`text-xs font-bold ${textColor}`}>{statusLabel}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-col items-start gap-1">
                                                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-bold ${complianceColor}`}>{score}%</span>
                                                            <span className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded ${passportColor}`}>
                                                                Passport: {pv}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500" />
                                                            <span className="text-xs font-medium text-gray-400 dark:text-gray-500">Unallocated</span>
                                                        </div>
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

                {/* Passport warning */}
                <div className="p-3 bg-amber-500/5 border border-amber-500/15 rounded-2xl text-xs text-amber-400 mt-3 shrink-0 flex items-center gap-2">
                    <ShieldAlert size={16} className="text-amber-500 shrink-0" />
                    <span>Tenants with unverified passport cannot be allocated.</span>
                </div>

                {/* Selection summary + clear */}
                <div className="flex justify-between items-center text-xs mt-3 select-none text-gray-500">
                    <span className="font-semibold">
                        Selected:{' '}
                        <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{selectedTenants.length}</span>
                        {totalAvailableBeds > 0 && (
                            <span className="text-gray-400"> / {totalAvailableBeds}</span>
                        )}
                    </span>
                    {selectedTenants.length > 0 && (
                        <button
                            onClick={() => setSelectedTenants([])}
                            className="text-rose-500 hover:text-rose-400 flex items-center gap-1.5 font-bold text-xs transition-all active:scale-95"
                        >
                            <Trash2 size={13} /> Clear Selection
                        </button>
                    )}
                </div>

                {/* Pagination */}
                <div className="mt-2.5 border-t border-gray-200 dark:border-gray-800 pt-2.5 shrink-0 select-none">
                    <PaginationClassic
                        totalItems={localFilteredTenants.length}
                        itemsPerPage={tenantLimit}
                        currentPage={tenantPage}
                        onPageChange={setTenantPage}
                    />
                </div>
            </div>
        </div>
    );
}
