import React, { memo } from 'react';
import { Bed, User, ChevronRight, Phone, Calendar, UserPlus, Briefcase, UserMinus, Trash2, Edit2 } from 'lucide-react';

const BedCard = memo(({ bed, isSelected, onClick, canEdit }) => {
    const isOccupied = !!(bed.tenant_id || bed.tenant);
    const tenant = bed.tenant_id;
    const isPlaceholder = bed.isPlaceholder;
    const currentStatus = bed.status

    const hasRealName = (bed.bed_number && bed.bed_number !== 'N/A') || (bed.number && bed.number !== 'N/A');
    const rawName = bed.bed_number && bed.bed_number !== 'N/A' ? bed.bed_number : (bed.number && bed.number !== 'N/A' ? bed.number : null);

    let displayBedName = '';
    if (isPlaceholder || !hasRealName) {
        displayBedName = bed.displayName || 'N/A';
    } else {
        if (rawName && !isNaN(Number(rawName))) {
            displayBedName = `BED ${rawName}`;
        } else {
            displayBedName = rawName || 'N/A';
        }
    }

    const STATUS_COLORS = {
        available: 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
        occupied: 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
        reserved: 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20', 

    };

    return (
        <div
            onClick={() => onClick(bed)}
            className={`group bg-white dark:bg-gray-800 rounded-2xl border transition-all duration-300 cursor-pointer overflow-hidden transform hover:-translate-y-1 ${isSelected
                ? 'border-indigo-500 ring-4 ring-indigo-500/10 shadow-lg'
                : 'border-gray-100 dark:border-gray-700/60 shadow-xs hover:shadow-xl'
                }`}
        >
            <div className="p-5">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl flex items-center justify-center border transition-colors ${isOccupied
                            ? 'border-amber-100 bg-amber-50 text-amber-500 dark:border-amber-500/20 dark:bg-amber-500/10'
                            : isPlaceholder
                                ? 'border-indigo-100 bg-indigo-50 text-indigo-500 dark:border-indigo-500/20 dark:bg-indigo-500/10'
                                : 'border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30 text-gray-400 dark:text-gray-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400'
                            }`}>
                            {isOccupied ? <User size={20} /> : (isPlaceholder ? <UserPlus size={20} /> : <Bed size={20} />)}
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest block">
                                    {isOccupied && displayBedName}
                                </span>
                                {canEdit && !isPlaceholder && isOccupied && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onClick(bed, 'edit_name'); }}
                                        className="p-0.5 text-gray-400 hover:text-indigo-500 transition-colors"
                                        title="Edit Bed Name"
                                    >
                                        <Edit2 size={10} />
                                    </button>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-bold text-gray-800 dark:text-white leading-tight">
                                    {isOccupied && tenant ? tenant.name.toUpperCase() : displayBedName}
                                </h3>
                                {canEdit && !isPlaceholder && !isOccupied && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onClick(bed, 'edit_name'); }}
                                        className="p-1 text-gray-400 hover:text-indigo-500 transition-colors"
                                        title="Edit Bed Name"
                                    >
                                        <Edit2 size={14} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${STATUS_COLORS[currentStatus?.toLowerCase()] || STATUS_COLORS.available}`}>
                            {currentStatus}
                        </span>
                        {!isPlaceholder && (
                            <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 uppercase tracking-wide border border-slate-200/50 dark:border-slate-600/30">
                                {{
                                    SINGLE_BED: "Single Bed",
                                    BUNK_UPPER: "Bunk Bed - Upper",
                                    BUNK_LOWER: "Bunk Bed - Lower"
                                }[bed.type] || "Single Bed"}
                            </span>
                        )}
                    </div>
                </div>

                {/* Content Area */}
                <div className="min-h-[48px] flex flex-col justify-center">
                    {isOccupied && tenant ? (
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-[11px]">
                                <Briefcase size={14} className="text-gray-300 dark:text-gray-600 shrink-0" />
                                <span className="text-gray-500 dark:text-gray-400 font-medium truncate">{tenant.company_name || 'Self Tenant'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px]">
                                <Calendar size={14} className="text-gray-300 dark:text-gray-600 shrink-0" />
                                <span className="text-gray-500 dark:text-gray-400 font-medium truncate">
                                    Assigned At: {bed.tenant_assigned_at ? new Date(bed.tenant_assigned_at).toLocaleDateString() : (tenant.createdAt ? new Date(tenant.createdAt).toLocaleDateString() : 'N/A')}
                                </span>
                            </div>
                        </div>
                    ) : isPlaceholder ? (
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight italic">Available for Assignment</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight italic">No Tenant Assigned</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Standard Project Action Footer */}
            <div className="border-t border-gray-100 dark:border-gray-700/60 px-4 py-3 bg-gray-50/10 dark:bg-gray-800/20 mt-auto">
                <div className="flex items-center gap-2">
                    {isOccupied ? (
                        <>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onClick(bed, 'detail');
                                }}
                                className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-[10px] font-bold text-gray-500 dark:text-gray-400 hover:border-indigo-500 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200 shadow-sm active:scale-95 uppercase tracking-wider flex items-center justify-center gap-1.5"
                            >
                                <ChevronRight size={14} className="text-gray-300 dark:text-gray-500" />
                                Details
                            </button>
                            {canEdit && (
                                <>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onClick(bed, 'assign');
                                        }}
                                        className="flex-1 px-3 py-2 bg-gray-900 hover:bg-black dark:bg-indigo-500/20 dark:hover:bg-indigo-500/30 border border-transparent dark:border-indigo-500/20 rounded-xl text-[10px] font-bold text-white dark:text-indigo-300 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 uppercase tracking-wider flex items-center justify-center gap-1.5"
                                    >
                                        <UserPlus size={14} />
                                        Change
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onClick(bed, 'unassign');
                                        }}
                                        className="px-3 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 border border-rose-100 dark:border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 transition-all duration-200 shadow-sm active:scale-95"
                                        title="Unassign Tenant"
                                    >
                                        <UserMinus size={14} />
                                    </button>
                                </>
                            )}
                        </>
                    ) : (
                        <div className="flex items-center gap-2 w-full">
                            {canEdit ? (
                                <>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onClick(bed, 'assign');
                                        }}
                                        className={`flex-1 px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 uppercase tracking-widest flex items-center justify-center gap-2 ${isPlaceholder
                                            ? 'bg-gray-900 hover:bg-black dark:bg-indigo-500/20 dark:hover:bg-indigo-500/30 text-white dark:text-indigo-300'
                                            : 'bg-gray-900 dark:bg-indigo-500/10 hover:bg-black dark:hover:bg-indigo-500/20 text-white dark:text-indigo-400'
                                            }`}
                                    >
                                        <UserPlus size={16} />
                                        {isPlaceholder ? 'Assign Balance Slot' : 'Assign Tenant'}
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onClick(bed, 'delete');
                                        }}
                                        className="px-3 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 border border-rose-100 dark:border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 transition-all duration-200 shadow-sm active:scale-95"
                                        title={isPlaceholder ? 'Remove Balance Slot' : 'Delete Bed'}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </>
                            ) : (
                                <div className="flex-1 text-center py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                    No actions available
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});

BedCard.displayName = 'BedCard';

export default BedCard;
