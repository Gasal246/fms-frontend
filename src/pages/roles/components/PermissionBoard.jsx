import React, { useMemo, memo } from 'react';
import { Shield, Layout, Settings, Users, Home, ClipboardList, Bed, House } from 'lucide-react';

const getModuleIcon = (moduleName) => {
    const name = moduleName?.toLowerCase();
    if (name?.includes('room')) return <House size={18} />;
    if (name?.includes('staff')) return <Users size={18} />;
    if (name?.includes('tenant')) return <Users size={18} />;
    if (name?.includes('camp')) return <Layout size={18} />;
    if (name?.includes('role')) return <Shield size={18} />;
    if (name?.includes('bed')) return <Bed size={18} />;
    if (name?.includes('attendance')) return <ClipboardList size={18} />;
    return <Settings size={18} />;
};

const PermissionBoardCard = memo(({ permission }) => {
    return (
        <div className="bg-white dark:bg-gray-800/80 backdrop-blur-sm border border-gray-100 dark:border-gray-700/50 p-4 rounded-xl shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-200 group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-full -mr-8 -mt-8 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10 flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
                <h4 className="text-[13px] font-semibold text-gray-700 dark:text-gray-200 truncate">
                    {permission?.name}
                </h4>
            </div>
        </div>
    );
});

PermissionBoardCard.displayName = 'PermissionBoardCard';

const PermissionBoard = memo(({ permissions }) => {
    // Group permissions by module
    const groupedPermissions = useMemo(() => {
        return permissions.reduce((acc, perm) => {
            const module = perm.module || 'System';
            if (!acc[module]) acc[module] = [];
            acc[module].push(perm);
            return acc;
        }, {});
    }, [permissions]);

    const moduleEntries = Object.entries(groupedPermissions);

    if (permissions.length === 0) {
        return (
            <div className="text-center py-20 bg-white/50 dark:bg-gray-800/30 backdrop-blur-md border border-dashed border-gray-300 dark:border-gray-700 rounded-2xl mt-8">
                <div className="text-gray-400 dark:text-gray-500 font-medium">No permissions found matching your criteria</div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:flex xl:flex-row xl:overflow-x-auto pb-6 gap-6 no-scrollbar mt-8 min-h-[500px]">
            {moduleEntries.map(([module, perms]) => (
                <div key={module} className="flex flex-col w-full xl:w-80 xl:flex-shrink-0">
                    {/* Board Header */}
                    <div className="flex items-center justify-between mb-4 px-1">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
                                {getModuleIcon(module)}
                            </div>
                            <h3 className="font-bold text-gray-800 dark:text-gray-100 uppercase tracking-wider text-xs">
                                {module}
                            </h3>
                        </div>
                        <span className="bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-[10px] font-black px-2 py-0.5 rounded-full border border-gray-200 dark:border-gray-600">
                            {perms.length}
                        </span>
                    </div>

                    {/* Board Body */}
                    <div className="bg-gray-50/50 dark:bg-gray-900/40 rounded-2xl p-3 flex-1 flex flex-col gap-3 border border-gray-100 dark:border-gray-800/50 overflow-y-auto max-h-[600px] no-scrollbar">
                        {perms.map(perm => (
                            <PermissionBoardCard 
                                key={perm.id || perm._id} 
                                permission={perm} 
                            />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
});

PermissionBoard.displayName = 'PermissionBoard';

export default PermissionBoard;
