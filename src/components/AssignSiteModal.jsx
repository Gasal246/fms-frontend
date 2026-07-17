import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    MapPin, Search, X, Loader2, CheckCircle2, AlertCircle, Building2, RefreshCw, Layers
} from 'lucide-react';
import {
    listCampsForCoordinator,
    getCoordinatorCamps,
    assignCoordinatorToSite,
    unassignCoordinatorFromSite,
} from '../services/coordinatorSiteAPI';
import {
    listCampsForTechnician,
    getTechnicianCamps,
    assignTechnicianToSites,
    unassignTechnicianFromSite,
} from '../services/technicianSiteAPI';
import {
    getCoordinatorZones,
    assignCoordinatorToZone,
    unassignCoordinatorFromZone,
} from '../services/coordinatorZoneAPI';
import { getZones } from '../features/zones/zoneAPI';
import { useToast } from '../context/ToastContext';
import DropdownClassic from './DropdownClassic';

// ─── Small helpers ─────────────────────────────────────────────────────────────


const CampBadge = ({ camp, onRemove, loading, canRemove = true }) => (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400 border border-violet-200 dark:border-violet-500/20 text-xs font-medium">
        <MapPin size={11} />
        {camp.camp_name}
        {camp.camp_city && <span className="text-violet-400 dark:text-violet-500">· {camp.camp_city}</span>}
        {canRemove && (
            <button
                onClick={() => onRemove(camp)}
                disabled={loading}
                className="ml-1 hover:text-red-500 dark:hover:text-red-400 transition-colors disabled:opacity-40"
                title={`Remove ${camp.camp_name}`}
            >
                <X size={12} />
            </button>
        )}
    </span>
);

// ─── Main component ────────────────────────────────────────────────────────────

/**
 * AssignSiteModal
 * @param {Object}   props
 * @param {'coordinator'|'technician'} props.type
 * @param {string}   props.targetId  – coordinator._id or technician._id
 * @param {string}   [props.targetName] – display name
 * @param {Function} props.onClose
 * @param {Function} [props.onSuccess]
 */
