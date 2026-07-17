import React, { useState, useMemo } from 'react';
import { Layers, ChevronDown, ChevronUp, Plus, UserCircle2 } from 'lucide-react';
import CoordinatorRow from './CoordinatorRow';

// ─── Zone sub-group inside a site card ───────────────────────────────────────
export default function ZoneGroup({ zone, coordinators, searchQuery, onAdd, onEdit, onDelete, onDetail, onAssignSite }) {
    const [collapsed, setCollapsed] = useState(false);

    const filtered = useMemo(() => {
        if (!searchQuery) return coordinators;
        const q = (searchQuery || '').toLowerCase();
        return coordinators.filter(c =>
            c.full_name?.toLowerCase().includes(q) ||
            c.email?.toLowerCase().includes(q) ||
            c.phone?.toLowerCase().includes(q)
        );
    }, [coordinators, searchQuery]);

    if (searchQuery && filtered.length === 0) return null;

    return (
        <div className="mt-1 mb-2 rounded-xl border border-gray-100 dark:border-gray-700/40 overflow-hidden">
            {/* Zone header */}
            <div className="flex items-center justify-between px-3 py-2 bg-gray-50/80 dark:bg-gray-700/30">
                <button
                    onClick={() => setCollapsed(p => !p)}
                    className="flex items-center gap-2 flex-1 min-w-0 text-left"
                >
                    <Layers size={13} className="text-amber-500 shrink-0" />
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-300 truncate">
                        {zone.zone_name || zone.name || 'Zone'}
                    </span>
                    <span className="text-[10px] text-gray-400 ml-1">({filtered.length})</span>
                    {collapsed
                        ? <ChevronDown size={12} className="text-gray-400 shrink-0" />
                        : <ChevronUp size={12} className="text-gray-400 shrink-0" />
                    }
                </button>
                <button
                    onClick={() => onAdd(zone._campRef, zone)}
                    className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 border border-amber-200 dark:border-amber-500/20 rounded-lg transition-all shrink-0"
                >
                    <Plus size={10} />
                    Add
                </button>
            </div>

            {/* Coordinator rows */}
            {!collapsed && (
                filtered.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4 items-start bg-gray-50/30 dark:bg-gray-800/30 max-h-[36rem] overflow-y-auto custom-scrollbar">
                        {filtered.map(c => (
                            <CoordinatorRow
                                key={c.id || c._id}
                                coordinator={c}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onDetail={onDetail}
                                onAssignSite={onAssignSite}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center py-4 gap-2 text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-800/60">
                        <UserCircle2 size={16} className="opacity-40" />
                        <span className="text-xs">No coordinators in this zone</span>
                    </div>
                )
            )}
        </div>
    );
}
