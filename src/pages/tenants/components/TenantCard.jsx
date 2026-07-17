import React, { memo } from 'react';
import { Phone, Mail, Edit3, Trash2, UserPlus, Copy } from 'lucide-react';
import { copyToClipboard, gmailComposeUrl } from '../utils/helpers';
import { formatDate } from '../../../utils/Utils';
import { useNavigate } from 'react-router-dom';

// Renders an avatar — real photo or violet initial
function Avatar({ src, name, size = 'w-14 h-14', textSize = 'text-lg' }) {
    const initial = name ? name.charAt(0).toUpperCase() : '?';
    if (src) {
        return <img src={src} alt={name} className={`${size} rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-700 group-hover:ring-violet-300 dark:group-hover:ring-violet-500/40 transition-all`} />;
    }
    return (
        <div className={`${size} rounded-full ring-2 ring-gray-200 dark:ring-gray-700 group-hover:ring-violet-300 dark:group-hover:ring-violet-500/40 transition-all bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center`}>
            <span className={`${textSize} font-bold text-violet-600 dark:text-violet-400 select-none`}>{initial}</span>
        </div>
    );
}
const getAssignTooltip = (tenant) => {
    if (!tenant.passport_image) {
        return "Passport document must be uploaded before room allocation.";
    }
    if (tenant.passport_verification_status !== 'Verified') {
        return "Passport document must be verified before room allocation.";
    }
    return "Assign";
};

