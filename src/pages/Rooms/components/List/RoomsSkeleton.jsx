import React from 'react';
import { Skeleton } from '../../../../components/Skeleton';

const RoomsSkeleton = () => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 animate-fade-in">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item) => (
                <div key={item} className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-xs border border-gray-100 dark:border-gray-700/60 flex flex-col h-full">
                    {/* Room Header Skeleton */}
                    <div className="p-4 flex-grow">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <Skeleton className="h-3 w-12 rounded mb-1.5" />
                                <Skeleton className="h-6 w-32 rounded-lg" />
                            </div>
                            <Skeleton className="h-6 w-20 rounded-full" />
                        </div>

                        {/* Info Grid Skeleton */}
                        <div className="grid grid-cols-2 gap-2 mb-4">
                            <div className="bg-gray-50/50 dark:bg-gray-700/30 p-2.5 rounded-lg border border-gray-100/50 dark:border-gray-700/30">
                                <Skeleton className="h-2.5 w-14 rounded mb-1.5" />
                                <Skeleton className="h-4 w-10 rounded" />
                            </div>
                            <div className="bg-gray-50/50 dark:bg-gray-700/30 p-2.5 rounded-lg border border-gray-100/50 dark:border-gray-700/30">
                                <Skeleton className="h-2.5 w-14 rounded mb-1.5" />
                                <Skeleton className="h-4 w-12 rounded" />
                            </div>
                            <div className="bg-gray-50/50 dark:bg-gray-700/30 p-2.5 rounded-lg border border-gray-100/50 dark:border-gray-700/30 col-span-2">
                                <div className="flex justify-between items-center">
                                    <Skeleton className="h-2.5 w-20 rounded" />
                                    <Skeleton className="h-3.5 w-24 rounded" />
                                </div>
                            </div>
                        </div>

                        {/* Actions Skeleton */}
                        <div className="flex flex-col gap-2">
                            <Skeleton className="h-9 w-full rounded-lg" />
                            <Skeleton className="h-9 w-full rounded-lg" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default RoomsSkeleton;
