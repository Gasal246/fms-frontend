import React, { memo } from 'react';
import { Edit3, Trash2 } from 'lucide-react';

const PermissionTableRow = memo(({ permission, onEdit, onDelete }) => {
    return (
        <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-all duration-200 group">
            <td className="px-4 py-3 font-medium text-sm text-gray-800 dark:text-gray-100">
                {permission?.name}
            </td>
            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30">
                    {permission?.module?.toUpperCase()}
                </span>
            </td>


        </tr>
    );
});

PermissionTableRow.displayName = 'PermissionTableRow';

const PermissionTable = memo(({ permissions, totalCount, onEdit, onDelete }) => {
    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-lg shadow-sm dark:shadow-none overflow-hidden mt-6">
            <div className="overflow-x-auto">
                <table className="table-auto w-full">
                    <thead>
                        <tr className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700/60">
                            <th className="px-4 py-3 whitespace-nowrap text-left">Permission Name</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Module</th>


                        </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-gray-100 dark:divide-gray-700/40">
                        {permissions.map(perm => (
                            <PermissionTableRow
                                key={perm.id || perm._id}
                                permission={perm}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        ))}
                    </tbody>
                </table>
            </div>

            {permissions.length === 0 && (
                <div className="text-center py-12 text-gray-400 dark:text-gray-500">
                    <div className="text-lg mb-1">No permissions found</div>
                </div>
            )}

        </div>
    );
});

PermissionTable.displayName = 'PermissionTable';

export default PermissionTable;
