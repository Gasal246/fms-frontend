import React, { useState } from 'react';
import { MapPin, Edit3, Trash2, ChevronDown, ChevronUp, Layers, Copy } from 'lucide-react';
import Image01 from '../../../images/user-64-01.jpg';

// ─── Role label helper ────────────────────────────────────────────────────────
export function getRoleLabel(coordinator) {
    const role = coordinator?.role_id;
    if (!role) return 'Coordinator';
    if (typeof role === 'object') return role.name || 'Coordinator';
    if (role === 'ROLE_COORDINATOR') return 'Coordinator';
    return role;
}

// ─── Single coordinator row ───────────────────────────────────────────────────
export default function CoordinatorRow({ coordinator, onEdit, onDelete, onDetail, onAssignSite }) {
    const [isExpanded, setIsExpanded] = useState(false);

    const zones = Array.isArray(coordinator.assigned_zones) && coordinator.assigned_zones.length > 0
        ? coordinator.assigned_zones
        : (coordinator.assigned_zone ? [coordinator.assigned_zone] : []);

    return (
        <div className="flex flex-col bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 hover:border-violet-300 dark:hover:border-violet-500/50 shadow-sm hover:shadow-md transition-all rounded-xl overflow-hidden group h-max self-start">
            <div className="p-4 flex flex-col gap-3">
                {/* Header: Avatar and Role/Status */}
                <div className="flex justify-between items-start">
                    <img
                        src={Image01}
                        alt={coordinator.full_name}
                        className="w-12 h-12 rounded-full object-cover ring-4 ring-gray-50 dark:ring-gray-700/50"
                    />
                    <div className="flex flex-col items-end gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${coordinator.status === 1 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]'}`} title={coordinator.status === 1 ? 'Active' : 'Blocked'} />
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400 border border-violet-200 dark:border-violet-500/20">
                            {getRoleLabel(coordinator)}
                        </span>
                    </div>
                </div>

                {/* Name & Email */}
                <div>
                    <div className="flex items-center gap-1.5">
                        <button
                            onClick={() => onDetail(coordinator)}
                            className="font-bold text-base text-gray-800 dark:text-gray-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors truncate block text-left leading-tight"
                        >
                            {coordinator.full_name}
                        </button>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 group/email">
                        <span className="text-xs text-gray-500 dark:text-gray-400 truncate">{coordinator.email}</span>
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(coordinator.email);
                            }}
                            className="text-gray-400 hover:text-violet-500 opacity-0 group-hover/email:opacity-100 transition-all cursor-pointer shrink-0"
                            title="Copy Email"
                        >
                            <Copy size={12} />
                        </button>
                    </div>
                </div>

                {/* Zones */}
                <div className="mt-2 flex items-center gap-2 px-1">
                    <Layers size={13} className="text-gray-400 dark:text-gray-500 shrink-0" />
                    {zones.length > 0 ? (
                        <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">
                                {zones[0].zone_name}
                            </span>
                            {zones.length > 1 && (
                                <button
                                    onClick={() => onAssignSite(coordinator)}
                                    className="shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 ring-1 ring-gray-200 dark:ring-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors cursor-pointer"
                                    title="Manage Assigned Zones"
                                >
                                    +{zones.length - 1}
                                </button>
                            )}
                        </div>
                    ) : (
                        <span className="text-xs text-gray-400 dark:text-gray-500 italic">No Zones Assigned</span>
                    )}
                </div>
            </div>

            {/* Actions Footer */}
            <div className="mt-auto border-t border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/30 p-2 flex items-center gap-1">
                <button onClick={() => onAssignSite(coordinator)} title="Assign Site" className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20 transition-all mr-auto">
                    <MapPin size={12} />
                    Assign
                </button>
                <button onClick={() => onEdit(coordinator)} title="Edit" className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-all">
                    <Edit3 size={14} />
                </button>
                <button onClick={() => onDelete(coordinator)} title="Delete" className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                    <Trash2 size={14} />
                </button>
            </div>
        </div>
    );
}
