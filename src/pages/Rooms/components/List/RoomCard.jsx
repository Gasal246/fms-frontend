import React, { memo } from 'react';
import { UserPlus, Users, BedDouble, DollarSign, Calendar, ChevronRight, Edit2, Eye, Maximize } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const formatCountryStateTooltip = (arr, countryStatesList) => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) return '';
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
                return `${nationality} - ${state}:${count}`;
            }
            return `${state}:${count}`;
        }
        return item;
    }).join(', ');
};

const STATUS_COLORS = {
    Available: { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-100 dark:border-emerald-500/20' },
    Occupied: { bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-100 dark:border-amber-500/20' },
    Full: { bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-100 dark:border-rose-500/20' },
    'To clean': { bg: 'bg-sky-50 dark:bg-sky-500/10', text: 'text-sky-600 dark:text-sky-400', border: 'border-sky-100 dark:border-sky-500/20' },
    'Out of service': { bg: 'bg-gray-50 dark:bg-gray-500/10', text: 'text-gray-600 dark:text-gray-400', border: 'border-gray-100 dark:border-gray-500/20' },
    Repair: { bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-100 dark:border-rose-500/20' },
    Default: { bg: 'bg-slate-50 dark:bg-slate-500/10', text: 'text-slate-600 dark:text-slate-400', border: 'border-slate-100 dark:border-slate-500/20' },
};

const RoomCard = ({ room, onEdit, onView, hideCompany }) => {
    const { countryStates } = useSelector((state) => state.countryStates || { countryStates: [] });
    const getStatusDetails = (server_status, available_space, room_status_name) => {
        const s = Number(server_status);

        // Priority 1: Inactive/Deactive
        if (s === 0) {
            return {
                label: 'Deactive',
                ...STATUS_COLORS.Repair
            };
        }

        // Priority 2: Use the explicit operational name if provided (e.g., 'To clean', 'Repair')
        if (room_status_name) {
            return {
                label: room_status_name,
                ...(STATUS_COLORS[room_status_name] || STATUS_COLORS.Default)
            };
        }

        // Priority 3: Occupancy-based status
        if (s === 2 || (s === 1 && Number(available_space) === 0)) {
            return {
                label: 'Occupied',
                ...STATUS_COLORS.Occupied
            };
        }

        return {
            label: 'Available',
            ...STATUS_COLORS.Available
        };
    };

    const statusDetails = getStatusDetails(room.status, room.available_space, room.room_status?.name);
    const navigate = useNavigate();

    const formatDate = (date) => {
        if (!date) return 'N/A';

        return new Date(date).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };


    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700/60 group flex flex-col h-full transform hover:-translate-y-1">
            {/* Room Header */}
            <div className="p-4 flex-grow">
                <div className="flex justify-between items-start mb-4 gap-2">
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest block whitespace-nowrap">Room Number</span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white leading-tight truncate">
                            {room.room_number || 'N/A'}
                        </h3>
                        {/* Company Allocation Pill directly under room number */}
                        <div className="mt-1.5 flex items-center">
                            {!hideCompany && room.company_id && typeof room.company_id === 'object' ? (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/client/companies/${room.company_id.id || room.company_id}`);
                                    }}
                                    className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 uppercase tracking-wider hover:bg-blue-200 dark:hover:bg-blue-500/30 transition-colors max-w-[150px] truncate block text-left"
                                    title={room.company_id.company_name || room.company_id.name || 'Company'}
                                >
                                    {room.company_id.company_name || room.company_id.name || 'Company'}
                                </button>
                            ) : !hideCompany && room.company_id && room.company_id !== 'null' ? (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/client/companies/${room.company_id}`);
                                    }}
                                    className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 uppercase tracking-wider hover:bg-blue-200 dark:hover:bg-blue-500/30 transition-colors max-w-[150px] truncate block text-left"
                                    title={room.company?.company_name || room.company?.name || 'Company'}
                                >
                                    {room.company?.company_name || room.company?.name || 'Company'}
                                </button>
                            ) : null}
                        </div>
                    </div>
                    <span className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${statusDetails.bg} ${statusDetails.text} ${statusDetails.border} whitespace-nowrap`}>
                        {statusDetails.label}
                    </span>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="bg-gray-50/50 dark:bg-gray-700/30 p-2.5 rounded-lg border border-gray-100/50 dark:border-gray-700/30">
                        <div className="flex items-center gap-1.5 mb-0.5">
                            <BedDouble size={10} className="text-indigo-500" />
                            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">availblity</span>
                        </div>
                        <p className="text-xs font-bold text-gray-700 dark:text-gray-200">
                            {room.occupancy !== undefined ? (
                                <>
                                    <span className={room.available_space === 0 ? 'text-amber-500' : 'text-emerald-500'}>
                                        {room.available_space}
                                    </span>
                                    <span className="text-gray-400 mx-1">/</span>
                                    <span>{room.occupancy}</span>
                                </>
                            ) : (
                                'N/A'
                            )}
                        </p>
                    </div>

                    <div className="bg-gray-50/50 dark:bg-gray-700/30 p-2.5 rounded-lg border border-gray-100/50 dark:border-gray-700/30">
                        <div className="flex items-center gap-1.5 mb-0.5">
                            <Users size={10} className="text-emerald-500" />
                            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Nationality</span>
                        </div>
                        <p 
                            className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate" 
                            title={
                                room.nationality_summary && room.nationality_summary.length > 0
                                    ? `Nationalities: ${room.nationality_summary.join(', ')}${room.country_state_summary && room.country_state_summary.length > 0 ? `\nStates: ${formatCountryStateTooltip(room.country_state_summary, countryStates)}` : ''}`
                                    : 'Empty'
                            }
                        >
                            {(() => {
                                if (!room.nationality_summary || room.nationality_summary.length === 0) {
                                    return 'Empty';
                                }
                                if (room.nationality_summary.length === 1) {
                                    return room.nationality_summary[0].split(':')[0];
                                }
                                return 'Mixed';
                            })()}
                        </p>
                    </div>

                    <div className="bg-gray-50/50 dark:bg-gray-700/30 p-2.5 rounded-lg border border-gray-100/50 dark:border-gray-700/30">
                        <div className="flex items-center gap-1.5 mb-0.5">
                            <Maximize size={10} className="text-amber-500" />
                            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Space</span>
                        </div>
                        <p className="text-xs font-bold text-gray-700 dark:text-gray-200">
                            {room.space ? `${room.space}` : 'N/A'}
                        </p>
                    </div>
                    <div className="bg-gray-50/50 dark:bg-gray-700/30 p-2.5 rounded-lg border border-gray-100/50 dark:border-gray-700/30">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-0.5">
                                Last Updated
                            </span>
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                                {formatDate(room.updatedAt)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Bar */}
            <div className="p-4 pt-0 flex items-center gap-2 mt-auto">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        if (onView) onView(room);
                        else navigate(`/client/rooms/${room.id || room._id}`, { state: { roomNumber: room.room_number, company_id: room.company_id } });
                    }}
                    className="flex-1 py-2 text-[11px] font-bold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl hover:bg-slate-800 dark:hover:bg-white transition-all uppercase tracking-widest flex items-center justify-center gap-2 shadow-sm hover:shadow-md dark:shadow-none group/link border border-slate-900 dark:border-slate-100"
                >
                    <Eye size={14} />
                    View
                </button>
                {onEdit && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit(room);
                        }}
                        className="flex-1 py-2 text-[11px] font-bold bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all uppercase tracking-widest flex items-center justify-center gap-2 hover:border-slate-300 dark:hover:border-slate-600"
                    >
                        <Edit2 size={12} />
                        Edit
                    </button>
                )}
            </div>
        </div>
    );
};

export default memo(RoomCard);

