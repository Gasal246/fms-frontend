import React, { memo } from 'react';
import { BedDouble } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STATUS_COLORS = {
    Available: { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-100 dark:border-emerald-500/20' },
    Full: { bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-100 dark:border-amber-500/20' },
    Occupied: { bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-100 dark:border-amber-500/20' },
    'To clean': { bg: 'bg-sky-50 dark:bg-sky-500/10', text: 'text-sky-600 dark:text-sky-400', border: 'border-sky-100 dark:border-sky-500/20' },
    'Out of service': { bg: 'bg-gray-50 dark:bg-gray-500/10', text: 'text-gray-600 dark:text-gray-400', border: 'border-gray-100 dark:border-gray-500/20' },
    Repair: { bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-100 dark:border-rose-500/20' },
};

const RoomCard = ({ room, buildingId, floorId }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        const floorNum = floorId?.split('-')[1] || '';
        const paddedFloor = floorNum.padStart(2, '0');
        navigate(`/client/rooms?building_id=${buildingId}&floor=${paddedFloor}&room_id=${room.id || room._id}`);
    };

    const status = STATUS_COLORS[room.status] || STATUS_COLORS.Available;


    return (
        <div onClick={handleClick} className="group bg-white dark:bg-gray-800 rounded-2xl p-4 flex flex-col items-center justify-between shadow-xs dark:shadow-none border border-gray-100 dark:border-gray-700/60 hover:shadow-xl transition-all duration-300 cursor-pointer min-h-[160px] transform hover:-translate-y-1 relative overflow-hidden">

            {/* Header Section */}
            <div className="w-full flex justify-between items-start z-10">
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-400 dark:text-gray-400 font-bold uppercase tracking-widest">Room</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${status.bg} ${status.text} ${status.border} whitespace-nowrap`}>
                    {room.status}
                </span>
            </div>

            {/* Decorative background element */}
            <div className="absolute top-0 left-0 w-16 h-16 bg-gray-50 dark:bg-gray-700/40 rounded-br-full -ml-8 -mt-8 opacity-50 transition-colors"></div>

            <div className="flex flex-col items-center z-10 w-full py-2">
                <span className="text-3xl font-extrabold text-gray-800 dark:text-gray-100 tracking-tight group-hover:scale-110 transition-transform duration-300">
                    {room.number}
                </span>
            </div>

            <div className="mt-auto flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600/50 transition-all duration-300 w-full justify-center z-10">
                <BedDouble size={14} className="text-indigo-500" strokeWidth={2.5} />
                <span className="text-[11px] font-bold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                    <span className="text-emerald-500">{room.availableBeds}</span> <span className="text-gray-400">/ {room.totalBeds} Beds</span>
                </span>
            </div>

        </div>
    );
};

export default memo(RoomCard);
