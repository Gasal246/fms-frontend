import React from 'react';
import { Skeleton } from '../../../../components/Skeleton';

const RoomDetailsSkeleton = () => {
    return (
        <div className="transition-colors duration-200 animate-fade-in">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                {/* Header Section Skeleton */}
                <div className="mb-6">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Skeleton className="h-3 w-20 rounded" />
                        <span className="text-gray-200 dark:text-gray-700">/</span>
                        <Skeleton className="h-3 w-16 rounded" />
                        <span className="text-gray-200 dark:text-gray-700">/</span>
                        <Skeleton className="h-3 w-24 rounded" />
                        <span className="text-gray-200 dark:text-gray-700">/</span>
                        <Skeleton className="h-3 w-14 rounded" />
                    </div>
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-xl" />
                        <Skeleton className="h-9 w-64 rounded-lg" />
                    </div>
                </div>

                {/* Status Selection Legend Skeleton */}
                <div className="flex items-center gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-8 w-28 rounded-full flex-shrink-0" />
                    ))}
                </div>

                {/* Grid Board Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((bed) => (
                        <div key={bed} className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700/60 shadow-xs flex flex-col h-full">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <Skeleton className="h-3 w-10 rounded mb-1.5" />
                                    <Skeleton className="h-6 w-24 rounded-lg" />
                                </div>
                                <Skeleton className="h-6 w-20 rounded-full" />
                            </div>

                            <div className="space-y-3 mb-6">
                                <div className="flex items-center gap-2">
                                    <Skeleton className="h-4 w-4 rounded-full" />
                                    <Skeleton className="h-4 w-32 rounded" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <Skeleton className="h-4 w-4 rounded-full" />
                                    <Skeleton className="h-4 w-28 rounded" />
                                </div>
                            </div>

                            <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700/40">
                                <Skeleton className="h-9 w-full rounded-xl" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default RoomDetailsSkeleton;
