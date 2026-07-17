import React, { useState, memo } from 'react';
import { Building, Bed, Home } from 'lucide-react';

const RoomTypeSelector = ({ onChange }) => {
    const [activeType, setActiveType] = useState('hostel-room');

    const types = [
        { id: 'hostel-room', label: 'Hostel Room', icon: Building },
        { id: 'apartment', label: 'Apartment', icon: Home },
        { id: 'hostel', label: 'Hostel', icon: Bed },
    ];

    const handleTypeChange = (typeId) => {
        setActiveType(typeId);
        if (onChange) onChange(typeId);
    };

    return (
        <div className="flex mb-6 border border-gray-200 dark:border-gray-700/40 rounded-lg w-fit overflow-hidden bg-white dark:bg-gray-800 shadow-sm filter drop-shadow-sm">
            {types.map((type) => {
                const Icon = type.icon;
                const isActive = activeType === type.id;
                return (
                    <button
                        key={type.id}
                        onClick={() => handleTypeChange(type.id)}
                        className={`
              flex items-center gap-2.5 px-6 py-3 text-sm font-medium transition-all duration-200
              ${isActive
                                ? 'bg-[#1E2B5B] text-white shadow-inner'
                                : 'bg-white text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/40 hover:text-gray-700 border-r border-gray-100 dark:border-gray-700/40 last:border-0'
                            }
            `}
                    >
                        <Icon size={18} strokeWidth={isActive ? 2 : 1.5} />
                        {type.label}
                    </button>
                );
            })}
        </div>
    );
};

export default memo(RoomTypeSelector);
