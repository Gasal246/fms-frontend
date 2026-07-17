import React, { memo } from 'react';
import FilterButton from '../../../shared/ui/DropdownFilter';

const SiteFilters = memo(({ sortOrder, onSortToggle, selectedStatus, onStatusChange }) => {
    return (
        <div className="flex flex-wrap items-center gap-2">
            {/* Sort */}
            <button
                onClick={onSortToggle}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm hover:shadow-md active:scale-[0.97] border
                    ${sortOrder
                        ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-transparent'
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
            >
                <svg className={`w-4 h-4 transition-transform duration-300 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 10l5-5 5 5H7zm0 4h10l-5 5-5-5z" />
                </svg>
                <span className="hidden xs:block">Sort {sortOrder === 'asc' ? '↑' : sortOrder === 'desc' ? '↓' : ''}</span>
            </button>

            {/* Filter */}
            <FilterButton align="right" selectedStatus={selectedStatus} onStatusChange={onStatusChange} />
        </div>
    );
});

SiteFilters.displayName = 'SiteFilters';
export default SiteFilters;
