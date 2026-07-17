import React, { memo } from 'react';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setFilters } from '../../../features/buildings/buildingSlice';

const STATUS_CONFIG = {
    active: { label: 'Active', dot: 'bg-emerald-400', text: 'text-emerald-600 dark:text-emerald-400', badge: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20' },
    pending: { label: 'Pending', dot: 'bg-amber-400', text: 'text-amber-600 dark:text-amber-400', badge: 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20' },
    blocked: { label: 'Blocked', dot: 'bg-rose-400', text: 'text-rose-600 dark:text-rose-400', badge: 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20' },
    inactive: { label: 'Inactive', dot: 'bg-gray-300', text: 'text-gray-400 dark:text-gray-500', badge: 'bg-gray-50 dark:bg-gray-700/60 border-gray-200 dark:border-gray-600' },
};

const SiteCard = memo(({ camp }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const {
        camp_name,
        camp_address,
        camp_city,
        totalZones = 0,
        totalBuildings = 0,
        totalRooms = 0,
        totalOccupancy = 0,
        totalOccupiedBeds = 0,
        totalAvailableBeds = 0,
        occupancyPercentage = 0,
        status,
    } = camp;

    // Map status code to config key
    const statusKey = status?.code === 1 ? 'active'
        : status?.code === 2 ? 'pending'
            : status?.code === 3 ? 'blocked'
                : 'inactive';
    const sc = STATUS_CONFIG[statusKey];

    // Occupancy bar & text color
    const occupancyPct = occupancyPercentage;
    const barBg = occupancyPct >= 85 ? 'bg-rose-400' : occupancyPct >= 60 ? 'bg-amber-400' : 'bg-emerald-400';
    const pctText = occupancyPct >= 85 ? 'text-rose-500' : occupancyPct >= 60 ? 'text-amber-500' : 'text-emerald-500';

    const handleCardClick = () => {
        const campId = camp.id || camp._id;
        if (campId) {
            dispatch(setFilters({ campSelected: campId, zoneSelected: 0, currentPage: 1 }));
        }
        navigate('/client/buildings');
    };

    return (
        <div
            onClick={handleCardClick}
            className="group relative bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col overflow-hidden"
        >
            {/* ── Card Header ── */}
            <div className="px-5 pt-4 pb-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                        <h3 className="text-[15px] font-bold text-gray-800 dark:text-gray-100 leading-tight tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200 truncate">
                            {camp_name}
                        </h3>
                        <div className="flex items-center gap-1 mt-0.5">
                            <MapPin size={10} className="text-gray-400 dark:text-gray-500 shrink-0" />
                            <span className="text-[11px] text-gray-400 dark:text-gray-500 truncate">{camp_city || camp_address}</span>
                        </div>
                    </div>

                    <span className={`flex-shrink-0 inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full border ${sc.badge} ${sc.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                        {sc.label}
                    </span>
                </div>
            </div>

            {/* ── Stat Row ── */}
            <div className="mx-5 border-t border-gray-100 dark:border-gray-700/60" />
            <div className="grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-700/60 my-4 mx-5">
                {[
                    { label: 'Zones', value: totalZones },
                    { label: 'Buildings', value: totalBuildings },
                    { label: 'Rooms', value: totalRooms },
                ].map(({ label, value }, i) => (
                    <div
                        key={label}
                        className={`flex flex-col items-center gap-0.5 ${i === 0 ? 'pr-3' : i === 1 ? 'px-3' : 'pl-3'}`}
                    >
                        <span className="text-2xl font-black text-gray-800 dark:text-gray-100 tabular-nums leading-none">
                            {value.toLocaleString()}
                        </span>
                        <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                            {label}
                        </span>
                    </div>
                ))}
            </div>

            {/* ── Occupancy ── */}
            <div className="mx-5 border-t border-gray-100 dark:border-gray-700/60" />
            <div className="px-5 py-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Occupancy</span>
                    <span className={`text-[11px] font-bold ${pctText}`}>{occupancyPct}%</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700/60 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full ${barBg} transition-all duration-700 ease-out`}
                        style={{ width: `${occupancyPct}%` }}
                    />
                </div>
                <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] text-gray-400 dark:text-gray-500">{totalOccupiedBeds.toLocaleString()} occupied</span>
                    <span className="text-[10px] text-gray-400 dark:text-gray-500">{totalAvailableBeds.toLocaleString()} free</span>
                </div>
            </div>

            {/* ── Footer ── */}
            <div className="border-t border-gray-100 dark:border-gray-700/60 px-5 py-3 flex items-center justify-between bg-gray-50/60 dark:bg-gray-800/50">
                <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200">
                    View site details
                </span>
                <ArrowUpRight
                    size={13}
                    className="text-gray-300 dark:text-gray-600 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 group-hover:scale-110 transition-all duration-200"
                />
            </div>
        </div>
    );
});
export default SiteCard;
