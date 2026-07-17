import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Loader2, CheckCircle2, Clock, Building2, Users, Settings, Calendar, ShieldAlert 
} from 'lucide-react';
import SingleDatePicker from '../../../components/SingleDatePicker';

export default function ReviewStep({
    // navigation
    onBack,
    onSubmit,
    onCancel,
    isMatching,
    error,
    // data
    selectedRooms,
    selectedTenants,
    totalAvailableBeds,
    targetCompany,
    assignmentDate, setAssignmentDate,
}) {
    const navigate = useNavigate();

    return (
        <div className="w-1/3 h-full px-4 flex flex-col min-h-0 font-sans">
            {/* Step header + nav */}
            <div className="mb-6 shrink-0 flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-850 dark:text-white">Step 3: Review &amp; Confirm</h2>
                    <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">Review allocations and date configs before final submission</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={onCancel}
                        className="btn bg-transparent border-gray-250 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800/60 text-gray-600 dark:text-gray-300 shadow-xs transition-all active:scale-95 text-xs py-1.5 px-3"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onBack}
                        className="btn bg-transparent border-gray-250 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800/60 text-gray-600 dark:text-gray-300 shadow-xs transition-all active:scale-95 text-xs py-1.5 px-3"
                    >
                        Back
                    </button>
                    <button
                        onClick={onSubmit}
                        disabled={selectedTenants.length === 0 || selectedRooms.length === 0 || isMatching}
                        className="btn bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1.5 border border-transparent disabled:bg-transparent disabled:border-slate-300 dark:disabled:border-slate-700 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm text-xs py-1.5 px-3.5"
                    >
                        {isMatching ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <span>Assign Bulk</span>
                                <CheckCircle2 size={14} />
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-50 dark:bg-red-500/5 border border-red-200 dark:border-red-500/20 px-4 py-3 rounded-xl text-xs text-red-600 dark:text-red-400 font-semibold mb-4 shrink-0 flex items-center gap-2">
                    <ShieldAlert size={14} className="text-red-500" />
                    <span>{error}</span>
                </div>
            )}

            {selectedRooms.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/20 dark:bg-slate-900/20">
                    <Clock size={32} className="text-slate-500 mb-2 opacity-50" />
                    <p className="text-sm text-slate-400 dark:text-slate-300 font-bold">Awaiting selections</p>
                    <p className="text-xs text-slate-500 mt-1.5 max-w-[240px] leading-relaxed">Review options will compile once room and tenant selections are complete.</p>
                </div>
            ) : (
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 min-h-0 pr-1 pb-6">
                    {/* Selected Rooms */}
                    <div className="border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-800/40 rounded-2xl overflow-hidden flex flex-col h-full min-h-0 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-650 transition-all duration-300">
                        <div className="bg-slate-50 dark:bg-slate-800/80 px-5 py-4 border-b border-slate-200 dark:border-slate-700/60 flex items-center justify-between shrink-0 select-none">
                            <div className="flex items-center gap-2">
                                <Building2 size={16} className="text-violet-500" />
                                <span className="text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">Selected Rooms</span>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20">
                                {selectedRooms.length}
                            </span>
                        </div>
                        <div className="overflow-y-auto p-4 space-y-2.5 flex-1 min-h-0 custom-scrollbar">
                            {selectedRooms.map(room => (
                                <div 
                                    key={room.id || room._id} 
                                    className="p-3.5 bg-slate-50/40 dark:bg-slate-900/20 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 rounded-xl border border-slate-200/50 dark:border-slate-850 flex items-center justify-between transition-all hover:border-violet-500/20"
                                >
                                    <div>
                                        <div className="text-xs font-semibold text-slate-850 dark:text-slate-200">Room {room.room_number}</div>
                                        <div className="text-[10px] text-slate-450 dark:text-slate-500 mt-0.5 font-medium">
                                            Block {room.building_id?.building_name || '—'} - Floor {room.floor || 0}
                                        </div>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 border border-green-100 dark:border-green-500/20 uppercase tracking-wide">
                                        {room.available_space} Beds
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/80 px-5 py-4 border-t border-slate-200 dark:border-slate-700/60 flex justify-between items-center shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-350">
                            <span>Total Capacity</span>
                            <span className="text-green-600 dark:text-green-400 font-bold text-sm">{totalAvailableBeds} Beds</span>
                        </div>
                    </div>

                    {/* Selected Tenants */}
                    <div className="border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-800/40 rounded-2xl overflow-hidden flex flex-col h-full min-h-0 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-650 transition-all duration-300">
                        <div className="bg-slate-50 dark:bg-slate-800/80 px-5 py-4 border-b border-slate-200 dark:border-slate-700/60 flex items-center justify-between shrink-0 select-none">
                            <div className="flex items-center gap-2">
                                <Users size={16} className="text-violet-500" />
                                <span className="text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">Selected Tenants</span>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20">
                                {selectedTenants.length}
                            </span>
                        </div>
                        <div className="overflow-y-auto p-4 space-y-2.5 flex-1 min-h-0 custom-scrollbar">
                            {selectedTenants.length === 0 ? (
                                <div className="py-12 text-center text-xs text-slate-400 dark:text-slate-500 italic font-semibold">No tenants selected yet.</div>
                            ) : (
                                selectedTenants.map(t => (
                                    <div 
                                        key={t.id || t._id} 
                                        className="p-3.5 bg-slate-50/40 dark:bg-slate-900/20 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 rounded-xl border border-slate-200/50 dark:border-slate-850 flex items-center justify-between transition-all hover:border-violet-500/20"
                                    >
                                        <div>
                                            <div className="text-xs font-semibold text-slate-850 dark:text-slate-200">{t.name}</div>
                                            <div className="text-[10px] text-slate-450 dark:text-slate-500 mt-0.5 font-mono">
                                                ID: {t.employee_id || t.uuid || '—'}
                                            </div>
                                        </div>
                                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-500/20 uppercase tracking-wide">
                                            Verified
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/80 px-5 py-4 border-t border-slate-200 dark:border-slate-700/60 flex justify-between items-center shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-350">
                            <span>Total Selected</span>
                            <span className="text-violet-600 dark:text-violet-400 font-bold text-sm">{selectedTenants.length} Tenants</span>
                        </div>
                    </div>

                    {/* Allocation Config */}
                    <div className="border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-800/40 rounded-2xl overflow-hidden flex flex-col h-full min-h-0 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-650 transition-all duration-300">
                        <div className="bg-slate-50 dark:bg-slate-800/80 px-5 py-4 border-b border-slate-200 dark:border-slate-700/60 flex items-center gap-2 shrink-0 select-none">
                            <Settings size={16} className="text-violet-500" />
                            <span className="text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">Allocation Config</span>
                        </div>
                        <div className="p-6 flex-1 overflow-y-auto space-y-6 custom-scrollbar">
                            {/* Date select block */}
                            <div className="space-y-2.5">
                                <label className="flex items-center gap-1.5 text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider select-none">
                                    <Calendar size={12} className="text-slate-400" />
                                    Allocation Date
                                </label>
                                <SingleDatePicker date={assignmentDate} setDate={setAssignmentDate} />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
