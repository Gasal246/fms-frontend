import React, { memo } from 'react';
import { Edit3, Eye, ShieldAlert } from 'lucide-react';
import { formatDate } from "../../../utils/Utils";

const RoleTableRow = memo(({ role, onView, canEdit }) => {
    return (
        <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-all duration-200 group">
            {/* Name */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-violet-100 flex items-center justify-center text-violet-600 dark:bg-violet-500/20 dark:text-violet-400 shrink-0">
                        <ShieldAlert size={16} />
                    </div>
                    <div className="min-w-0">
                        <button onClick={() => onView(role)} className="font-medium text-sm text-gray-800 dark:text-gray-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors truncate block text-left">
                            {role.name}
                        </button>
                    </div>
                </div>
            </td>
            {/* Description or Permissions Preview */}
            <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1.5 max-w-[300px]">
                    {(role.permissions || []).slice(0, 3).map(p => (
                        <span key={p.id || p._id} className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                            {p.name}
                        </span>
                    ))}
                    {role.permissions?.length > 3 && (
                        <span className="text-[10px] text-gray-400 font-medium self-center ml-1">
                            +{role.permissions.length - 3} more
                        </span>
                    )}
                    {(!role.permissions || role.permissions.length === 0) && (
                        <span className="text-xs text-gray-400 italic">No permissions assigned</span>
                    )}
                </div>
            </td>
            {/* Permissions Count */}
            <td className="px-4 py-3">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/25">
                    {role.permissions?.length || 0} Permissions
                </span>
            </td>
            {/* Created */}
            <td className="px-4 py-3 text-sm text-gray-400 dark:text-gray-500 whitespace-nowrap">
                {formatDate(role.createdAt)}
            </td>
            {/* Actions */}
            <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => onView(role)}
                        title={canEdit ? "Edit Role" : "View Role"}
                        className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-lg transition-all"
                    >
                        {canEdit ? <Edit3 size={16} /> : <Eye size={16} />}
                    </button>
                </div>
            </td>
        </tr>
    );
});

RoleTableRow.displayName = 'RoleTableRow';

const RoleTable = memo(({ roles, totalCount, onView, canEdit }) => {
    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/20 rounded-lg shadow-sm dark:shadow-none overflow-hidden mt-6">
            <div className="overflow-x-auto">
                <table className="table-auto w-full">
                    <thead>
                        <tr className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700/10">
                            <th className="px-4 py-3 whitespace-nowrap text-left">Role Name</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Permissions Preview</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Count</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Created Date</th>
                            <th className="px-4 py-3 whitespace-nowrap text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-gray-100 dark:divide-gray-700/10">
                        {roles.map(role => (
                            <RoleTableRow
                                key={role.id || role._id}
                                role={role}
                                onView={onView}
                                canEdit={canEdit}
                            />
                        ))}
                    </tbody>
                </table>
            </div>


            {roles.length === 0 && (
                <div className="text-center py-12 text-gray-400 dark:text-gray-500">
                    <div className="text-lg mb-1">No roles found</div>
                    <div className="text-sm">Try adjusting your search</div>
                </div>
            )}

        </div>
    );
});

RoleTable.displayName = 'RoleTable';

export default RoleTable;
