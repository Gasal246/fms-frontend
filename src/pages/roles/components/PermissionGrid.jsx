import React, { memo } from 'react';
import { ShieldCheck } from 'lucide-react';

const PermissionCard = memo(({ permission }) => {
    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 group border-l-4 border-l-blue-500">
            <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                    <ShieldCheck size={18} />
                </div>
                <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate mb-1">
                        {permission?.name}
                    </h4>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 uppercase tracking-wider">
                        {permission?.module}
                    </span>
                </div>
            </div>
        </div>
    );
});

PermissionCard.displayName = 'PermissionCard';

const PermissionGrid = memo(({ permissions }) => {
    if (permissions.length === 0) {
        return (
            <div className="text-center py-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl mt-6">
                <div className="text-lg text-gray-400 dark:text-gray-500">No permissions found</div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            {permissions.map(perm => (
                <PermissionCard 
                    key={perm.id || perm._id} 
                    permission={perm} 
                />
            ))}
        </div>
    );
});

PermissionGrid.displayName = 'PermissionGrid';

export default PermissionGrid;
