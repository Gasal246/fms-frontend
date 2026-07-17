import React from 'react';
import { Skeleton } from '../../../components/Skeleton';

const SitesSkeleton = () => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-fade-in">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                <div key={item} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm flex flex-col overflow-hidden">
                    {/* Header Skeleton */}
                    <div className="px-5 pt-4 pb-4">
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-3/4 rounded" />
                                <Skeleton className="h-3 w-1/2 rounded" />
                            </div>
                            <Skeleton className="h-6 w-16 rounded-full" />
                        </div>
                    </div>

                    {/* Stat Row Skeleton */}
                    <div className="mx-5 border-t border-gray-100 dark:border-gray-700/60" />
                    <div className="grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-700/60 my-4 mx-5">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex flex-col items-center gap-2 px-2">
                                <Skeleton className="h-6 w-10 rounded" />
                                <Skeleton className="h-2 w-8 rounded" />
                            </div>
                        ))}
                    </div>

                    {/* Occupancy Skeleton */}
                    <div className="mx-5 border-t border-gray-100 dark:border-gray-700/60" />
                    <div className="px-5 py-4 space-y-3">
                        <div className="flex justify-between">
                            <Skeleton className="h-2 w-16 rounded" />
                            <Skeleton className="h-2 w-8 rounded" />
                        </div>
                        <Skeleton className="h-1.5 w-full rounded-full" />
                        <div className="flex justify-between">
                            <Skeleton className="h-2 w-12 rounded" />
                            <Skeleton className="h-2 w-12 rounded" />
                        </div>
                    </div>

                    {/* Footer Skeleton */}
                    <div className="border-t border-gray-100 dark:border-gray-700/60 px-5 py-3 flex items-center justify-between bg-gray-50/60 dark:bg-gray-800/50">
                        <Skeleton className="h-3 w-24 rounded" />
                        <Skeleton className="h-3 w-3 rounded" />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default SitesSkeleton;