const AssignSiteModal = ({ type, targetId, targetName = '', onClose, onSuccess }) => {
    const isCoordinator = type === 'coordinator';
    const globalToast = useToast();

    // ── State ──────────────────────────────────────────────────────────────────
    const [availableCamps, setAvailableCamps] = useState([]);
    const [assignedCamps, setAssignedCamps] = useState([]);  // flat array of camp objects
    const [loadingCamps, setLoadingCamps] = useState(true);
    const [loadingAssigned, setLoadingAssigned] = useState(true);

    // coordinator: single camp_id string; technician: array of camp_id strings
    const [selectedSite, setSelectedSite] = useState('');
    const [selectedSites, setSelectedSites] = useState([]);

    // ── Coordinator Zone States ────────────────────────────────────────────────
    const [activeTab, setActiveTab] = useState('site'); // 'site' or 'zone'
    const [availableZones, setAvailableZones] = useState([]);
    const [assignedZones, setAssignedZones] = useState([]);
    const [loadingZones, setLoadingZones] = useState(false);
    const [loadingAssignedZones, setLoadingAssignedZones] = useState(false);
    const [selectedZone, setSelectedZone] = useState('');
    const [zoneFilterCampId, setZoneFilterCampId] = useState('');

    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [removingId, setRemovingId] = useState(null);

    // ── Helpers ────────────────────────────────────────────────────────────────
    const showToast = (message, toastType = 'success') => {
        if (toastType === 'success') {
            globalToast.success(message);
        } else {
            globalToast.error(message);
        }
    };

    const normaliseAssigned = (data) => {
        // coordinator → data is an array of assignment objects with .camp_id populated
        // technician  → data is a single assignment object with .camp_id as an array
        if (!data) return [];
        if (isCoordinator) {
            return Array.isArray(data)
                ? data.map(d => d.camp_id).filter(Boolean)
                : [];
        } else {
            const record = Array.isArray(data) ? data[0] : data;
            return Array.isArray(record?.camp_id) ? record.camp_id : [];
        }
    };

    const normaliseAssignedZones = (data) => {
        if (!data) return [];
        return Array.isArray(data)
            ? data.map(d => d.zone_id).filter(Boolean)
            : [];
    };

    // ── Fetch available sites ──────────────────────────────────────────────────
    const fetchAvailable = useCallback(async () => {
        setLoadingCamps(true);
        try {
            const res = isCoordinator
                ? await listCampsForCoordinator()
                : await listCampsForTechnician();
            const camps = (res?.data || []).filter(c => c.status !== 0);
            setAvailableCamps(camps);
        } catch (err) {
            showToast('Failed to load available sites', 'error');
        } finally {
            setLoadingCamps(false);
        }
    }, [isCoordinator]);

    // ── Fetch currently assigned camps ─────────────────────────────────────────
    const fetchAssigned = useCallback(async () => {
        if (!targetId) return;
        setLoadingAssigned(true);
        try {
            const res = isCoordinator
                ? await getCoordinatorCamps(targetId)
                : await getTechnicianCamps(targetId);
            setAssignedCamps(normaliseAssigned(res?.data));
        } catch (err) {
            setAssignedCamps([]);
        } finally {
            setLoadingAssigned(false);
        }
    }, [targetId, isCoordinator]); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Fetch available zones ──────────────────────────────────────────────────
    const fetchAvailableZones = useCallback(async (campId, searchStr) => {
        if (!isCoordinator) return;
        if (!campId && (!searchStr || searchStr.trim() === '')) return;

        setLoadingZones(true);
        try {
            const params = {};
            if (campId) params.camp_id = campId;
            if (searchStr) params.search = searchStr.trim();

            const res = await getZones(params);
            const zonesList = Array.isArray(res) ? res : (res?.items || res?.data || []);
            const zones = zonesList.filter(z => z.status !== 0);
            setAvailableZones(zones);
        } catch (err) {
            showToast('Failed to load available zones', 'error');
        } finally {
            setLoadingZones(false);
        }
    }, [isCoordinator]);

    // ── Fetch currently assigned zones ─────────────────────────────────────────
    const fetchAssignedZones = useCallback(async () => {
        if (!targetId || !isCoordinator) return;
        setLoadingAssignedZones(true);
        try {
            const res = await getCoordinatorZones(targetId);
            setAssignedZones(normaliseAssignedZones(res?.data));
        } catch (err) {
            setAssignedZones([]);
        } finally {
            setLoadingAssignedZones(false);
        }
    }, [targetId, isCoordinator]);

    useEffect(() => {
        fetchAvailable();
        fetchAssigned();
        if (isCoordinator) {
            fetchAssignedZones();
        }
    }, [fetchAvailable, fetchAssigned, fetchAssignedZones, isCoordinator]);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearchQuery(searchQuery), 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
        if (!isCoordinator || activeTab !== 'zone') return;

        if (zoneFilterCampId) {
            fetchAvailableZones(zoneFilterCampId, debouncedSearchQuery);
        } else if (debouncedSearchQuery && debouncedSearchQuery.trim() !== '') {
            fetchAvailableZones(null, debouncedSearchQuery);
        } else {
            setAvailableZones([]);
        }
    }, [isCoordinator, activeTab, zoneFilterCampId, debouncedSearchQuery, fetchAvailableZones]);

    const filteredCamps = availableCamps.filter(c => {
        const q = searchQuery.toLowerCase();
        if (!q) return true;
        const name = String(c.camp_name || c.name || '').toLowerCase();
        const city = String(c.camp_city || c.city || '').toLowerCase();
        return name.includes(q) || city.includes(q);
    });

    const filteredZones = availableZones.filter(z => {
        const q = searchQuery.toLowerCase();
        if (!q) return true;
        const zName = String(z.zone_name || z.name || '').toLowerCase();
        return zName.includes(q);
    });

    // IDs already assigned (to mark / disable in the list)
    const assignedCampIds = new Set(assignedCamps.map(c => c._id || c.id));
    const assignedZoneIds = new Set(assignedZones.map(z => z._id || z.id));

    // ── Toggle for technician multi-select ─────────────────────────────────────
    const toggleSite = (campId) => {
        setSelectedSites(prev =>
            prev.includes(campId) ? prev.filter(id => id !== campId) : [...prev, campId]
        );
    };

    // ── Submit ─────────────────────────────────────────────────────────────────
    const handleSubmit = async () => {
        if (isCoordinator && activeTab === 'site' && !selectedSite) {
            showToast('Please select a site', 'error');
            return;
        }
        if (isCoordinator && activeTab === 'zone' && !selectedZone) {
            showToast('Please select a zone', 'error');
            return;
        }
        if (!isCoordinator && selectedSites.length === 0) {
            showToast('Please select at least one site', 'error');
            return;
        }

        setSubmitting(true);
        try {
            if (isCoordinator) {
                if (activeTab === 'site') {
                    await assignCoordinatorToSite({ coordinator_id: targetId, camp_id: selectedSite });
                    showToast('Site assigned successfully!');
                    setSelectedSite('');
                    await fetchAssigned();
                } else {
                    await assignCoordinatorToZone({ coordinator_id: targetId, zone_id: selectedZone });
                    showToast('Zone assigned successfully!');
                    setSelectedZone('');
                    await fetchAssignedZones();
                }
            } else {
                await assignTechnicianToSites({ technician_id: targetId, camp_ids: selectedSites });
                showToast('Site(s) assigned successfully!');
                setSelectedSites([]);
                await fetchAssigned();
            }
            onSuccess?.();
        } catch (err) {
            const msg = err?.response?.data?.message || 'Failed to assign site(s)';
            showToast(msg, 'error');
        } finally {
            setSubmitting(false);
        }
    };

    // ── Unassign ───────────────────────────────────────────────────────────────
    const handleRemove = async (item, isZoneRemove = false) => {
        const itemId = item._id || item.id;
        setRemovingId(itemId);
        try {
            if (isZoneRemove) {
                await unassignCoordinatorFromZone({ coordinator_id: targetId, zone_id: itemId });
                showToast(`Removed from ${item.zone_name}`);
                await fetchAssignedZones();
            } else {
                if (isCoordinator) {
                    await unassignCoordinatorFromSite({ coordinator_id: targetId, camp_id: itemId });
                } else {
                    await unassignTechnicianFromSite({ technician_id: targetId, camp_id: itemId });
                }
                showToast(`Removed from ${item.camp_name}`);
                await fetchAssigned();
            }
            onSuccess?.();
        } catch (err) {
            showToast(`Failed to remove ${isZoneRemove ? 'zone' : 'site'}`, 'error');
        } finally {
            setRemovingId(null);
        }
    };

    const campOptions = React.useMemo(() => [
        { id: '', value: 'All Camps' },
        ...availableCamps.map(camp => ({
            id: camp.id || camp._id,
            value: camp.camp_name
        }))
    ], [availableCamps]);

    // ── Render ─────────────────────────────────────────────────────────────────
    return (
        <div className="flex flex-col max-h-[85vh]">

            {/* Tabs for Coordinator */}
            {isCoordinator && (
                <div className="flex border-b border-gray-100 dark:border-gray-800 shrink-0">
                    <button
                        onClick={() => { setActiveTab('site'); setSearchQuery(''); }}
                        className={`flex-1 py-3 text-sm font-medium text-center border-b-2 transition-all duration-200 cursor-pointer
                            ${activeTab === 'site'
                                ? 'border-violet-500 text-violet-600 dark:text-violet-400 bg-violet-50/30 dark:bg-violet-500/5'
                                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50/50 dark:hover:bg-gray-800/20'
                            }`}
                    >
                        Sites
                    </button>
                    <button
                        onClick={() => { setActiveTab('zone'); setSearchQuery(''); }}
                        className={`flex-1 py-3 text-sm font-medium text-center border-b-2 transition-all duration-200 cursor-pointer
                            ${activeTab === 'zone'
                                ? 'border-violet-500 text-violet-600 dark:text-violet-400 bg-violet-50/30 dark:bg-violet-500/5'
                                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50/50 dark:hover:bg-gray-800/20'
                            }`}
                    >
                        Zones
                    </button>
                </div>
            )}

            {/* Header */}
            <div className="px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800 shrink-0">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    {isCoordinator
                        ? activeTab === 'site'
                            ? <>Select a <strong className="text-gray-800 dark:text-gray-100">single site</strong> to assign to <strong className="text-gray-800 dark:text-gray-100">{targetName}</strong>.</>
                            : <>Select a <strong className="text-gray-800 dark:text-gray-100">single zone</strong> to assign to <strong className="text-gray-800 dark:text-gray-100">{targetName}</strong>.</>
                        : <>Select one or more <strong className="text-gray-800 dark:text-gray-100">sites (camps)</strong> to assign to <strong className="text-gray-800 dark:text-gray-100">{targetName}</strong>.</>
                    }
                </p>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-4 space-y-5">

                {/* ── Currently Assigned ──────────────────────────────────── */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                            Currently Assigned {activeTab === 'zone' ? 'Zones' : 'Sites'}
                        </span>
                        <button
                            onClick={activeTab === 'zone' ? fetchAssignedZones : fetchAssigned}
                            className="text-gray-400 hover:text-violet-500 transition-colors cursor-pointer"
                            title={activeTab === 'zone' ? "Refresh assigned zones" : "Refresh assigned sites"}
                        >
                            <RefreshCw size={13} className={(activeTab === 'zone' ? loadingAssignedZones : loadingAssigned) ? 'animate-spin' : ''} />
                        </button>
                    </div>

                    <div className="min-h-[3.5rem] flex flex-col justify-center">
                        {activeTab === 'zone' ? (
                            loadingAssignedZones ? (
                                <div className="flex items-center gap-2 py-3 text-sm text-gray-400">
                                    <Loader2 size={14} className="animate-spin" /> Loading…
                                </div>
                            ) : assignedZones.length > 0 ? (
                                <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700/60 w-full min-h-[3.5rem]">
                                    {assignedZones.map((zone) => {
                                        const id = zone._id || zone.id;
                                        return (
                                            <span key={id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400 border border-violet-200 dark:border-violet-500/20 text-xs font-medium">
                                                <Layers size={11} />
                                                {zone.zone_name}
                                                <button
                                                    onClick={() => handleRemove(zone, true)}
                                                    disabled={removingId === id}
                                                    className="ml-1 hover:text-red-500 dark:hover:text-red-400 transition-colors disabled:opacity-40 cursor-pointer"
                                                    title={`Remove ${zone.zone_name}`}
                                                >
                                                    <X size={12} />
                                                </button>
                                            </span>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 py-3 px-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-dashed border-gray-200 dark:border-gray-700/60 text-sm text-gray-400 italic w-full min-h-[3.5rem]">
                                    <Layers size={14} /> No zones assigned yet
                                </div>
                            )
                        ) : (
                            loadingAssigned ? (
                                <div className="flex items-center gap-2 py-3 text-sm text-gray-400">
                                    <Loader2 size={14} className="animate-spin" /> Loading…
                                </div>
                            ) : assignedCamps.length > 0 ? (
                                <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700/60 w-full min-h-[3.5rem]">
                                    {assignedCamps.map((camp) => {
                                        const id = camp._id || camp.id;
                                        return (
                                            <CampBadge
                                                key={id}
                                                camp={camp}
                                                onRemove={(c) => handleRemove(c, false)}
                                                loading={removingId === id}
                                                canRemove={!isCoordinator || assignedCamps.length > 1}
                                            />
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 py-3 px-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-dashed border-gray-200 dark:border-gray-700/60 text-sm text-gray-400 italic w-full min-h-[3.5rem]">
                                    <Building2 size={14} /> No sites assigned yet
                                </div>
                            )
                        )}
                    </div>
                </div>

                {/* ── Filter & Search ─────────────────────────────────────── */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                            <Search size={14} />
                        </div>
                        <input
                            type="text"
                            placeholder={activeTab === 'zone' ? "Search zones by name…" : "Search camps by name or city…"}
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400 transition"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer"
                            >
                                <X size={13} />
                            </button>
                        )}
                    </div>

                    {activeTab === 'zone' && (
                        <div className="sm:w-48 shrink-0 relative flex">
                            <DropdownClassic
                                options={campOptions}
                                selected={zoneFilterCampId}
                                setSelected={setZoneFilterCampId}
                            />
                        </div>
                    )}
                </div>

                {/* ── Site / Zone List ─────────────────────────────────────── */}
                <div>
                    <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">
                        {activeTab === 'zone'
                            ? `Available Zones ${filteredZones.length > 0 ? `(${filteredZones.length})` : ''}`
                            : `Available Sites ${filteredCamps.length > 0 ? `(${filteredCamps.length})` : ''}`
                        }
                    </div>

                    {activeTab === 'zone' ? (
                        loadingZones ? (
                            <div className="flex justify-center items-center h-44">
                                <Loader2 size={24} className="text-violet-500 animate-spin" />
                            </div>
                        ) : filteredZones.length === 0 ? (
                            <div className="flex justify-center items-center h-44 text-sm text-gray-400 italic">
                                No zones found
                            </div>
                        ) : (
                            <div className="space-y-2 h-44 overflow-y-auto custom-scrollbar pr-1">
                                {filteredZones.map((zone) => {
                                    const zoneId = zone.id || zone._id;
                                    const alreadyAssigned = assignedZoneIds.has(zoneId);

                                    return (
                                        <label
                                            key={zoneId}
                                            className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all select-none
                                                ${alreadyAssigned
                                                    ? 'bg-violet-50 dark:bg-violet-500/5 border-violet-200 dark:border-violet-500/30 opacity-70 cursor-not-allowed'
                                                    : selectedZone === zoneId
                                                        ? 'bg-violet-50 dark:bg-violet-500/10 border-violet-400 dark:border-violet-500/60'
                                                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-violet-300 dark:hover:border-violet-500/40'
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="coordinator-zone"
                                                value={zoneId}
                                                checked={selectedZone === zoneId || alreadyAssigned}
                                                onChange={() => !alreadyAssigned && setSelectedZone(zoneId)}
                                                disabled={alreadyAssigned}
                                                className="form-radio text-violet-500 focus:ring-violet-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <div className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{zone.zone_name}</div>
                                            </div>
                                            {alreadyAssigned && (
                                                <span className="text-[10px] font-bold text-violet-500 dark:text-violet-400 uppercase tracking-wide shrink-0">
                                                    Assigned
                                                </span>
                                            )}
                                        </label>
                                    );
                                })}
                            </div>
                        )
                    ) : (
                        loadingCamps ? (
                            <div className="flex justify-center items-center h-44">
                                <Loader2 size={24} className="text-violet-500 animate-spin" />
                            </div>
                        ) : filteredCamps.length === 0 ? (
                            <div className="flex justify-center items-center h-44 text-sm text-gray-400 italic">
                                No camps found
                            </div>
                        ) : (
                            <div className="space-y-2 h-44 overflow-y-auto custom-scrollbar pr-1">
                                {filteredCamps.map((camp) => {
                                    const campId = camp.id || camp._id;
                                    const alreadyAssigned = assignedCampIds.has(campId);

                                    if (isCoordinator) {
                                        // ── Single select (radio style) ──────────
                                        return (
                                            <label
                                                key={campId}
                                                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all select-none
                                                    ${alreadyAssigned
                                                        ? 'bg-violet-50 dark:bg-violet-500/5 border-violet-200 dark:border-violet-500/30 opacity-70 cursor-not-allowed'
                                                        : selectedSite === campId
                                                            ? 'bg-violet-50 dark:bg-violet-500/10 border-violet-400 dark:border-violet-500/60'
                                                            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-violet-300 dark:hover:border-violet-500/40'
                                                    }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="coordinator-camp"
                                                    value={campId}
                                                    checked={selectedSite === campId || alreadyAssigned}
                                                    onChange={() => !alreadyAssigned && setSelectedSite(campId)}
                                                    disabled={alreadyAssigned}
                                                    className="form-radio text-violet-500 focus:ring-violet-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{camp.camp_name}</div>
                                                </div>
                                                {alreadyAssigned && (
                                                    <span className="text-[10px] font-bold text-violet-500 dark:text-violet-400 uppercase tracking-wide shrink-0">
                                                        Assigned
                                                    </span>
                                                )}
                                            </label>
                                        );
                                    } else {
                                        // ── Multi-select (checkbox) ──────────────
                                        const checked = selectedSites.includes(campId);
                                        return (
                                            <label
                                                key={campId}
                                                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all select-none
                                                    ${alreadyAssigned
                                                        ? 'bg-violet-50 dark:bg-violet-500/5 border-violet-200 dark:border-violet-500/30 opacity-70 cursor-not-allowed'
                                                        : checked
                                                            ? 'bg-violet-50 dark:bg-violet-500/10 border-violet-400 dark:border-violet-500/60'
                                                            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-violet-300 dark:hover:border-violet-500/40'
                                                    }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checked || alreadyAssigned}
                                                    onChange={() => !alreadyAssigned && toggleSite(campId)}
                                                    disabled={alreadyAssigned}
                                                    className="form-checkbox h-4.5 w-4.5 text-violet-500 rounded border-gray-300 dark:border-gray-600 focus:ring-violet-500 dark:bg-gray-700"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{camp.camp_name}</div>
                                                </div>
                                                {alreadyAssigned && (
                                                    <span className="text-[10px] font-bold text-violet-500 dark:text-violet-400 uppercase tracking-wide shrink-0">
                                                        Assigned
                                                    </span>
                                                )}
                                            </label>
                                        );
                                    }
                                })}
                            </div>
                        )
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center gap-3 shrink-0">
                <div className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                    {isCoordinator
                        ? activeTab === 'zone'
                            ? selectedZone
                                ? <span className="text-violet-600 dark:text-violet-400">1 zone selected</span>
                                : 'No zone selected'
                            : selectedSite
                                ? <span className="text-violet-600 dark:text-violet-400">1 site selected</span>
                                : 'No site selected'
                        : selectedSites.length > 0
                            ? <span className="text-violet-600 dark:text-violet-400">{selectedSites.length} site{selectedSites.length > 1 ? 's' : ''} selected</span>
                            : 'No sites selected'
                    }
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300 text-sm cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={submitting || (isCoordinator ? (activeTab === 'zone' ? !selectedZone : !selectedSite) : selectedSites.length === 0)}
                        className="btn bg-violet-500 hover:bg-violet-600 text-white shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed text-sm cursor-pointer"
                    >
                        {submitting
                            ? <><Loader2 size={14} className="animate-spin" /> Assigning…</>
                            : isCoordinator
                                ? activeTab === 'zone' ? 'Assign Zone' : 'Assign Site'
                                : 'Assign Sites'
                        }
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AssignSiteModal;