const TenantCard = memo(({ tenant, onView, onEdit, onDelete, canEdit, canEditBeds, hideAssign, onProfilePicClick }) => {
    const navigate = useNavigate();
    return (
        <div className="col-span-full sm:col-span-6 lg:col-span-4 xl:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700/60 shadow-sm dark:shadow-none hover:shadow-lg transition-all duration-300 group overflow-hidden">
                <div className="p-5">
                    <div className="flex items-start gap-3.5">
                        <div className="relative shrink-0 cursor-pointer group/avatar" onClick={(e) => { e.stopPropagation(); onProfilePicClick?.(tenant); }}>
                            <Avatar src={tenant.image} name={tenant.name} />
                            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity z-10">
                                <span className="text-white text-[10px] font-medium">Edit</span>
                            </div>
                            <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-gray-800 ${tenant.allocated ? 'bg-green-500 dark:bg-green-400' : 'bg-gray-400 dark:bg-gray-500'} z-20`} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <button onClick={() => onView(tenant)} className="font-semibold text-sm text-gray-800 dark:text-gray-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors text-left truncate block max-w-[150px]">
                                    {tenant.name}
                                </button>
                                {tenant.employee_id && (
                                    <span className="inline-flex items-center px-1.5 py-0.2 text-[9px] font-bold font-mono rounded bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20">
                                        {tenant.employee_id}
                                    </span>
                                )}
                            </div>
                            {tenant.company_id ? (
                                <button
                                    onClick={(e) => { e.stopPropagation(); navigate(`/client/companies/${tenant.company_id}`); }}
                                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 hover:underline transition-colors truncate block text-left font-bold mt-0.5 w-full"
                                    title={tenant.company_name || 'Assigned Company'}
                                >
                                    {tenant.company_name || 'Assigned Company'}
                                </button>
                            ) : (
                                <div className="text-xs text-teal-600 dark:text-teal-400 truncate font-bold mt-0.5 w-full" title="Own User">
                                    Own User
                                </div>
                            )}
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                                <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${tenant.allocated ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-500'}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${tenant.allocated ? 'bg-green-500 dark:bg-green-400' : 'bg-gray-400 dark:bg-gray-500'}`} />
                                    {tenant.allocated ? 'Allocated' : 'Unallocated'}
                                </span>
                                {(() => {
                                    const score = tenant.compliance_score || 0;
                                    let pillColor = 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400';
                                    if (score === 100) {
                                        pillColor = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400';
                                    } else if (score >= 50) {
                                        pillColor = 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400';
                                    }
                                    return (
                                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold ${pillColor}`}>
                                            {score}%
                                        </span>
                                    );
                                })()}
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
                                        <span className={`inline-flex items-center px-1.5 py-0.5 text-[9px] font-semibold rounded ${badgeColor}`} title={tenant.passport_rejection_reason || ''}>
                                            Passport: {status}
                                        </span>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>
                    <div className="mt-4 space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                            <Phone size={13} className="text-gray-300 dark:text-gray-600 shrink-0" />
                            <span className="text-gray-500 dark:text-gray-400 truncate">{tenant.phone || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <Mail size={13} className="text-gray-300 dark:text-gray-600 shrink-0" />
                            <div className="flex items-center gap-1.5 min-w-0">
                                <span className="text-gray-500 dark:text-gray-400 truncate">{tenant.email || 'N/A'}</span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); copyToClipboard(tenant.email); }}
                                    className="text-gray-300 dark:text-gray-600 hover:text-violet-500 transition-colors shrink-0"
                                    title="Click to copy"
                                >
                                    <Copy size={11} />
                                </button>
                                <a
                                    href={gmailComposeUrl(tenant.email)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-gray-300 dark:text-gray-600 hover:text-violet-500 transition-colors shrink-0"
                                    title="Send Email"
                                >
                                    <Mail size={11} />
                                </a>
                            </div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 pt-1">
                            <span>Created At: <span className="text-gray-600 dark:text-gray-400">{formatDate(tenant.createdAt)}</span></span>
                        </div>
                    </div>
                </div>
                {canEdit ? (
                    <div className="border-t border-gray-200 dark:border-gray-700/60 flex divide-x divide-gray-200 dark:divide-gray-700/60">
                        {!tenant.allocated && !hideAssign && (
                            (() => {
                                const isVerified = tenant.passport_image && tenant.passport_verification_status === 'Verified';
                                return (
                                    <button 
                                        onClick={() => isVerified && onEdit(tenant, true)} 
                                        disabled={!isVerified}
                                        title={getAssignTooltip(tenant)} 
                                        className={`flex-1 text-center text-sm font-medium px-3 py-2.5 transition-colors flex items-center justify-center gap-1.5 ${
                                            isVerified 
                                                ? "text-violet-500 hover:text-violet-600 dark:hover:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-500/5" 
                                                : "text-gray-300 dark:text-gray-600 cursor-not-allowed opacity-50"
                                        }`}
                                    >
                                        <UserPlus size={14} />Assign
                                    </button>
                                );
                            })()
                        )}
                        <button onClick={() => onEdit(tenant)} className="flex-1 text-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/30 font-medium px-3 py-2.5 transition-colors flex items-center justify-center gap-1.5">
                            <Edit3 size={14} />Edit
                        </button>
                        <button onClick={() => onDelete(tenant)} className="flex-1 text-center text-sm text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/5 font-medium px-3 py-2.5 transition-colors flex items-center justify-center gap-1.5">
                            <Trash2 size={14} />Remove
                        </button>
                    </div>
                ) : (
                    <div className="border-t border-gray-200 dark:border-gray-700/60 flex flex-col">
                        {canEditBeds && !tenant.allocated && !hideAssign && (
                            (() => {
                                const isVerified = tenant.passport_image && tenant.passport_verification_status === 'Verified';
                                return (
                                    <button 
                                        onClick={() => isVerified && onEdit(tenant, true)} 
                                        disabled={!isVerified}
                                        title={getAssignTooltip(tenant)} 
                                        className={`w-full text-center text-sm font-medium px-3 py-2.5 transition-colors flex items-center justify-center gap-1.5 border-b border-gray-200 dark:border-gray-700/60 ${
                                            isVerified 
                                                ? "text-violet-500 hover:text-violet-600 dark:hover:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-500/5" 
                                                : "text-gray-300 dark:text-gray-600 cursor-not-allowed opacity-50"
                                        }`}
                                    >
                                        <UserPlus size={14} />Assign to Bed
                                    </button>
                                );
                            })()
                        )}
                        <div className="px-3 py-2.5 bg-gray-50/50 dark:bg-gray-900/10 text-center">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">View Only Mode</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
});

TenantCard.displayName = 'TenantCard';

export default TenantCard;
