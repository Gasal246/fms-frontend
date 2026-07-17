import React, { useEffect, useMemo, memo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BedDouble, Users, Maximize, MapPin, Building2, Layers, User, ExternalLink, ArrowRight, Loader2, Bed, Globe, Map } from 'lucide-react';
import { fetchBeds, clearBeds, createBed } from '../../../../features/beds/bedSlice';
import { fetchRoomDetail, clearCurrentRoom } from '../../../../features/rooms/roomSlice';
import { fetchCountryStates } from '../../../../features/country_states/countryStatesThunk';
import { useNavigate } from 'react-router-dom';
import { usePermissions } from '../../../../hooks/usePermissions';
import { useToast } from '../../../../context/ToastContext';
import ModalBasic from '../../../../components/ModalBasic';
import DropdownClassic from '../../../../components/DropdownClassic';

import { Skeleton } from '../../../../components/Skeleton';

const InfoItem = ({ icon: Icon, label, value, colorClass = "text-violet-500" }) => (
    <div className="p-3 rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700/60">
        <div className="flex items-center gap-2 mb-1.5 text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
            {Icon && <Icon size={12} className={colorClass} />}
            {label}
        </div>
        <div className="text-xs font-bold text-gray-800 dark:text-gray-100">{value ?? 'N/A'}</div>
    </div>
);

const formatSummary = (arr) => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) return 'Empty';
    return arr.map(item => {
        const parts = item.split(':');
        if (parts.length === 2) {
            return `${parts[0]} (${parts[1]})`;
        }
        return item;
    }).join(', ');
};

const formatCountryState = (arr, countryStatesList) => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) return 'Empty';
    const lookup = {};
    if (Array.isArray(countryStatesList)) {
        countryStatesList.forEach(item => {
            if (item.country_state_name && item.nationality_name) {
                if (item.country_state_name) {
                    lookup[item.country_state_name.toLowerCase()] = item.nationality_name;
                }
            }
        });
    }
    return arr.map(item => {
        const parts = item.split(':');
        if (parts.length === 2) {
            const state = parts[0];
            const count = parts[1];
            const nationality = state ? lookup[state.toLowerCase()] : undefined;
            if (nationality) {
                return `${nationality} - ${state} (${count})`;
            }
            return `${state} (${count})`;
        }
        return item;
    }).join(', ');
};

const parseSummaryToArray = (arr) => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) return [];
    return arr.map(item => {
        const parts = item.split(':');
        if (parts.length === 2) {
            return { label: parts[0], count: parseInt(parts[1], 10) };
        }
        return { label: item, count: null };
    });
};

const parseCountryStateToArray = (arr, countryStatesList) => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) return [];
    const lookup = {};
    if (Array.isArray(countryStatesList)) {
        countryStatesList.forEach(item => {
            if (item.country_state_name && item.nationality_name) {
                if (item.country_state_name) {
                    lookup[item.country_state_name.toLowerCase()] = item.nationality_name;
                }
            }
        });
    }
    return arr.map(item => {
        const parts = item.split(':');
        if (parts.length === 2) {
            const state = parts[0];
            const count = parseInt(parts[1], 10);
            const nationality = state ? lookup[state.toLowerCase()] : undefined;
            if (nationality) {
                return { label: `${nationality} - ${state}`, count };
            }
            return { label: state, count };
        }
        return { label: item, count: null };
    });
};

