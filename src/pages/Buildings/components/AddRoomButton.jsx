import React, { memo } from 'react';
import { DoorOpen } from 'lucide-react';

const AddRoomButton = () => {
    return (
        <button className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-100 dark:border-gray-700/60 rounded-xl text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-all group h-full min-h-[140px] w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-900/5 dark:focus:ring-white/5">
            <div className="mb-3 p-3 rounded-full bg-gray-50 dark:bg-gray-700/40 group-hover:bg-gray-100 dark:group-hover:bg-gray-600 transition-colors transform group-hover:scale-110 duration-300">
                <DoorOpen size={24} strokeWidth={1.5} />
            </div>
            <span className="text-sm font-semibold">+ Add Room</span>
        </button>
    );
};

export default memo(AddRoomButton);
