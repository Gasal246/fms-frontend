import React, { useState, useMemo } from 'react';
import { MapPin, ChevronDown, ChevronUp, Plus, UserCircle2 } from 'lucide-react';
import ZoneGroup from './ZoneGroup';
import CoordinatorRow from './CoordinatorRow';

// ─── Site card with zones ─────────────────────────────────────────────────────
export default function SiteGroup({ site, zones, coordinators, searchQuery, onAdd, onEdit, onDelete, onAssignSite, onDetail }) {
    const [collapsed, setCollapsed] = useState(true);

    const handleToggle = () => {
        setCollapsed(!collapsed);
    };

    const siteId = (site?.id || site?._id)?.toString();

    // Coordinators directly under this site (no zone)
    const zoneIds = new Set(zones.map(z => (z.id || z._id)?.toString()));

    const directCoords = useMemo(() =>
        coordinators.filter(c => {
            const zId = c.zone_id?.toString();
            return !zId || !zoneIds.has(zId);
        }),
        [coordinators, zoneIds]
    );

    // Group coordinators by zone
    const zoneCoordMap = useMemo(() => {
        const map = {};
        zones.forEach(z => { map[(z.id || z._id)?.toString()] = []; });
        coordinators.forEach(c => {
            const zId = c.zone_id?.toString();
            if (zId && map[zId]) map[zId].push(c);
        });
        return map;
    }, [zones, coordinators]);

    // Total visible count (for search)
    const allFiltered = useMemo(() => {
        if (!searchQuery) return coordinators;
        const q = (searchQuery || '').toLowerCase();
        return coordinators.filter(c =>
            c.full_name?.toLowerCase().includes(q) ||
            c.email?.toLowerCase().includes(q) ||
            c.phone?.toLowerCase().includes(q)
        );
    }, [coordinators, searchQuery]);

    if (searchQuery && allFiltered.length === 0) return null;

    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-2xl shadow-sm overflow-hidden">
            {/* Site header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700/60">
                <button
                    onClick={handleToggle}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left"
                >
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-violet-100 dark:bg-violet-500/20">
                        <MapPin size={15} className="text-violet-500" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="font-bold text-sm text-gray-800 dark:text-gray-100 truncate">
                            {site?.camp_name || site?.name || 'Site'}
                        </h3>
                        <p className="text-xs text-gray-400 dark:text-gray-500">
                            {!collapsed && ` · ${allFiltered.length} coordinator${allFiltered.length !== 1 ? 's' : ''}`}
                        </p>
                    </div>
                    {collapsed
                        ? <ChevronDown size={15} className="text-gray-400 ml-1 shrink-0" />
                        : <ChevronUp size={15} className="text-gray-400 ml-1 shrink-0" />
                    }
                </button>
                <button
                    onClick={() => onAdd(site, null)}
                    className="ml-3 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10 hover:bg-violet-100 dark:hover:bg-violet-500/20 border border-violet-200 dark:border-violet-500/20 rounded-lg transition-all shrink-0"
                >
                    <Plus size={12} />
                    Add Coordinator
                </button>
            </div>

            {/* Body */}
            {!collapsed && (
                <div className="px-4 py-3 space-y-1">
                    {/* Zone sub-groups */}
                    {zones.map(zone => (
                        <ZoneGroup
                            key={(zone.id || zone._id)?.toString()}
                            zone={{ ...zone, _campRef: site }}
                            coordinators={zoneCoordMap[(zone.id || zone._id)?.toString()] || []}
                            searchQuery={searchQuery}
                            onAdd={onAdd}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onDetail={onDetail}
                            onAssignSite={onAssignSite}
                        />
                    ))}

                    {/* Direct coordinators (no zone) */}
                    {directCoords.length > 0 && (
                        <div className={`${zones.length > 0 ? 'mt-2 pt-2 border-t border-dashed border-gray-100 dark:border-gray-700/40' : ''}`}>
                            {zones.length > 0 && (
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 px-1 mb-1">
                                    No Zone
                                </p>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4 items-start bg-gray-50/30 dark:bg-gray-800/30 max-h-[36rem] overflow-y-auto custom-scrollbar">
                                {directCoords.filter(c => {
                                    if (!searchQuery) return true;
                                    const q = (searchQuery || '').toLowerCase();
                                    return c.full_name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q);
                                }).map(c => (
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
                        </div>
                    )}

                    {/* Empty state for entire site */}
                    {allFiltered.length === 0 && zones.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-8 gap-2 text-gray-400 dark:text-gray-500">
                            <UserCircle2 size={28} className="opacity-30" />
                            <p className="text-sm font-medium">No coordinators assigned yet</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
