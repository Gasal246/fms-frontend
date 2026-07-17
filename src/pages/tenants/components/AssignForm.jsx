import React, { memo, useMemo, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { MapPin, Layers, Building2, DoorOpen, BedDouble, CheckCircle2, Lock, Loader2, AlertCircle } from 'lucide-react';

// APIs
import { getCamps } from '../../../features/camps/campAPI';
import { getZones } from '../../../features/zones/zoneAPI';
import { getBuildings } from '../../../features/buildings/buildingAPI';
import { getRooms } from '../../../features/rooms/roomAPI';
import { getBeds } from '../../../features/beds/bedAPI';
import { updateBed, createBed } from '../../../features/beds/bedThunk';
import DropdownClassic from '../../../components/DropdownClassic';
import { useToast } from '../../../context/ToastContext';

const labelCls = "block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2";

// Grayed-out placeholder shown when a step is locked
const LockedDropdown = ({ placeholder }) => (
    <button
        type="button"
        disabled
        className="btn justify-between w-full bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-700/40 text-gray-300 dark:text-gray-600 cursor-not-allowed"
    >
        <span className="text-sm">{placeholder}</span>
        <svg className="shrink-0 ml-1 fill-current" width="11" height="7" viewBox="0 0 11 7">
            <path d="M5.4 6.8L0 1.4 1.4 0l4 4 4-4 1.4 1.4z" />
        </svg>
    </button>
);

const STEPS = [
    { key: 'siteId', label: 'Site', icon: MapPin },
    { key: 'zoneId', label: 'Zone', icon: Layers },
    { key: 'buildingId', label: 'Building', icon: Building2 },
    { key: 'roomId', label: 'Room', icon: DoorOpen },
    { key: 'bedId', label: 'Bed', icon: BedDouble },
];

const AssignForm = memo(({ assignForm, setAssignForm, onSubmit, onCancel, selectedTenant }) => {
    const dispatch = useDispatch();
    const toast = useToast();

    // ─── Local state for dropdown options ──────────────────────
    const [campsLocal, setCampsLocal] = useState([]);
    const [zonesLocal, setZonesLocal] = useState([]);
    const [buildingsLocal, setBuildingsLocal] = useState([]);
    const [roomsLocal, setRoomsLocal] = useState([]);

    // Bed state: virtual slots + occupied DB beds
    const [roomOccupancy, setRoomOccupancy] = useState(0);
    const [existingBeds, setExistingBeds] = useState([]);

    // Bed-name mini-modal state
    const [bedNameModal, setBedNameModal] = useState(false);
    const [bedNameInput, setBedNameInput] = useState('');
    const [bedNameError, setBedNameError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [confirmCompanyModalOpen, setConfirmCompanyModalOpen] = useState(false);

    // ─── Initial Fetch (Camps) ─────────────────────────────────
    useEffect(() => {
        const fetchCampsData = async () => {
            try {
                const { data } = await getCamps();
                setCampsLocal(data.items || (Array.isArray(data) ? data : []));
            } catch (err) { console.error(err); }
        };
        fetchCampsData();
    }, []);

    // ─── Dynamic Fetching ──────────────────────────────────────
    useEffect(() => {
        if (assignForm.siteId) {
            const fetchZonesData = async () => {
                try {
                    const data = await getZones({ camp_id: assignForm.siteId });
                    setZonesLocal(data.items || (Array.isArray(data) ? data : []));
                } catch (err) { console.error(err); }
            };
            fetchZonesData();
        } else {
            setZonesLocal([]);
        }
    }, [assignForm.siteId]);

    useEffect(() => {
        if (assignForm.zoneId) {
            const fetchBuildingsData = async () => {
                try {
                    const data = await getBuildings({ camp_id: assignForm.siteId, zone_id: assignForm.zoneId });
                    setBuildingsLocal(data.items || (Array.isArray(data) ? data : []));
                } catch (err) { console.error(err); }
            };
            fetchBuildingsData();
        } else {
            setBuildingsLocal([]);
        }
    }, [assignForm.zoneId, assignForm.siteId]);

    useEffect(() => {
        if (assignForm.buildingId) {
            const fetchRoomsData = async () => {
                try {
                    const data = await getRooms({ building_id: assignForm.buildingId });
                    setRoomsLocal(data.items || (Array.isArray(data) ? data : []));
                } catch (err) { console.error(err); }
            };
            fetchRoomsData();
        } else {
            setRoomsLocal([]);
        }
    }, [assignForm.buildingId]);

    // When a room is selected: get its occupancy + fetch any existing DB beds
    useEffect(() => {
        if (assignForm.roomId) {
            // Occupancy from the already-fetched room list
            const room = roomsLocal.find(r => (r.id || r._id) === assignForm.roomId);
            const occ = Number(
                room?.occupancy ||
                room?.capacity ||
                room?.total_beds ||
                room?.totalBeds ||
                room?.beds_count ||
                0
            );

            setRoomOccupancy(occ);

            // Fetch existing beds for this room from DB
            const fetchExistingBeds = async () => {
                try {
                    const response = await getBeds({ room_id: assignForm.roomId });
                    const data = response?.data || response;
                    const items = data?.items || (Array.isArray(data) ? data : []);
                    setExistingBeds(items);

                } catch (err) {
                    console.error(err);
                    setExistingBeds([]);
                }
            };
            fetchExistingBeds();
        } else {
            setRoomOccupancy(0);
            setExistingBeds([]);
        }
    }, [assignForm.roomId, roomsLocal]);

    // ─── Options Mappings ──────────────────────────────────────
    const campOptions = useMemo(() => [
        { id: '', value: 'Select Site' },
        ...campsLocal.map((camp) => ({ id: camp.id || camp._id, value: camp.camp_name || camp.name }))
    ], [campsLocal]);

    const zoneOptions = useMemo(() => [
        { id: '', value: 'Select Zone' },
        ...zonesLocal.map((zone) => ({ id: zone.id || zone._id, value: zone.zone_name || zone.name }))
    ], [zonesLocal]);

    const buildingOptions = useMemo(() => [
        { id: '', value: 'Select Building' },
        ...buildingsLocal.map((build) => ({ id: build.id || build._id, value: build.building_name || build.name }))
    ], [buildingsLocal]);

    const roomOptions = useMemo(() => [
        { id: '', value: 'Select Room' },
        ...roomsLocal
            .filter((room) => Number(room.status) !== 0)
            .map((room) => ({ id: room.id || room._id, value: room.room_number || room.room_name || room.name }))
    ], [roomsLocal]);

    // ─── Virtual Bed Slots ─────────────────────────────────────
    // Map ALL DB beds to slots (regardless of tenant), then fill remaining with virtual
    const bedSlots = useMemo(() => {
        if (!roomOccupancy) return [];

        // Sort ALL existing DB beds oldest-first / ascending order
        const allSortedBeds = [...existingBeds].sort((a, b) => {
            const valA = a.bed_number || a.number || '';
            const valB = b.bed_number || b.number || '';
            if (valA && valB) {
                const numA = parseFloat(valA);
                const numB = parseFloat(valB);
                if (!isNaN(numA) && !isNaN(numB)) {
                    return numA - numB;
                }
                return String(valA).localeCompare(String(valB));
            }
            if (valA) return -1;
            if (valB) return 1;
            const dateA = new Date(a.createdAt || 0);
            const dateB = new Date(b.createdAt || 0);
            if (dateA - dateB !== 0) {
                return dateA - dateB;
            }
            return String(a._id || a.id || '').localeCompare(String(b._id || b.id || ''));
        });

        return Array.from({ length: roomOccupancy }, (_, i) => {
            const slotNum = i + 1;
            const dbBed = allSortedBeds[i]; // may be undefined for virtual slots
            const isOccupied = !!(dbBed?.tenant_id); // occupied only if tenant assigned
            const tenantName = dbBed?.tenant_id?.name || dbBed?.tenant_id?.user_name || null;
            const bedNumber = dbBed?.bed_number || null; // DB-stored bed label

            return {
                slotNum,
                dbId: dbBed ? (dbBed.id || dbBed._id) : null,
                bed_number: bedNumber,
                isOccupied,
                tenantName,
                type: dbBed?.type || 'SINGLE_BED'
            };
        });
    }, [roomOccupancy, existingBeds]);


    const handleChange = (stepIdx, id) => {
        const val = id || '';
        const resetKeys = STEPS.slice(stepIdx + 1).map(s => s.key);
        const patch = { [STEPS[stepIdx].key]: val };
        resetKeys.forEach(k => { patch[k] = ''; });
        setAssignForm(prev => ({ ...prev, ...patch }));
    };

    const handleBedSelect = (slot) => {
        if (slot.isOccupied) return;
        if (!slot.dbId) {
            toast.warning("Cannot assign. It is an unverified bed.");
            return;
        }
        const bedId = slot.dbId || String(slot.slotNum);
        // Store slotNum AND existing bedNumber for use in submit
        setAssignForm(prev => ({ ...prev, bedId, bedNumber: slot.slotNum, bedLabel: slot.bed_number }));
    };

    // ─── Submit — calls updateBed (or createBed first for virtual slots) ─
    const handleSubmitClick = () => {
        if (!assignForm.bedId) return;

        const selectedRoom = roomsLocal.find(r => String(r.id || r._id) === String(assignForm.roomId));
        const roomCompanyId = selectedRoom?.company_id;
        const tenantCompanyId = selectedTenant?.company_id;

        const getSafeId = (val) => {
            if (!val) return null;
            if (typeof val === 'string') return val;
            if (val._id) return String(val._id);
            if (val.id) return String(val.id);
            return String(val);
        };

        const safeRoomCompanyId = getSafeId(roomCompanyId);
        const safeTenantCompanyId = getSafeId(tenantCompanyId);

        if (safeRoomCompanyId && safeTenantCompanyId !== safeRoomCompanyId) {
            setConfirmCompanyModalOpen(true);
            return;
        }

        executeProceed();
    };

    const executeProceed = () => {
        const slot = bedSlots.find(s => String(s.dbId || s.slotNum) === String(assignForm.bedId));

        const defaultName = slot?.bed_number || (roomName ? `${roomName}/${slot?.slotNum}` : `Bed ${slot?.slotNum}`);
        if (!slot?.dbId || !slot.bed_number) {
            setBedNameInput(defaultName);
            setBedNameError('');
            setBedNameModal(true);
        } else {
            // Bed exists in DB with a name — assign directly
            doAssign(slot.dbId, slot.bed_number);
        }
    };

    const doAssign = async (bedId, bedNameOverride) => {
        if (!selectedTenant) return;
        setIsSubmitting(true);
        try {
            const slot = bedSlots.find(s => String(s.dbId || s.slotNum) === String(assignForm.bedId));
            let resolvedBedId = bedId;

            // Virtual slot — create the bed first
            if (!resolvedBedId) {
                const created = await dispatch(createBed({
                    room_id: assignForm.roomId,
                    bed_number: bedNameOverride || (roomName ? `${roomName}/${slot?.slotNum}` : `Bed ${slot?.slotNum}`),
                    tenant_id: selectedTenant._id || selectedTenant.id,
                })).unwrap();
                resolvedBedId = created?.bed?.id || created?.bed?._id || created?.id || created?._id;
            }

            // Assign the tenant to the bed (use the slot's stored bed_number if available)
            await dispatch(updateBed({
                tenant_id: selectedTenant._id || selectedTenant.id,
                assignment_date: new Date().toISOString().split('T')[0],
                bed_number: bedNameOverride || slot?.bed_number || (roomName ? `${roomName}/${slot?.slotNum}` : `Bed ${slot?.slotNum}`),
                room_id: assignForm.roomId,
                camp_id: assignForm.siteId,
                zone_id: assignForm.zoneId,
                building_id: assignForm.buildingId,
            }, resolvedBedId)).unwrap();

            setBedNameModal(false);
            toast.success('Tenant assigned to bed successfully!');
            onSubmit();
        } catch (err) {
            console.error('Assignment failed:', err);
            toast.error(err?.message || 'Assignment failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleConfirmBedName = () => {
        const trimmed = bedNameInput.trim();
        if (!trimmed) {
            setBedNameError('Please enter a bed name or number.');
            return;
        }
        doAssign(null, trimmed);
    };

    const isUnlocked = (i) => {
        if (i === 0) return true;
        return !!assignForm[STEPS[i - 1].key];
    };
    const stepsCompleted = STEPS.filter(s => !!assignForm[s.key]).length;

    const siteName = campOptions.find(s => s.id === assignForm.siteId)?.value;
    const zoneName = zoneOptions.find(z => z.id === assignForm.zoneId)?.value;
    const buildingName = buildingOptions.find(b => b.id === assignForm.buildingId)?.value;
    const roomName = roomOptions.find(r => r.id === assignForm.roomId)?.value;
    const selectedSlot = bedSlots.find(s => String(s.dbId || s.slotNum) === String(assignForm.bedId));
    const bedName = selectedSlot ? `Bed ${selectedSlot.slotNum}` : '';

    return (
        <>
            {/* Header progress bar */}
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-1.5">
                    {STEPS.map((step, i) => {
                        const done = !!assignForm[step.key];
                        const active = !done && isUnlocked(i);
                        return (
                            <React.Fragment key={step.key}>
                                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-200
                                    ${done ? 'bg-violet-500 text-white'
                                        : active ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-500 ring-1 ring-violet-300 dark:ring-violet-500/30'
                                            : 'bg-gray-100 dark:bg-gray-700/60 text-gray-400 dark:text-gray-500'}`}
                                >
                                    {done ? <CheckCircle2 size={11} /> : <step.icon size={11} />}
                                    <span className="hidden sm:inline">{step.label}</span>
                                </div>
                                {i < 4 && (
                                    <div className={`flex-1 h-px transition-colors duration-300 ${i < stepsCompleted ? 'bg-violet-400' : 'bg-gray-200 dark:bg-gray-700'}`} />
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>

            {/* Form body */}
            <div className="px-6 py-5">
                <div className="grid grid-cols-2 gap-x-5 gap-y-5">

                    {/* Site */}
                    <div>
                        <label className={labelCls}><MapPin size={10} className="inline mr-1 text-violet-400" />Site</label>
                        <DropdownClassic
                            options={campOptions}
                            selected={assignForm.siteId}
                            setSelected={(id) => handleChange(0, id)}
                        />
                    </div>

                    {/* Zone */}
                    <div>
                        <label className={labelCls}><Layers size={10} className="inline mr-1 text-violet-400" />Zone</label>
                        {isUnlocked(1)
                            ? <DropdownClassic options={zoneOptions} selected={assignForm.zoneId} setSelected={(id) => handleChange(1, id)} />
                            : <LockedDropdown placeholder="Select Zone" />
                        }
                    </div>

                    {/* Building */}
                    <div>
                        <label className={labelCls}><Building2 size={10} className="inline mr-1 text-violet-400" />Building</label>
                        {isUnlocked(2)
                            ? <DropdownClassic options={buildingOptions} selected={assignForm.buildingId} setSelected={(id) => handleChange(2, id)} />
                            : <LockedDropdown placeholder="Select Building" />
                        }
                    </div>

                    {/* Room */}
                    <div>
                        <label className={labelCls}><DoorOpen size={10} className="inline mr-1 text-violet-400" />Room</label>
                        {isUnlocked(3)
                            ? <DropdownClassic options={roomOptions} selected={assignForm.roomId} setSelected={(id) => handleChange(3, id)} />
                            : <LockedDropdown placeholder="Select Room" />
                        }
                    </div>
                </div>

                {/* Bed Picker — Visual grid of slots */}
                {isUnlocked(4) && (
                    <div className="mt-5">
                        <label className={labelCls}>
                            <BedDouble size={10} className="inline mr-1 text-violet-400" />
                            Bed — select an available slot
                        </label>

                        {bedSlots.length === 0 ? (
                            <div className="flex items-center justify-center h-20 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 text-sm text-gray-400 dark:text-gray-500">
                                {assignForm.roomId ? 'Loading bed slots…' : 'Select a room first'}
                            </div>
                        ) : (
                            <div className="grid grid-cols-4 gap-3 mt-2">
                                {bedSlots.map(slot => {
                                    const isSelected = String(assignForm.bedId) === String(slot.dbId || slot.slotNum);
                                    const hasRealName = slot.bed_number && slot.bed_number !== 'N/A';
                                    const displayLabel = hasRealName
                                        ? (!isNaN(Number(slot.bed_number)) ? `Bed ${slot.bed_number}` : slot.bed_number)
                                        : (roomName ? `${roomName}/${slot.slotNum}` : `Bed ${slot.slotNum}`);
                                    const needsName = slot.dbId && !slot.bed_number && !slot.isOccupied;
                                    return (
                                        <button
                                            key={slot.slotNum}
                                            type="button"
                                            disabled={slot.isOccupied}
                                            onClick={() => handleBedSelect(slot)}
                                            className={`relative flex flex-col items-center justify-center gap-1.5 py-4 px-2 rounded-xl border-2 transition-all duration-200 text-sm font-semibold w-full
                                                ${slot.isOccupied
                                                    ? 'border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-900/10 text-red-400 dark:text-red-500 cursor-not-allowed'
                                                    : !slot.dbId
                                                        ? 'border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30 text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-60'
                                                        : isSelected
                                                            ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 shadow-sm shadow-violet-200 dark:shadow-violet-900/20'
                                                            : 'border-gray-200 dark:border-gray-700 hover:border-violet-300 dark:hover:border-violet-600 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400'
                                                }`}
                                        >
                                            {slot.isOccupied
                                                ? <Lock size={16} className="text-red-400 dark:text-red-500" />
                                                : isSelected
                                                    ? <CheckCircle2 size={16} className="text-violet-500" />
                                                    : <BedDouble size={16} />
                                            }
                                            <span className="truncate max-w-full px-1 text-center text-xs leading-tight">{displayLabel}</span>
                                            {slot.dbId && (
                                                <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 leading-none">
                                                    {{
                                                        SINGLE_BED: "Single",
                                                        BUNK_UPPER: "Bunk Upper",
                                                        BUNK_LOWER: "Bunk Lower"
                                                    }[slot.type] || "Single"}
                                                </span>
                                            )}
                                            {slot.isOccupied ? (
                                                <span className="text-[10px] font-medium text-red-400 dark:text-red-500 leading-none truncate max-w-full px-1 text-center">
                                                    {slot.tenantName || 'Occupied'}
                                                </span>
                                            ) : !slot.dbId ? (
                                                <span className="text-[10px] font-medium text-gray-400 leading-none">Unverified</span>
                                            ) : needsName ? (
                                                <span className="text-[10px] font-medium text-amber-500 leading-none">Needs Name</span>
                                            ) : isSelected ? (
                                                <span className="text-[10px] font-medium text-violet-500 leading-none">Selected</span>
                                            ) : (
                                                <span className="text-[10px] font-medium text-emerald-500 leading-none">Available</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Capacity summary */}
                        {bedSlots.length > 0 && (
                            <div className="mt-3 flex items-center gap-4 text-xs text-gray-400 dark:text-gray-500">
                                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-gray-200 dark:bg-gray-700 inline-block" /> Available: {bedSlots.filter(s => !s.isOccupied).length}</span>
                                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-300 dark:bg-red-700 inline-block" /> Occupied: {bedSlots.filter(s => s.isOccupied).length}</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Summary strip */}
                {assignForm.bedId && (
                    <div className="mt-5 p-3 rounded-lg bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/25 text-xs text-violet-700 dark:text-violet-300 flex items-center gap-2">
                        <CheckCircle2 size={14} className="text-violet-500 shrink-0" />
                        <span>
                            Ready to assign — <span className="font-semibold">
                                {siteName} &rsaquo;&nbsp;{zoneName} &rsaquo;&nbsp;{buildingName} &rsaquo;&nbsp;{roomName} &rsaquo;&nbsp;{bedName}
                            </span>
                        </span>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800">
                <div className="flex justify-end gap-2">
                    <button onClick={onCancel} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 text-gray-600 dark:text-gray-300">
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmitClick}
                        disabled={!assignForm.bedId || isSubmitting}
                        className="btn bg-violet-500 hover:bg-violet-600 text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isSubmitting ? (
                            <><Loader2 size={14} className="animate-spin" /><span>Assigning...</span></>
                        ) : (
                            <span>Confirm Assignment</span>
                        )}
                    </button>
                </div>
            </div>

            {/* ─── Bed-Name Mini-Modal ──────────────────────────────── */}
            {bedNameModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={() => !isSubmitting && setBedNameModal(false)}
                    />
                    <div className="relative z-10 w-full max-w-sm mx-4 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
                        {/* Header */}
                        <div className="px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
                                    <BedDouble size={18} className="text-violet-500" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">Name This Bed</h3>
                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Give this bed a label before assigning</p>
                                </div>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="px-5 py-4">
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                                Bed Name / Number
                            </label>
                            <input
                                autoFocus
                                type="text"
                                placeholder="e.g. Bed A-1"
                                value={bedNameInput}
                                onChange={(e) => {
                                    setBedNameInput(e.target.value);
                                    if (e.target.value.trim()) setBedNameError('');
                                }}
                                onKeyDown={(e) => e.key === 'Enter' && handleConfirmBedName()}
                                className={`w-full px-4 py-2.5 rounded-xl border text-sm font-medium bg-gray-50 dark:bg-gray-800 dark:text-gray-200 outline-none transition-all
                                    ${bedNameError
                                        ? 'border-red-400 focus:ring-2 focus:ring-red-500/20'
                                        : 'border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400'}`}
                            />
                            {bedNameError && (
                                <p className="mt-1.5 text-[11px] text-red-500 font-semibold flex items-center gap-1">
                                    <AlertCircle size={11} /> {bedNameError}
                                </p>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="px-5 pb-5 flex justify-end gap-2">
                            <button
                                onClick={() => setBedNameModal(false)}
                                disabled={isSubmitting}
                                className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-sm"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleConfirmBedName}
                                disabled={isSubmitting}
                                className="btn bg-violet-500 hover:bg-violet-600 text-white text-sm flex items-center gap-2 disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <><Loader2 size={13} className="animate-spin" /><span>Assigning...</span></>
                                ) : (
                                    <span>Confirm &amp; Assign</span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Company Mismatch Mini-Modal ───────────────────────── */}
            {confirmCompanyModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={() => !isSubmitting && setConfirmCompanyModalOpen(false)}
                    />
                    <div className="relative z-10 w-full max-w-sm mx-4 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
                        <div className="px-6 py-6 text-center">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-500 mb-4 shadow-sm border border-amber-100 dark:border-amber-800/50">
                                <AlertCircle size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Company Mismatch</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-[280px] mx-auto">
                                This room is assigned to a company, but the selected tenant is not under that company. Are you sure you want to assign them to this room?
                            </p>
                            <div className="flex flex-col sm:flex-row-reverse gap-3">
                                <button
                                    onClick={() => {
                                        setConfirmCompanyModalOpen(false);
                                        executeProceed();
                                    }}
                                    disabled={isSubmitting}
                                    className={`flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-violet-500/20 active:scale-95 flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                                >
                                    {isSubmitting ? <><Loader2 size={16} className="animate-spin" /><span>Assigning...</span></> : 'Yes, Assign Anyway'}
                                </button>
                                <button
                                    onClick={() => setConfirmCompanyModalOpen(false)}
                                    disabled={isSubmitting}
                                    className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 font-semibold text-sm transition-all duration-200 active:scale-95"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
});

AssignForm.displayName = 'AssignForm';

export default AssignForm;
