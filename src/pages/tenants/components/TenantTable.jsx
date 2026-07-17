import React, { memo } from 'react';
import { Edit3, Trash2, Copy, Mail, ArrowUpDown, UserPlus, Loader2 } from 'lucide-react';
import { formatDate } from '../../../utils/Utils';
import { copyToClipboard, gmailComposeUrl } from '../utils/helpers';
import { useNavigate } from 'react-router-dom';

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

const getAssignTooltip = (tenant) => {
    if (tenant.passport_verification_status !== 'Verified') {
        return "Passport document must be verified before room allocation.";
    }
    return "Assign";
};

const TenantTableRow = memo(({ tenant, onView, onEdit, onDelete, canEdit, canEditBeds, hideAssign, onProfilePicClick }) => {
    const navigate = useNavigate();

    return (
        <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-all duration-200 group">
            {/* Name + Avatar */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="relative shrink-0 cursor-pointer group" onClick={(e) => { e.stopPropagation(); onProfilePicClick?.(tenant); }}>
                        <Avatar src={tenant.image} name={tenant.name} />
                        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white text-[8px] font-medium">Edit</span>
                        </div>
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                            <button onClick={() => onView(tenant)} className="font-semibold text-sm text-gray-800 dark:text-gray-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors truncate block text-left">
                                 {tenant.name}
                            </button>
                            {tenant.employee_id && (
                                <span className="inline-flex items-center px-1.5 py-0.2 text-[10px] font-bold font-mono rounded bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20">
                                    {tenant.employee_id}
                                </span>
                            )}
                        </div>
                        {tenant.company_id ? (
                            <button
                                onClick={() => navigate(`/client/companies/${tenant.company_id}`)}
                                className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 hover:underline transition-colors truncate block text-left font-bold"
                                title={tenant.company_name || 'Assigned Company'}
                            >
                                {tenant.company_name || 'Assigned Company'}
                            </button>
                        ) : (
                            <div className="text-xs text-teal-600 dark:text-teal-400 truncate font-bold" title="Own User">
                                Own User
                            </div>
                        )}
                    </div>
                </div>
            </td>
            {/* Phone */}
            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">{tenant.phone}</td>
            {/* Email */}
            <td className="px-4 py-3">
                <div className="text-sm text-gray-600 dark:text-gray-300">{tenant.email}</div>
                {tenant.secondaryEmail && (
                    <div className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1.5 mt-0.5" title={tenant.secondaryEmail}>
                        <span className="truncate max-w-[120px]">{tenant.secondaryEmail}</span>
                        <button
                            onClick={() => copyToClipboard(tenant.secondaryEmail)}
                            className="text-gray-300 dark:text-gray-600 hover:text-violet-500 dark:hover:text-violet-400 transition-colors shrink-0"
                            title="Copy secondary email"
                        >
                            <Copy size={11} />
                        </button>
                        <a
                            href={gmailComposeUrl(tenant.secondaryEmail)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-300 dark:text-gray-600 hover:text-violet-500 dark:hover:text-violet-400 transition-colors shrink-0"
                            title="Send Email"
                        >
                            <Mail size={11} />
                        </a>
                    </div>
                )}
                {/* Always show copy/mailto icons for the primary email too */}
                <div className="flex items-center gap-1.5 mt-0.5">
                    <button
                        onClick={() => copyToClipboard(tenant.email)}
                        className="text-gray-300 dark:text-gray-600 hover:text-violet-500 dark:hover:text-violet-400 transition-colors shrink-0"
                        title="Copy primary email"
                    >
                        <Copy size={11} />
                    </button>
                    <a
                        href={gmailComposeUrl(tenant.email)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-300 dark:text-gray-600 hover:text-violet-500 dark:hover:text-violet-400 transition-colors shrink-0"
                        title="Compose email"
                    >
                        <Mail size={11} />
                    </a>
                </div>
            </td>

            {/* Status */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-1.5">
                    {(() => {
                        const s = Number(tenant.status);
                        let label = 'Unknown';
                        let dotColor = 'bg-gray-400';
                        let textColor = 'text-gray-500';

                        switch (s) {
                            case 0: label = 'Deleted'; dotColor = 'bg-gray-400'; textColor = 'text-gray-500'; break;
                            case 1: label = 'Active'; dotColor = 'bg-emerald-500'; textColor = 'text-emerald-600 dark:text-emerald-400'; break;
                            case 2: label = 'Pending'; dotColor = 'bg-amber-500'; textColor = 'text-amber-600'; break;
                            case 3: label = 'Blocked'; dotColor = 'bg-red-600'; textColor = 'text-red-600'; break;
                            case 4: label = 'Deactivated'; dotColor = 'bg-gray-400'; textColor = 'text-gray-500'; break;
                            case 5: label = 'Unverified'; dotColor = 'bg-violet-500'; textColor = 'text-violet-500'; break;
                            default:
                                if (tenant.status === 'Checked In') {
                                    label = 'Active'; dotColor = 'bg-emerald-500'; textColor = 'text-emerald-600 dark:text-emerald-400';
                                } else {
                                    label = tenant.status || 'Deleted';
                                }
                        }

                        return (
                            <>
                                <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                                <span className={`text-xs font-bold ${textColor}`}>
                                    {label}
                                </span>
                            </>
                        );
                    })()}
                </div>
            </td>
            {/* Compliance Score + Passport Badge */}
            <td className="px-4 py-3">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                        {(() => {
                            const score = tenant.compliance_score || 0;
                            let pillColor = 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400';
                            if (score === 100) {
                                pillColor = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400';
                            } else if (score >= 50) {
                                pillColor = 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400';
                            }
                            return (
                                <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-bold ${pillColor}`}>
                                    {score}%
                                </span>
                            );
                        })()}
                    </div>
                    <div className="flex items-center gap-1">
                        {(() => {
                            const status = tenant.passport_verification_status || 'Pending';
                            let badgeColor = 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
                            if (status === 'Verified') {
                                badgeColor = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400';
                            } else if (status === 'Rejected') {
                                badgeColor = 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400';
                            } else if (status === 'Pending') {
                                badgeColor = 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400';
                            }
                            return (
                                <span className={`inline-flex items-center px-1.5 py-0.2 text-[10px] font-semibold rounded ${badgeColor}`} title={tenant.passport_rejection_reason || ''}>
                                    Passport: {status}
                                </span>
                            );
                        })()}
                    </div>
                </div>
            </td>
            {/* Allocated */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${tenant.allocated ? 'bg-green-500 dark:bg-green-400' : 'bg-gray-400 dark:bg-gray-500'}`} />
                    <span className={`text-xs font-medium ${tenant.allocated ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-500'}`}>
                        {tenant.allocated ? 'Allocated' : 'Unallocated'}
                    </span>
                </div>
            </td>

            {/* Created At */}
            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">{formatDate(tenant.createdAt)}</td>
            {/* Actions */}
            <td className="px-4 py-3">
                {canEdit ? (
                    <div className="flex items-center justify-end gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                        {!tenant.allocated && !hideAssign && (
                            (() => {
                                const isVerified =tenant.passport_verification_status === 'Verified';
                                return (
                                    <button 
                                        onClick={() => isVerified && onEdit(tenant, true)} 
                                        disabled={!isVerified}
                                        title={getAssignTooltip(tenant)} 
                                        className={`p-1.5 rounded-lg transition-all ${
                                            isVerified 
                                                ? "text-gray-400 dark:text-gray-500 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10" 
                                                : "text-gray-300 dark:text-gray-600 cursor-not-allowed opacity-40"
                                        }`}
                                    >
                                        <UserPlus size={15} />
                                    </button>
                                );
                            })()
                        )}
                        <button onClick={() => onEdit(tenant)} title="Edit" className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-lg transition-all">
                            <Edit3 size={15} />
                        </button>
                        <button onClick={() => onDelete(tenant)} title="Delete" className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all">
                            <Trash2 size={15} />
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center justify-end gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                        {canEditBeds && !tenant.allocated && !hideAssign && (
                            (() => {
                                const isVerified =tenant.passport_verification_status === 'Verified';
                                return (
                                    <button 
                                        onClick={() => isVerified && onEdit(tenant, true)} 
                                        disabled={!isVerified}
                                        title={getAssignTooltip(tenant)} 
                                        className={`p-1.5 rounded-lg transition-all ${
                                            isVerified 
                                                ? "text-gray-400 dark:text-gray-500 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10" 
                                                : "text-gray-300 dark:text-gray-600 cursor-not-allowed opacity-40"
                                        }`}
                                    >
                                        <UserPlus size={15} />
                                    </button>
                                );
                            })()
                        )}
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2 py-1 rounded bg-gray-50 dark:bg-gray-800/50">View Only</span>
                    </div>
                )}
            </td>
        </tr>
    );
});

TenantTableRow.displayName = 'TenantTableRow';

const TenantTable = memo(({ tenants, totalCount, sortField, sortDir, onSort, onView, onEdit, onDelete, canEdit, canEditBeds, hideAssign, isLoading, onProfilePicClick }) => {
    const SortHeader = ({ field, children }) => (
        <button onClick={() => onSort(field)} className="inline-flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
            {children} <ArrowUpDown size={12} className={sortField === field ? 'text-violet-500' : ''} />
        </button>
    );

    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-lg shadow-sm dark:shadow-none overflow-hidden transition-all duration-300">
            <div className="overflow-x-auto">
                <table className="table-auto w-full">
                    <thead>
                        <tr className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700/60">
                            <th className="px-4 py-3 whitespace-nowrap text-left"><SortHeader field="name">Name</SortHeader></th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Phone</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left"><SortHeader field="email">Email</SortHeader></th>
                            <th className="px-4 py-3 whitespace-nowrap text-left"><SortHeader field="status">Status</SortHeader></th>
                            <th className="px-4 py-3 whitespace-nowrap text-left"><SortHeader field="compliance_score">Compliance</SortHeader></th>
                            <th className="px-4 py-3 whitespace-nowrap text-left">Allocated</th>
                            <th className="px-4 py-3 whitespace-nowrap text-left"><SortHeader field="createdAt">Created At</SortHeader></th>
                            <th className="px-4 py-3 whitespace-nowrap text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-gray-100 dark:divide-gray-700/40">
                        {isLoading ? (
                            [...Array(6)].map((_, i) => (
                                <tr key={i} className="animate-pulse hover:bg-transparent">
                                    <td className="px-4 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0"></div>
                                            <div className="flex flex-col gap-1.5 w-full">
                                                <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                                                <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded w-20"></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4"><div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-24"></div></td>
                                    <td className="px-4 py-4">
                                        <div className="flex flex-col gap-1.5">
                                            <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
                                            <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded w-28"></div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full w-20"></div></td>
                                    <td className="px-4 py-4">
                                        <div className="flex flex-col gap-1.5">
                                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full w-12"></div>
                                            <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-20"></div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4"><div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-20"></div></td>
                                    <td className="px-4 py-4"><div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-24"></div></td>
                                    <td className="px-4 py-4">
                                        <div className="flex justify-end gap-2">
                                            <div className="w-7 h-7 rounded-lg bg-gray-200 dark:bg-gray-700"></div>
                                            <div className="w-7 h-7 rounded-lg bg-gray-200 dark:bg-gray-700"></div>
                                            <div className="w-7 h-7 rounded-lg bg-gray-200 dark:bg-gray-700"></div>
                                        </div>
                                    </td>
                                </tr>
                            ))
                            
                        ) : tenants.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="text-center py-12 text-gray-400 dark:text-gray-500 bg-gray-50/10 dark:bg-gray-900/10">
                                    <div className="text-lg mb-1">No tenants found</div>
                                    <div className="text-sm">Try adjusting your search or filters</div>
                                </td>
                            </tr>
                        ) : (
                            tenants.map(tenant => (
                                <TenantTableRow
                                    key={tenant.id}
                                    tenant={tenant}
                                    onView={onView}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                    canEdit={canEdit}
                                    canEditBeds={canEditBeds}
                                    hideAssign={hideAssign}
                                    onProfilePicClick={onProfilePicClick}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
});

TenantTable.displayName = 'TenantTable';

export default TenantTable;

