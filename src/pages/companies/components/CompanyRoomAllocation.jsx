import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCamps } from '../../../features/camps/campThunk';
import { fetchZones } from '../../../features/zones/zoneThunk';
import { fetchBuildingsList } from '../../../features/buildings/buildingThunk';
import { fetchRooms } from '../../../features/rooms/roomThunk';
import { assignToCompanyThunk, unassignFromCompanyThunk, getCompanyRooms } from '../../../features/companies/companyThunk';
import { BedDouble, CheckCircle2, ChevronRight, Loader2, X, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DropdownClassic from '../../../components/DropdownClassic';
import { useToast } from '../../../context/ToastContext';

function SelectField({ label, value, onChange, options, placeholder, disabled }) {
    const dropdownOptions = [
        { id: '', value: placeholder },
        ...options.map(o => ({ id: o.id || o._id, value: o.name }))
    ];

    return (
        <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">{label}</label>
            <DropdownClassic
                options={dropdownOptions}
                selected={value}
                setSelected={onChange}
                disabled={disabled}
            />
        </div>
    );
}

import { useSearchParams } from 'react-router-dom';

function CompanyRoomAllocation({ company, onClose }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const toast = useToast();

    const siteId = searchParams.get('site_id') || '';
    const zoneId = searchParams.get('zone_id') || '';
    const buildingId = searchParams.get('building_id') || '';

    const rawCamps = useSelector(s => s.camps?.camps || []);
    const rawZones = useSelector(s => s.zones?.zones || []);
    const rawBuildings = useSelector(s => s.buildings?.buildingsList || []);
    const { companyRooms, companyRoomsStatus } = useSelector(s => s.companies);

    const [selectedRoomIds, setSelectedRoomIds] = useState([]);
    const [saving, setSaving] = useState(false);
    const [saveMsg, setSaveMsg] = useState('');
    const [roomToUnassign, setRoomToUnassign] = useState(null);

    const [localRooms, setLocalRooms] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const sites = rawCamps.map(c => ({ id: c._id || c.id, name: c.camp_name || c.name }));
    const zones = rawZones.map(z => ({ id: z._id || z.id, name: z.zone_name || z.name }));
    const buildings = rawBuildings.map(b => ({ id: b._id || b.id, name: b.building_name || b.name }));
    const rooms = localRooms.map(r => ({
        id: r._id || r.id,
        name: r.room_number || r.room_name || r.name,
        building_id: r.building_id || r.buildingId,
        occupancy: r.occupancy || r.capacity || 0,
        type: r.room_type || r.type || 'N/A',
        available_space: r.available_space !== undefined ? r.available_space : 0,
        status: r.status,
        room_status: r.room_status,
    }));

    // Fetch already allocated rooms for this company
    useEffect(() => {
        dispatch(fetchCamps({ limit: 200 }));
        dispatch(getCompanyRooms({ companyId: company.id, params: {} }));
    }, [dispatch, company.id]);

    // Fetch zones and buildings based on cascade hierarchy
    useEffect(() => {
        if (siteId) {
            dispatch(fetchZones({ camp_id: siteId, limit: 200 }));
            if (zoneId) {
                dispatch(fetchBuildingsList({ zone_id: zoneId, limit: 200 }));
            } else {
                dispatch(fetchBuildingsList({ camp_id: siteId, limit: 200 }));
            }
        } else {
            dispatch(fetchZones({ limit: 200 }));
            dispatch(fetchBuildingsList({ limit: 200 }));
        }
    }, [dispatch, siteId, zoneId]);

    // Fetch rooms with pagination
    useEffect(() => {
        let isCurrent = true;
        setLoadingMore(true);
        if (currentPage === 1) {
            setLocalRooms([]);
        }

        const limit = 12;
        const params = {
            limit,
            page: currentPage,
            company_id: 'unassigned'
        };
        if (buildingId) params.building_id = buildingId;
        else if (zoneId) params.zone_id = zoneId;
        else if (siteId) params.camp_id = siteId;

        dispatch(fetchRooms(params))
            .unwrap()
            .then((response) => {
                if (!isCurrent) return;
                const newItems = response.items || response.rooms || [];
                const total = response.totalItems || response.total || 0;

                setLocalRooms(prev => {
                    const combined = currentPage === 1 ? newItems : [...prev, ...newItems];
                    const unique = [];
                    const seen = new Set();
                    for (const item of combined) {
                        const id = item._id || item.id;
                        if (!seen.has(id)) {
                            seen.add(id);
                            unique.push(item);
                        }
                    }
                    setHasMore(unique.length < total && newItems.length >= limit);
                    return unique;
                });
            })
            .catch((err) => {
                console.error("Failed to load rooms:", err);
            })
            .finally(() => {
                if (isCurrent) setLoadingMore(false);
            });

        return () => {
            isCurrent = false;
        };
    }, [dispatch, siteId, zoneId, buildingId, currentPage, refreshTrigger]);

    const handleScroll = useCallback((e) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        if (scrollHeight - scrollTop - clientHeight < 20) {
            if (!loadingMore && hasMore) {
                setCurrentPage(prev => prev + 1);
            }
        }
    }, [loadingMore, hasMore]);

    const preAllocatedRoomIds = new Set((companyRooms || []).map(r => r._id || r.id));

    const updateParams = (newParams) => {
        const current = Object.fromEntries(searchParams.entries());
        setSearchParams({ ...current, ...newParams });
    };

    const handleSiteChange = useCallback((v) => {
        updateParams({ site_id: v, zone_id: '', building_id: '' });
        setCurrentPage(1);
    }, [searchParams]);

    const handleZoneChange = useCallback((v) => {
        updateParams({ zone_id: v, building_id: '' });
        setCurrentPage(1);
    }, [searchParams]);

    const handleBuildingChange = useCallback((v) => {
        updateParams({ building_id: v });
        setCurrentPage(1);
    }, [searchParams]);

    const filteredRooms = buildingId
        ? rooms.filter(r => r.building_id === buildingId || !r.building_id)
        : rooms;

    const toggleRoom = (id) => {
        setSelectedRoomIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const handleSave = async () => {
        if (selectedRoomIds.length === 0) return;
        setSaving(true);
        setSaveMsg('');
        try {
            await dispatch(assignToCompanyThunk({ companyId: company.id, data: { room_ids: selectedRoomIds } })).unwrap();
            setSaveMsg(`✓ ${selectedRoomIds.length} room(s) assigned to ${company.name}`);
            setSelectedRoomIds([]);
            dispatch(getCompanyRooms({ companyId: company.id, params: {} }));
            // Refresh available unassigned rooms
            setCurrentPage(1);
            setRefreshTrigger(prev => prev + 1);
        } catch (e) {
            console.error('Failed to assign rooms', e);
            setSaveMsg('Failed to assign rooms.');
        } finally {
            setSaving(false);
        }
    };

    const handleUnassignClick = (room) => {
        setRoomToUnassign(room);
    };

    const confirmUnassign = async () => {
        if (!roomToUnassign) return;
        const roomId = roomToUnassign._id || roomToUnassign.id;
        try {
            await dispatch(unassignFromCompanyThunk({ companyId: company.id, data: { room_ids: [roomId] } })).unwrap();
            dispatch(getCompanyRooms({ companyId: company.id, params: {} }));
            // Refresh available unassigned rooms
            setCurrentPage(1);
            setRefreshTrigger(prev => prev + 1);
            toast.success('Room unassigned successfully');
        } catch (e) {
            console.error('Failed to unassign room', e);
            toast.error(e?.message || e || 'Failed to unassign room');
        } finally {
            setRoomToUnassign(null);
        }
    };

    return (
        <div className="flex flex-col h-full min-h-0">
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 min-h-0">
                {/* Currently Allocated Rooms */}
                <div>
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Currently Assigned Rooms</h3>
                    {companyRoomsStatus === 'loading' ? (
                        <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 size={14} className="animate-spin" /> Loading…</div>
                    ) : companyRooms.length === 0 ? (
                        <p className="text-sm text-gray-400 dark:text-gray-500 italic">No rooms assigned yet.</p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {companyRooms.map(r => (
                                <div
                                    key={r._id || r.id}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-medium border border-indigo-100 dark:border-indigo-500/20 group"
                                >
                                    <BedDouble size={12} />
                                    <button
                                        onClick={() => navigate(`/client/rooms/${r._id || r.id}`, { state: { roomNumber: r.room_number, company_id: company.id || company._id } })}
                                        className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors flex items-center gap-1"
                                        title="Go to room details"
                                    >
                                        {r.room_number || r.room_name || r.name}
                                        <ExternalLink size={9} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </button>
                                    <button
                                        onClick={() => handleUnassignClick(r)}
                                        className="ml-1 p-0.5 rounded-md hover:bg-indigo-200 dark:hover:bg-indigo-500/30 text-indigo-500 dark:text-indigo-400 transition-colors"
                                        title="Unassign Room"
                                    >
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Assign New Rooms</h3>

                    {/* Cascade Filters */}
                    <div className="relative z-20 grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                        <SelectField
                            label="Site" id="alloc-site" value={siteId} onChange={handleSiteChange}
                            options={sites} placeholder="— Select Site —"
                        />
                        <SelectField
                            label="Zone" id="alloc-zone" value={zoneId} onChange={handleZoneChange}
                            options={zones} placeholder="— Select Zone —" disabled={!siteId}
                        />
                        <SelectField
                            label="Building" id="alloc-building" value={buildingId} onChange={handleBuildingChange}
                            options={buildings} placeholder="— Select Building —" disabled={!zoneId}
                        />
                    </div>

                    {/* Room Cards — Building-page style, 6 per row */}
                    <div
                        onScroll={handleScroll}
                        className="overflow-y-auto max-h-[260px] pr-1 mt-1"
                    >
                        {filteredRooms.length === 0 ? (
                            loadingMore && currentPage === 1 ? (
                                <div className="flex flex-col items-center justify-center py-12 gap-3">
                                    <div className="relative flex items-center justify-center">
                                        <div className="absolute w-10 h-10 rounded-full border-2 border-violet-500/20 animate-ping" />
                                        <div className="absolute w-12 h-12 rounded-full border-4 border-violet-500/10 animate-pulse" />
                                        <Loader2 size={24} className="animate-spin text-violet-500" />
                                    </div>
                                    <span className="text-sm text-gray-400 font-medium">Loading rooms…</span>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-400 italic">Select a building to see available rooms.</p>
                            )
                        ) : (
                            <>
                                <div className="grid grid-cols-6 gap-2">
                                    {filteredRooms.map(room => {
                                        const alreadyAssigned = preAllocatedRoomIds.has(room.id);
                                        const isSelected = selectedRoomIds.includes(room.id);

                                        // Same status logic as RoomCard.jsx
                                        const getStatus = (server_status, available_space, room_status_name) => {
                                            const s = Number(server_status);
                                            if (s === 0) return { label: 'Deactive', color: 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-500/20' };
                                            if (room_status_name) {
                                                const map = {
                                                    'To clean': 'bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-100 dark:border-sky-500/20',
                                                    'Out of service': 'bg-gray-50 dark:bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-100 dark:border-gray-500/20',
                                                    'Repair': 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-500/20',
                                                };
                                                return { label: room_status_name, color: map[room_status_name] || 'bg-slate-50 dark:bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-100 dark:border-slate-500/20' };
                                            }
                                            if (s === 2 || (s === 1 && Number(available_space) === 0))
                                                return { label: 'Occupied', color: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-500/20' };
                                            return { label: 'Available', color: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20' };
                                        };

                                        const roomStatus = alreadyAssigned
                                            ? { label: 'Assigned', color: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-500/20' }
                                            : getStatus(room.status, room.available_space, room.room_status?.name);

                                        const statusColor = roomStatus.color;
                                        const statusLabel = roomStatus.label;

                                        return (
                                            <div
                                                key={room.id}
                                                onClick={() => !alreadyAssigned && toggleRoom(room.id)}
                                                className={`group relative rounded-xl p-3 flex flex-col items-center justify-between border-2 transition-all duration-200 min-h-[120px] overflow-hidden ${alreadyAssigned
                                                    ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-300 dark:border-indigo-500/50 cursor-not-allowed'
                                                    : isSelected
                                                        ? 'bg-violet-50 dark:bg-violet-900/30 border-violet-500 dark:border-violet-400 cursor-pointer shadow-lg shadow-violet-500/20'
                                                        : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700/60 cursor-pointer hover:border-violet-300 dark:hover:border-violet-500/50 hover:shadow-md'
                                                    }`}
                                            >
                                                {/* Decorative bg circle */}
                                                <div className={`absolute top-0 left-0 w-12 h-12 rounded-br-full -ml-6 -mt-6 opacity-40 ${isSelected ? 'bg-violet-300 dark:bg-violet-500' : 'bg-gray-50 dark:bg-gray-700/40'}`} />

                                                {/* Top row: checkbox + status */}
                                                <div className="w-full flex justify-between items-start z-10">
                                                    {/* Checkbox indicator */}
                                                    <div className={`w-4 h-4 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${alreadyAssigned
                                                        ? 'bg-indigo-500 border-indigo-500'
                                                        : isSelected
                                                            ? 'bg-violet-500 border-violet-500'
                                                            : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-500'
                                                        }`}>
                                                        {(isSelected || alreadyAssigned) && (
                                                            <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
                                                                <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                    <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-bold border uppercase tracking-wider ${statusColor}`}>
                                                        {statusLabel}
                                                    </span>
                                                </div>

                                                {/* Room number big */}
                                                <div className="flex flex-col items-center z-10 py-1">
                                                    <span className={`text-2xl font-extrabold tracking-tight transition-all duration-300 ${isSelected ? 'text-violet-700 dark:text-violet-300 scale-110' : 'text-gray-800 dark:text-gray-100 group-hover:scale-105'
                                                        }`}>
                                                        {room.name}
                                                    </span>
                                              
                                                </div>

                                                {/* Beds row */}
                                                <div className={`mt-auto flex items-center gap-1.5 px-2 py-1 rounded-xl border w-full justify-center z-10 transition-colors ${isSelected
                                                    ? 'bg-violet-100 dark:bg-violet-500/20 border-violet-200 dark:border-violet-500/30'
                                                    : 'bg-gray-50 dark:bg-gray-700/50 border-gray-100 dark:border-gray-600/50'
                                                    }`}>
                                                    <BedDouble size={11} className={isSelected ? 'text-violet-500' : 'text-indigo-500'} strokeWidth={2.5} />
                                                    <span className="text-[10px] font-bold tracking-wide text-gray-600 dark:text-gray-300">
                                                        <span className="text-emerald-500">{room.available_space}</span>
                                                        <span className="text-gray-400"> / {room.occupancy}</span>
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                {loadingMore && currentPage > 1 && (
                                    <div className="flex justify-center items-center py-4 gap-2 text-xs text-violet-500 dark:text-violet-400 font-semibold">
                                        <Loader2 size={14} className="animate-spin" />
                                        Loading more rooms…
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Save Message */}
                {saveMsg && (
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-sm font-medium">
                        {saveMsg}
                    </div>
                )}

            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 border-t border-gray-100 dark:border-gray-700 p-5 bg-gray-50/30 dark:bg-gray-800/20">
                <button onClick={onClose} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                    Close
                </button>
                <button
                    onClick={handleSave}
                    disabled={saving || selectedRoomIds.length === 0}
                    className="btn bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 disabled:opacity-60 inline-flex items-center gap-2"
                >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <ChevronRight size={14} />}
                    {saving ? 'Saving…' : `Assign ${selectedRoomIds.length > 0 ? `(${selectedRoomIds.length})` : ''}`}
                </button>
            </div>

            {/* Unassign Confirmation Modal */}
            {roomToUnassign && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 w-full max-w-sm p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-500/10 flex items-center justify-center mb-4">
                                <X size={24} className="text-red-500" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Remove Room?</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                                Are you sure you want to remove <span className="font-semibold text-gray-800 dark:text-gray-200">{roomToUnassign.room_number || roomToUnassign.room_name || roomToUnassign.name}</span> from this company?
                            </p>
                            <div className="flex w-full gap-3">
                                <button
                                    onClick={() => setRoomToUnassign(null)}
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

export default CompanyRoomAllocation;
