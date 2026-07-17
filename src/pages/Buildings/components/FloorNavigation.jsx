import React, { memo } from 'react';

const FloorNavigation = ({ floors, activeFloorId, onFloorChange }) => {
    return (
        <div className="flex items-center justify-between mb-8 border-b border-gray-100 dark:border-gray-700/60 pb-2">
            <div className="flex space-x-6 overflow-x-auto scrollbar-hide py-1">
                {floors.map((floor) => (
                    <button
                        key={floor.id}
                        onClick={() => onFloorChange(floor.id)}
                        className={`
              whitespace-nowrap pb-3 text-sm font-semibold transition-all relative px-3 border-b-2
              ${activeFloorId === floor.id
                                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                : 'text-gray-400 dark:text-gray-400 border-transparent hover:text-gray-600 dark:hover:text-gray-200'
                            }
            `}
                    >
                        {floor.name}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default memo(FloorNavigation);
