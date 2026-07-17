import React, { memo } from 'react';
import { Edit3, Trash2, Copy, Mail, ArrowUpDown, MapPin } from 'lucide-react';
import { formatDate } from '../../../utils/Utils';
import { copyToClipboard, gmailComposeUrl } from '../../coordinators/utils/helpers';

// Renders a small avatar — real photo or violet initial
function Avatar({ src, name, size = 'w-9 h-9' }) {
    const initial = name ? name.charAt(0).toUpperCase() : '?';
    if (src) {
        return <img src={src} alt={name} className={`${size} rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-700 shrink-0`} />;
    }
    return (
        <div className={`${size} rounded-full shrink-0 ring-2 ring-gray-200 dark:ring-gray-700 bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center`}>
            <span className="text-xs font-bold text-violet-600 dark:text-violet-400 select-none">{initial}</span>
        </div>
    );
}

const TechnicianTableRow = memo(({ technician, onAssignSite, onDetail, onEdit, onDelete }) => {
    const roles = technician.role_id ? [technician.role_id] : [];
    return (
        <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-all duration-200 group">
            {/* Name + Avatar */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <Avatar src={technician.profile_picture} name={technician.name} />
                    <div className="min-w-0">
                        <button
                            onClick={() => onDetail(technician)}
                            className="font-medium text-sm text-gray-800 dark:text-gray-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors truncate block text-left"
                        >
                            {technician.name}
                        </button>
                    </div>
                </div>
            </td>
            {/* Phone */}
            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">{technician.phone || 'N/A'}</td>
            {/* Email */}
            <td className="px-4 py-3">
                <div className="text-sm text-gray-600 dark:text-gray-300">{technician.email}</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                    <button
                        onClick={() => copyToClipboard(technician.email)}
                        className="text-gray-300 dark:text-gray-600 hover:text-violet-500 dark:hover:text-violet-400 transition-colors shrink-0"
                        title="Copy email"
                    >
                        <Copy size={11} />
                    </button>
                    <a
                        href={gmailComposeUrl(technician.email)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-300 dark:text-gray-600 hover:text-violet-500 dark:hover:text-violet-400 transition-colors shrink-0"
                        title="Compose email"
                    >
                        <Mail size={11} />
                    </a>
                </div>
            </td>
            {/* Roles */}
            <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                    {roles.length > 0 ? (
                        roles.slice(0, 1).map((role, idx) => (
                            <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400 border border-violet-200 dark:border-violet-500/20">
                                {typeof role === 'object' ? role.name : role}
                            </span>
                        ))
                    ) : (
                        <span className="text-xs text-gray-400 italic">No roles</span>
                    )}
                    {roles.length > 1 && (
                        <span className="text-[10px] font-medium text-gray-400">+{roles.length - 1}</span>
                    )}
                </div>
            </td>
            {/* Status */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${technician.status === 1 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    <span className={`text-xs font-bold ${technician.status === 1 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {technician.status === 1 ? 'Active' : 'Blocked'}
                    </span>
                </div>
            </td>
            {/* Created */}
            <td className="px-4 py-3 text-sm text-gray-400 dark:text-gray-500 whitespace-nowrap">{formatDate(technician.createdAt)}</td>
            {/* Actions */}
            <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                    <button onClick={() => onAssignSite(technician)} title="Assign Site(s)" className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-all">
                        <MapPin size={15} />
                    </button>
                    <button onClick={() => onEdit(technician)} title="Edit" className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-lg transition-all">
                        <Edit3 size={15} />
                    </button>
                    <button onClick={() => onDelete(technician)} title="Delete" className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all">
                        <Trash2 size={15} />
                    </button>
                </div>
            </td>
        </tr>
    );
});

TechnicianTableRow.displayName = 'TechnicianTableRow';

const TechnicianTable = memo(({ technicians = [], totalCount, onAssignSite, onDetail, onEdit, onDelete, isLoading }) => {
    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-lg shadow-sm dark:shadow-none overflow-hidden transition-all duration-300">
            <div className="overflow-x-auto">
                <table className="table-auto w-full">
                    <thead>
                        <tr className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700/60">
                            <th className="px-4 py-3 whitespace-nowrap text-left">Name</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Phone</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Email</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Roles</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Status</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Joined</th>
                            <th className="px-4 py-3 whitespace-nowrap text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-gray-100 dark:divide-gray-700/40">
                        {isLoading ? (
                            [...Array(6)].map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0"></div>
                                            <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3"><div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24"></div></td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-col gap-1.5">
                                            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                                            <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded w-16"></div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div></td>
                                    <td className="px-4 py-3"><div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-12"></div></td>
                                    <td className="px-4 py-3"><div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20"></div></td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            <div className="w-6 h-6 rounded bg-gray-200 dark:bg-gray-700"></div>
                                            <div className="w-6 h-6 rounded bg-gray-200 dark:bg-gray-700"></div>
                                            <div className="w-6 h-6 rounded bg-gray-200 dark:bg-gray-700"></div>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            technicians.map(technician => (
                                <TechnicianTableRow
                                    key={technician.id || technician._id}
                                    technician={technician}
                                    onAssignSite={onAssignSite}
                                    onDetail={onDetail}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {!isLoading && technicians.length === 0 && (
                <div className="text-center py-12 text-gray-400 dark:text-gray-500">
                    <div className="text-lg mb-1">No technicians found</div>
                    <div className="text-sm">Try adjusting your search</div>
                </div>
            )}
        </div>
    );
});

TechnicianTable.displayName = 'TechnicianTable';

export default TechnicianTable;
