import React, { useState, useMemo, memo, useEffect } from 'react';
import FloorNavigation from './FloorNavigation';
import RoomCard from './RoomCard';
import { useNavigate } from 'react-router-dom';

const BuildingSection = ({ building }) => {
    const [activeFloorId, setActiveFloorId] = useState(() => {
        return building.floors[0]?.id;
    });
    const [showAll, setShowAll] = useState(false);
    const [sliceLimit, setSliceLimit] = useState(7);

    const navigate = useNavigate();
    useEffect(() => {
        const updateLimit = () => {
            const width = window.innerWidth;

            setSliceLimit(prev => {
                let newLimit;

                if (width >= 1290) newLimit = 7;
                else if (width >= 1280) newLimit = 5;
                else if (width >= 1024) newLimit = 4;
                else if (width >= 768) newLimit = 2;
                else newLimit = 1;

                return prev === newLimit ? prev : newLimit;
            });
        };

        updateLimit();

        window.addEventListener("resize", updateLimit);
        return () => window.removeEventListener("resize", updateLimit);
    }, []);
    const totalRooms = useMemo(() => {
        return building.floors.reduce((total, floor) => total + floor.rooms.length, 0);
    }, [building.floors]);

    const activeFloor = useMemo(() => {
        return building.floors.find(f => f.id === activeFloorId) || building.floors[0];
    }, [building.floors, activeFloorId]);

    const hasMore = !showAll && activeFloor.rooms.length > sliceLimit + 1;
    const displayedRooms = showAll
        ? activeFloor.rooms
        : (hasMore ? activeFloor.rooms.slice(0, sliceLimit) : activeFloor.rooms.slice(0, sliceLimit + 1));

    return (
        <div className="mb-14 last:mb-0">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                        {building.name}
                    </h2>
                    <span className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-bold border border-gray-200 dark:border-gray-700">
                        {totalRooms} Total Rooms
                    </span>
                </div>
            </div>

            <div className="w-full">
                <FloorNavigation
                    floors={building.floors}
                    activeFloorId={activeFloorId}
                    onFloorChange={(id) => {
                        setActiveFloorId(id);
                        setShowAll(false);
                    }}
                />

                <div className="grid grid-cols-2 sm:grid-cols-3  md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-8 gap-5 mb-7">

                    {displayedRooms.map((room) => (
                        <RoomCard key={room.id} room={room} buildingId={building.id} floorId={activeFloorId} />
                    ))}
                    {!showAll && (
                        <button
                            onClick={() => {
                                const floorNum = activeFloorId?.split('-')[1] || '';
                                const paddedFloor = floorNum.padStart(2, '0');
                                navigate(`/client/rooms?building_id=${building.id}&floor=${paddedFloor}`);
                            }}
                            className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-100 dark:border-gray-700/60 rounded-xl text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-all group h-full min-h-[150px] w-full cursor-pointer shadow-sm hover:shadow-md"
                        >
                            <span className="text-sm font-bold text-gray-400 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                                view all
                            </span>
                        </button>
                    )}

                    {activeFloor.rooms.length === 0 && (
                        <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-300 text-sm font-medium bg-white dark:bg-gray-800 rounded-lg border border-dashed border-gray-100 dark:border-gray-700/60">
                            No rooms available on this floor. Add a room to get started.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Optimizing re-renders if props don't change
export default memo(BuildingSection);
