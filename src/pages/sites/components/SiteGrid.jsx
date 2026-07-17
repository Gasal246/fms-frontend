import React, { memo } from 'react';
import SiteCard from './SiteCard';

const SiteGrid = memo(({ camps }) => {
    return (
        <>
            <div className="flex items-center gap-3 mb-6">
                <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Site wise</span>
                <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700/60" />
                <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">{camps?.length} sites</span>
            </div>

            {camps?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {camps.map((camp) => (
                        <SiteCard key={camp.id} camp={camp} />
                    ))}
                </div>
            ) : (
                <div className="py-24 text-center text-gray-400 dark:text-gray-500 text-sm font-medium bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                    No sites match the current filters.
                </div>
            )}
        </>
    );
});

SiteGrid.displayName = 'SiteGrid';
export default SiteGrid;
