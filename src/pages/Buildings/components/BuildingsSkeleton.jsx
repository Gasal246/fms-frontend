import React from 'react';
import { Skeleton } from '../../../components/Skeleton'; // Adjust import path if needed

const BuildingSkeleton = () => {
    return (
        <div className="flex flex-col gap-12 animate-fade-in">
            {/* Simulate multiple buildings */}
            {[1, 2].map((buildingIndex) => (
                <div key={buildingIndex} className="mb-8">
                    {/* Building Name Skeleton */}
                    <div className="flex items-center gap-3 mb-6">
                        <Skeleton className="h-8 w-48 rounded-lg" />
                    </div>

                    {/* Room Type Selector Skeleton (if needed, or just floor nav) */}
                    {/* Floor Navigation Skeleton */}
                    <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-2">
                        <div className="flex space-x-6 overflow-x-auto pb-1">
                            {[1, 2, 3, 4, 5, 6].map((floor) => (
                                <Skeleton key={floor} className="h-6 w-16 rounded" />
                            ))}
                        </div>
                        <Skeleton className="h-9 w-28 rounded-lg" /> {/* Add Floor Button */}
                    </div>

                    {/* Room Grid Skeleton */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-8 gap-5">
                        {/* Add Room Button Skeleton */}
                        <Skeleton className="h-[150px] w-full rounded-2xl" />

                        {/* Room Cards Skeletons */}
                        {[1, 2, 3, 4, 5, 6, 7].map((room) => (
                            <div key={room} className="bg-white dark:bg-gray-800 rounded-2xl p-4 flex flex-col items-center justify-between shadow-sm border border-gray-100 dark:border-gray-700/60 h-[150px] relative overflow-hidden">
                                <div className="flex flex-col items-center w-full mt-2 gap-2">
                                    <Skeleton className="h-3 w-16 rounded" />
                                    <Skeleton className="h-8 w-12 rounded" />
                                </div>
                                <Skeleton className="h-7 w-full rounded-full mt-4" />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default BuildingSkeleton;
