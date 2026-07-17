import React, { memo } from 'react';
import { RotateCcw } from 'lucide-react';

const TenantTabs = memo(({ tabs, activeTab, onTabChange, onReset }) => {
    return (
        <div className="flex items-center justify-between gap-4 mb-8">
            {/* Scrollable Tabs Container */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -ml-1 pl-1">
                {tabs.map(tab => {
                    const isActive = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            onClick={() => onTabChange(tab.key)}
                            className={`group relative flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-300 border
                                ${isActive
                                    ? 'bg-violet-500 text-white border-violet-500 shadow-lg shadow-violet-500/25 scale-[1.02]'
                                    : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700/60 hover:border-violet-500/30 hover:bg-violet-50/50 dark:hover:bg-violet-500/5'
                                }`}
                        >
                            {tab.label}
                            {tab.count !== '-' && (
                                <span className={`flex items-center justify-center min-w-[20px] px-1.5 py-0.5 rounded-lg text-[10px] font-black transition-colors
                                    ${isActive 
                                        ? 'bg-white/20 text-white' 
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 group-hover:bg-violet-100 dark:group-hover:bg-violet-500/10 group-hover:text-violet-600 dark:group-hover:text-violet-400'
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Reset Button */}
            <button
                onClick={onReset}
                className="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 text-gray-400 dark:text-gray-500 hover:text-violet-500 dark:hover:text-violet-400 hover:border-violet-500/30 hover:shadow-md transition-all duration-300"
                title="Reset all filters"
            >
                <RotateCcw size={18} />
            </button>
        </div>
    );
});

TenantTabs.displayName = 'TenantTabs';

export default TenantTabs;