const DemographicSection = ({ title, icon: Icon, items, colorClass = "text-teal-500" }) => {
    if (!items || items.length === 0) return null;
    
    return (
        <div className="p-3.5 rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700/60 transition-all duration-300">
            <style>
                {`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 5px;
                    height: 5px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 10px;
                }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #334155;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #94a3b8;
                }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #475569;
                }
                `}
            </style>
            <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                    {Icon && <Icon size={12} className={colorClass} />}
                    {title}
                </div>
                <span className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800/80 px-2 py-0.5 rounded-md border border-gray-100 dark:border-gray-700/50">
                    {items.length} {items.length === 1 ? 'Entry' : 'Entries'}
                </span>
            </div>
            
            <div className="max-h-[68px] overflow-y-auto custom-scrollbar pr-1">
                <div className="flex flex-wrap gap-2">
                    {items.map((item, idx) => (
                        <div 
                            key={idx} 
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-xs font-semibold text-gray-700 dark:text-gray-300 shadow-sm transition-all hover:border-gray-200 dark:hover:border-gray-600"
                        >
                            <span>{item.label}</span>
                            {item.count !== null && (
                                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[9px] font-bold text-white bg-slate-500/80 dark:bg-slate-600/80 rounded-full">
                                    {item.count}
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const RoomDetail = ({ roomId, autoManageBeds, onAutoManageComplete, companyId }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const toast = useToast();
    const { canViewBeds } = usePermissions();
    const [isNavigating, setIsNavigating] = useState(false);
    
    // Modal states
    const [showBedModal, setShowBedModal] = useState(false);
    const [bedNumbers, setBedNumbers] = useState([]);
    const [bedTypesState, setBedTypesState] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { currentRoom: room, detailStatus, detailError } = useSelector((state) => state.rooms);
    const { countryStates } = useSelector((state) => state.countryStates || { countryStates: [] });
    const isLoading = detailStatus === 'loading';

    const nationalityItems = useMemo(() => parseSummaryToArray(room?.nationality), [room?.nationality]);
    const stateItems = useMemo(() => parseCountryStateToArray(room?.country_state, countryStates), [room?.country_state, countryStates]);

    const handleManageDetails = async () => {
        if (!room) return;
        setIsNavigating(true);
        try {
            // Check if beds exist for this room
            const bedsData = await dispatch(fetchBeds({ room_id: room.id || room._id })).unwrap();
            const beds = bedsData.items || bedsData.beds || bedsData || [];
            
            const capacity = parseInt(room.occupancy || room.capacity || 0);
            
            if (beds.length < capacity) {
                const missing = capacity - beds.length;
                const prefix = `${room.room_number}-`;
                setBedNumbers(new Array(missing).fill(prefix));
                setBedTypesState(new Array(missing).fill(''));
                setShowBedModal(true);
                setIsNavigating(false);
            } else {
                navigate(`/client/rooms/${room.id || room._id}`, { state: { roomNumber: room.room_number, company_id: companyId } });
            }
        } catch (error) {
            console.error("Failed to check beds", error);
            // Proceed anyway if check fails
            navigate(`/client/rooms/${room.id || room._id}`, { state: { roomNumber: room.room_number, company_id: companyId } });
        }
    };

    const handleBedNumberChange = (index, value) => {
        const prefix = `${room.room_number}-`;
        const newNumbers = [...bedNumbers];
        if (value.startsWith(prefix)) {
            newNumbers[index] = value;
            setBedNumbers(newNumbers);
        } else if (value.length < prefix.length) {
            newNumbers[index] = prefix;
            setBedNumbers(newNumbers);
        }
    };

    const handleBedTypeChange = (index, value) => {
        const newTypes = [...bedTypesState];
        newTypes[index] = value;
        setBedTypesState(newTypes);
    };

    const handleCreateBeds = async () => {
        const prefix = `${room.room_number}-`;
        // Validate all inputs are filled beyond the prefix
        if (bedNumbers.some(num => num.trim() === prefix || !num.trim())) {
            toast.error("Please fill all bed numbers");
            return;
        }

        if (bedTypesState.some(type => !type)) {
            toast.error("Please select a bed type for all beds");
            return;
        }

        setIsSubmitting(true);
        try {
            await Promise.all(
                bedNumbers.map((num, idx) => 
                    dispatch(createBed({ 
                        room_id: room.id || room._id, 
                        bed_number: num.trim(),
                        status: 'available',
                        type: bedTypesState[idx] || 'SINGLE_BED'
                    })).unwrap()
                )
            );
            toast.success("Beds created successfully");
            setShowBedModal(false);
            navigate(`/client/rooms/${room.id || room._id}`, { state: { roomNumber: room.room_number, company_id: companyId } });
        } catch (error) {
            console.error("Failed to create beds", error);
            toast.error(error?.message || "Failed to create beds");
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        if (roomId) {
            dispatch(fetchRoomDetail(roomId));
            dispatch(fetchCountryStates());
        }
        return () => {
            dispatch(clearCurrentRoom());
        };
    }, [dispatch, roomId]);

    useEffect(() => {
        if (autoManageBeds && room && !isLoading && roomId === (room.id || room._id)) {
            handleManageDetails();
            if (onAutoManageComplete) onAutoManageComplete();
        }
    }, [autoManageBeds, room, isLoading, roomId, onAutoManageComplete]);

    const statusLabel = useMemo(() => {
        if (!room) return 'N/A';
        if (room.room_status?.name) return room.room_status.name;
        const s = Number(room.status);
        if (s === 0) return 'Deactive';
        if (s === 2 || (s === 1 && Number(room.available_space) === 0)) return 'Occupied';
        return 'Available';
    }, [room]);

    if (isLoading) {
        return (
            <div className="px-5 pb-5 space-y-6 animate-pulse">
                {/* Header Skeleton */}
                <div className="flex items-center justify-between pb-5 border-b border-gray-100 dark:border-gray-800">
                    <div className="space-y-2">
                        <Skeleton className="h-3 w-24" />
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-8 w-44" />
                            <Skeleton className="h-5 w-20 rounded-full" />
                        </div>
                    </div>
                    <Skeleton className="h-6 w-24 rounded-full" />
                </div>

                {/* Stats Grid Skeleton */}
                <div className="grid grid-cols-2 gap-4">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="p-3 rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700/60 space-y-2.5">
                            <div className="flex items-center gap-2">
                                <Skeleton className="h-3 w-3 rounded-full" />
                                <Skeleton className="h-2.5 w-16" />
                            </div>
                            <Skeleton className="h-4 w-full max-w-[100px]" />
                        </div>
                    ))}
                </div>

                {/* Footer Skeleton */}
                <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                    <Skeleton className="h-12 w-full rounded-xl" />
                </div>
            </div>
        );
    }

    if (detailStatus === 'failed') {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="w-12 h-12 bg-rose-50 dark:bg-rose-500/10 rounded-full flex items-center justify-center mb-4 border border-rose-100 dark:border-rose-500/20">
                    <span className="text-rose-500 text-xl font-bold">!</span>
                </div>
                <h3 className="text-gray-800 dark:text-gray-100 font-bold mb-1">Failed to load</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-[200px]">{detailError || 'Something went wrong while fetching room information'}</p>
            </div>
        );
    }

    if (!room) return <div className="p-20 text-center text-gray-400 font-medium tracking-wide">Room data not found</div>;

    const occupiedCount = (room.occupancy || 0) - (room.available_space || 0);

    return (
        <div className="px-5 pb-5 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between pb-5 border-b border-gray-100 dark:border-gray-800">
                <div>
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest block mb-1">Detailed Profile</span>
                    <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Room {room.room_number}</h2>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider
                            ${statusLabel === 'Available' ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' :
                                statusLabel === 'Occupied' ? 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20' :
                                    'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'}`}>
                            {statusLabel}
                        </span>
                    </div>
                </div>
                <div className="text-right">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-100 dark:border-violet-500/20`}>
                        {room.room_type || 'Standard'}
                    </span>
                </div>
            </div>

            {/* Quick Stats Grid - More Aligned */}
            <div className="grid grid-cols-2 gap-4">
                <InfoItem icon={MapPin} label="Camp" value={room.camp_id?.camp_name} colorClass="text-rose-500" />
                <InfoItem icon={Layers} label="Zone" value={room.zone_id?.zone_name} colorClass="text-amber-500" />
                <InfoItem icon={Building2} label="Building" value={room.building_id?.building_name} colorClass="text-indigo-500" />
                <InfoItem icon={Layers} label="Floor" value={room?.floor} colorClass="text-blue-500" />
                <InfoItem icon={BedDouble} label="Capacity" value={`${room?.occupancy || 0} Beds`} colorClass="text-violet-500" />
                <InfoItem icon={Users} label="Occupied" value={`${occupiedCount} Tenants`} colorClass="text-emerald-500" />
            </div>

            {/* Demographics Breakdown */}
            {(nationalityItems.length > 0 || stateItems.length > 0) && (
                <div className="space-y-3.5 pt-1">
                    <DemographicSection 
                        title="Nationality Breakdown" 
                        icon={Globe} 
                        items={nationalityItems} 
                        colorClass="text-teal-500" 
                    />
                    <DemographicSection 
                        title="State Breakdown" 
                        icon={Map} 
                        items={stateItems} 
                        colorClass="text-sky-500" 
                    />
                </div>
            )}

            {/* Footer Action - Aligned and Refined */}
            {canViewBeds && (
                <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                    <button
                        onClick={handleManageDetails}
                        disabled={isNavigating}
                        className={`w-full py-3.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold text-[11px] uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-violet-500/20 active:scale-[0.98] ${isNavigating ? 'opacity-80 cursor-wait' : ''}`}
                    >
                        {isNavigating ? (
                            <Loader2 size={14} className="animate-spin" />
                        ) : (
                            <ExternalLink size={14} />
                        )}
                        {isNavigating ? 'Loading Details...' : 'Manage Full Room Details'}
                        {!isNavigating && <ArrowRight size={14} className="ml-0.5" />}
                    </button>
                </div>
            )}

            {/* Bed Generation Modal */}
            <ModalBasic 
                id="bed-generation-modal" 
                modalOpen={showBedModal} 
                setModalOpen={setShowBedModal} 
                title="Complete Bed Configuration"
            >
                <div className="p-5">
                    <div className="mb-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg">
                                <Bed size={20} className="text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">
                                Bed Identifiers Missing
                            </h3>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            This room has a capacity of <span className="font-bold text-gray-700 dark:text-gray-300">{room.occupancy || room.capacity}</span>, but beds haven't been created yet. Please assign a number/identifier to each bed to continue.
                        </p>
                    </div>

                    <div className="space-y-3 overflow-visible pr-2">
                        {bedNumbers.map((num, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                                <div className="shrink-0 w-8 h-8 flex items-center justify-center bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700/60 font-bold text-xs text-gray-500">
                                    {idx + 1}
                                </div>
                                <div className="grow">
                                    <input
                                        type="text"
                                        placeholder={`e.g. A${idx + 1}`}
                                        value={num}
                                        onChange={(e) => handleBedNumberChange(idx, e.target.value)}
                                        className="w-full bg-transparent border-none focus:ring-0 text-sm font-semibold text-gray-800 dark:text-gray-100 placeholder-gray-400 p-0"
                                    />
                                </div>
                                <div className="shrink-0 border-l border-gray-200 dark:border-gray-700 pl-3">
                                    <DropdownClassic
                                        options={[
                                            { id: '', value: 'Select' },
                                            { id: 'SINGLE_BED', value: 'Single Bed' },
                                            { id: 'BUNK_UPPER', value: 'Bunk Bed - Upper' },
                                            { id: 'BUNK_LOWER', value: 'Bunk Bed - Lower' }
                                        ]}
                                        selected={bedTypesState[idx] || ''}
                                        setSelected={(val) => handleBedTypeChange(idx, val)}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 flex items-center gap-3 pt-5 border-t border-gray-100 dark:border-gray-800">
                        <button
                            onClick={() => setShowBedModal(false)}
                            className="flex-1 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleCreateBeds}
                            disabled={isSubmitting || bedNumbers.some(n => n.trim() === `${room.room_number}-` || !n.trim()) || bedTypesState.some(t => !t)}
                            className={`flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-sm font-bold text-white transition-all shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 ${isSubmitting || bedNumbers.some(n => n.trim() === `${room.room_number}-` || !n.trim()) || bedTypesState.some(t => !t) ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'}`}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                'Create & Continue'
                            )}
                        </button>
                    </div>
                </div>
            </ModalBasic>
        </div>
    );
};

export default memo(RoomDetail);
