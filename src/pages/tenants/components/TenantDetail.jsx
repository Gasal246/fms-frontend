import React, { memo, useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Building2, DoorOpen, Phone, Mail, User, Briefcase, Calendar, CheckCircle2, LogOut, BedDouble, ArrowRight, Loader2, FileText } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { checkInUser, checkOutUser, fetchUserSummary } from '../../../features/attendance/attendanceThunk';
import { clearUserSummary } from '../../../features/attendance/attendanceSlice';
import { fetchBeds } from '../../../features/beds/bedThunk';
import AttendanceNoteModal from '../../../components/AttendanceNoteModal';
import { useToast } from '../../../context/ToastContext';

const BED_TYPE_LABELS = {
    SINGLE_BED: "Single Bed",
    BUNK_UPPER: "Bunk Bed - Upper",
    BUNK_LOWER: "Bunk Bed - Lower"
};

// ─── Info group ───────────────────────────────────────────────────────────────
const InfoGroup = ({ icon: Icon, label, value, className = '' }) => (
    <div className={`p-4 rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700/60 ${className}`}>
        <div className="flex items-center gap-2.5 mb-2 text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            {Icon && <Icon size={12} className="text-violet-500" />}
            {label}
        </div>
        <div className="text-sm font-medium text-gray-800 dark:text-gray-100">{value || 'N/A'}</div>
    </div>
);

const getStatusDetails = (status) => {
    switch (Number(status)) {
        case 1: return { label: 'Active', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200/30' };
        case 2: return { label: 'Pending Verification', color: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-200/30' };
        case 3: return { label: 'Blocked', color: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400 border-red-200/30' };
        case 4: return { label: 'Deactivated', color: 'bg-gray-50 text-gray-700 dark:bg-gray-500/10 dark:text-gray-400 border-gray-200/30' };
        case 5: return { label: 'Draft', color: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400 border-violet-200/30' };
        default: return { label: 'Unknown', color: 'bg-gray-50 text-gray-700 dark:bg-gray-500/10 dark:text-gray-400 border-gray-200/30' };
    }
};

// ─── Main component ────────────────────────────────────────────────────────────
const TenantDetail = memo(({ tenant, onStatusChange, showAssignment = true, onProfilePicClick }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const toast = useToast();

    // Attendance state
    const { actionLoading, userSummary, summaryLoading } = useSelector(state => state.attendance);

    // Bed state (local to avoid overwriting global store)
    const [localBedData, setLocalBedData] = useState(null);
    const [isLoadingBed, setIsLoadingBed] = useState(false);

    // ⚠️ ALL hooks MUST come before any early return (Rules of Hooks)
    const [localCheckedIn, setLocalCheckedIn] = useState(false);
    const [statusReady, setStatusReady] = useState(false);
    const [noteModalOpen, setNoteModalOpen] = useState(false);

    // 1️⃣ Fetch real-time attendance status whenever this modal opens for a tenant
    useEffect(() => {
        const id = tenant?._id || tenant?.id;
        if (!id) return;

        setStatusReady(false);
        const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
        dispatch(fetchUserSummary({ user_id: id, date: today }));

        // Clean up summary when modal closes / tenant changes
        return () => { dispatch(clearUserSummary()); };
    }, [tenant?._id, tenant?.id, dispatch]);

    // 2️⃣ Fetch bed info when tenant is allocated
    useEffect(() => {
        const fetchBedInfo = async () => {
            const tenantId = tenant?.id || tenant?._id;
            if (tenantId && showAssignment) {
                setIsLoadingBed(true);
                try {
                    const { getBeds } = await import('../../../features/beds/bedAPI');
                    const data = await getBeds({ tenant_id: tenantId });
                    const bedsList = data?.items || data?.beds || data?.data || data || [];
                    setLocalBedData(bedsList.length > 0 ? bedsList[0] : null);
                } catch (error) {
                    console.error('Failed to fetch bed info:', error);
                } finally {
                    setIsLoadingBed(false);
                }
            }
        };
        fetchBedInfo();
    }, [tenant, showAssignment]);

    // 3️⃣ Once summary arrives, derive checked-in status
    //    An active check-in = record has check_in but NO check_out
    useEffect(() => {
        if (userSummary === null || userSummary === undefined) return;
        const records = userSummary.records || [];
        const isActivelyCheckedIn = records.some(r => r.check_in && !r.check_out);
        setLocalCheckedIn(isActivelyCheckedIn);
        setStatusReady(true);
    }, [userSummary]);

    // 4️⃣ Check-in / Check-out handler — flips localCheckedIn on success
    const handleCheckInOut = () => {
        setNoteModalOpen(true);
    };

    const handleNoteSubmit = useCallback(async (reason) => {
        if (!tenant) return;
        const userId = tenant._id || tenant.id;

        try {
            if (localCheckedIn) {
                await dispatch(checkOutUser({
                    user_id: userId,
                    user_type: 'tenant',
                    is_manual: true,
                    notes: reason,
                })).unwrap();
                setLocalCheckedIn(false);
                toast.success('Tenant checked out successfully');
                onStatusChange?.('Checked Out');
            } else {
                await dispatch(checkInUser({
                    user_id: userId,
                    user_type: 'tenant',
                    is_manual: true,
                    notes: reason,
                })).unwrap();
                setLocalCheckedIn(true);
                toast.success('Tenant checked in successfully');
                onStatusChange?.('Checked In');
            }
            setNoteModalOpen(false);
        } catch (error) {
            toast.error(typeof error === 'string' ? error : (error?.message || 'Failed to update attendance status'));
        }
    }, [localCheckedIn, tenant, dispatch, onStatusChange]);

    // Early return AFTER all hooks
    if (!tenant) return null;
    
    const isLoading = summaryLoading && !statusReady;

    return (
        <div className="px-5 py-5 space-y-5 max-h-[75vh] overflow-y-auto custom-scrollbar">
            {/* Compact Header Section */}
            <div className="flex items-center gap-4 pb-5 border-b border-gray-100 dark:border-gray-800">
                <div className="relative shrink-0 group cursor-pointer" onClick={() => onProfilePicClick?.()}>
                    <div className="w-16 h-16 rounded-xl bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center border-2 border-white dark:border-gray-800 shadow-lg overflow-hidden relative">
                        {tenant.user_image || tenant.image ? (
                            <img src={tenant.user_image || tenant.image} alt={tenant.name} className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-2xl font-bold text-violet-500 select-none">
                                {tenant.name?.charAt(0).toUpperCase() || '?'}
                            </span>
                        )}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white text-[10px] font-medium">Edit</span>
                        </div>
                    </div>
                    <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-gray-800 ${tenant.allocation_status === 'yes' || tenant.allocation_status === true || tenant.allocated === true 
                        ? 'bg-green-500' : 'bg-gray-400'
                        }`} />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-1">
                        <div className="flex flex-col min-w-0 w-full sm:w-auto">
                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 truncate">{tenant.name}</h3>
                                {tenant.employee_id && (
                                    <span className="shrink-0 px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400 border border-violet-200/30">
                                        ID: {tenant.employee_id}
                                    </span>
                                )}
                                {tenant.compliance_score !== undefined && (() => {
                                    const score = tenant.compliance_score || 0;
                                    let pillColor = 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400 border border-red-200/30';
                                    if (score === 100) {
                                        pillColor = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200/30';
                                    } else if (score >= 50) {
                                        pillColor = 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200/30';
                                    }
                                    return (
                                        <span className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-bold ${pillColor}`}>
                                            Compliance: {score}%
                                        </span>
                                    );
                                })()}
                                {tenant.status !== undefined && (() => {
                                    const statusDetails = getStatusDetails(tenant.status);
                                    return (
                                        <span className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-bold border ${statusDetails.color}`}>
                                            {statusDetails.label}
                                        </span>
                                    );
                                })()}
                            </div>

                        </div>

                        <div className="flex items-center gap-2 shrink-0 sm:pt-0.5 w-full sm:w-auto justify-start sm:justify-end">
                            {isLoading ? (
                                <div className="h-7 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                            ) : (
                                <>
                                    <span className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium flex items-center gap-1.5 border whitespace-nowrap ${localCheckedIn
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                                        : 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
                                        }`}>
                                        {localCheckedIn ? <CheckCircle2 size={13} /> : <LogOut size={13} />}
                                        {localCheckedIn ? 'In' : 'Out'}
                                    </span>
                                    <button
                                        onClick={handleCheckInOut}
                                        disabled={actionLoading}
                                        className={`px-3.5 py-1.5 rounded-lg text-[11px] font-medium transition-all flex items-center gap-1.5 shadow-sm whitespace-nowrap
                                            ${localCheckedIn
                                                ? 'bg-white border border-gray-200 text-red-600 hover:bg-red-50 dark:bg-gray-800 dark:border-gray-700'
                                                : 'bg-violet-600 text-white hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600'
                                            } disabled:opacity-50 hover:-translate-y-0.5`}
                                    >
                                        {actionLoading ? (
                                            <Loader2 size={12} className="animate-spin" />
                                        ) : localCheckedIn ? 'Check-out' : 'Check-in'}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Compact Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <InfoGroup icon={User} label="Employee ID" value={tenant.employee_id} className="p-3" />
                <InfoGroup icon={Phone} label="Phone" value={tenant.phone} className="p-3" />
                <InfoGroup icon={Mail} label="Email" value={tenant.email} className="p-3 truncate" />
                <InfoGroup icon={Calendar} label="DOB" value={tenant.dob ? new Date(tenant.dob).toLocaleDateString() : 'N/A'} className="p-3" />
                <InfoGroup icon={Building2} label="Company" value={tenant.company_name || tenant.company_id} className="p-3" />
                <InfoGroup icon={User} label="Client" value={tenant.company_name || tenant.client_name} className="p-3" />
                <InfoGroup icon={User} label="Gender" value={tenant.gender} className="p-3 capitalize" />
                <InfoGroup icon={MapPin} label="Nationality" value={tenant.nationality} className="p-3" />
                <InfoGroup icon={MapPin} label="State" value={tenant.country_state} className="p-3" />
                <InfoGroup icon={Calendar} label="Join Date" value={tenant.createdAt ? new Date(tenant.createdAt).toLocaleDateString() : 'N/A'} className="p-3" />
                <InfoGroup icon={User} label="Emerg. Name" value={tenant.emergency_contact_name} className="p-3" />
                <InfoGroup icon={Phone} label="Emerg. Phone" value={tenant.emergency_contact_phone} className="p-3" />
                <InfoGroup icon={FileText} label="Contract" value={tenant.contract_number ? `${tenant.contract_name} (${tenant.contract_number})` : 'No Contract'} className="p-3 truncate" />
                <InfoGroup icon={Calendar} label="Contract End" value={tenant.contract_end_date ? new Date(tenant.contract_end_date).toLocaleDateString() : 'N/A'} className="p-3 sm:col-span-3" />
            </div>

            {/* Side-by-Side Details Panel */}
            <div className={`grid grid-cols-1 ${showAssignment ? 'md:grid-cols-2' : ''} gap-4 pt-4 border-t border-gray-100 dark:border-gray-800`}>
                {/* Room Assignment Details */}
                {showAssignment && (
                    <div className="space-y-2.5">
                        <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
                            <MapPin size={11} className="text-violet-500" /> Assignment
                        </div>

                        {isLoadingBed ? (
                            <div className="flex items-center justify-center p-4 bg-gray-50/50 dark:bg-gray-800/40 rounded-xl border border-gray-100 dark:border-gray-700/60">
                                <Loader2 size={14} className="text-violet-500 animate-spin mr-2" />
                                <span className="text-[11px] text-gray-400">Loading...</span>
                            </div>
                        ) : localBedData ? (
                            <div
                                onClick={() => {
                                    const room = localBedData.room_id;
                                    const roomId = room?._id || room?.id;
                                    if (roomId) {
                                        navigate(`/client/rooms/${roomId}`, { state: { roomNumber: room?.room_number, company_id: room?.company_id } });
                                    } else {
                                        navigate(`/client/rooms`);
                                    }
                                }}
                                className="group p-3 rounded-xl border border-violet-100 dark:border-violet-500/20 cursor-pointer transition-all hover:bg-violet-50/30 dark:hover:bg-violet-500/5"
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex gap-4">
                                        <div>
                                            <div className="flex items-center gap-1.5 mb-1 text-[9px] font-medium text-violet-500/80 uppercase tracking-wider">
                                                <BedDouble size={11} /> Bed
                                            </div>
                                            <div className="text-xs font-medium text-gray-800 dark:text-gray-100">
                                                {localBedData.bed_number || 'N/A'}
                                                {localBedData.type && (
                                                    <span className="ml-1 text-[10px] font-normal text-gray-400 dark:text-gray-500">
                                                        ({BED_TYPE_LABELS[localBedData.type] || localBedData.type.replace('_', ' ')})
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="w-px h-8 bg-gray-100 dark:bg-gray-800 self-center" />
                                        <div>
                                            <div className="flex items-center gap-1.5 mb-1 text-[9px] font-medium text-indigo-500/80 uppercase tracking-wider">
                                                <DoorOpen size={11} /> Room
                                            </div>
                                            <div className="text-xs font-medium text-gray-800 dark:text-gray-100 group-hover:text-violet-600 dark:group-hover:text-violet-400">
                                                {localBedData.room_id?.room_number || 'N/A'}
                                            </div>
                                        </div>
                                    </div>
                                    <ArrowRight size={14} className="text-violet-400 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </div>
                        ) : (
                            <div className="p-3 rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700/60 text-center">
                                <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Not assigned</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Today's Attendance History */}
                <div className="space-y-2.5">
                    <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
                        <Calendar size={11} className="text-violet-500" /> Today's Attendance
                    </div>
                    <div className="bg-gray-50/30 dark:bg-gray-800/20 rounded-xl p-3 border border-gray-100 dark:border-gray-700/60">
                        <div className="max-h-[120px] overflow-y-auto custom-scrollbar space-y-2 pr-1">
                            <div className="flex justify-between items-center text-[10px] font-medium text-gray-400 uppercase tracking-wider pb-1 border-b border-gray-100 dark:border-gray-800">
                                <span>Event</span>
                                <span>Time</span>
                            </div>
                            {isLoading ? (
                                <div className="space-y-2 py-2">
                                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4" />
                                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2" />
                                </div>
                            ) : userSummary?.records?.length > 0 ? (
                                userSummary.records.map((record, i) => (
                                    <div key={record.id || i} className="border-b border-gray-100/50 dark:border-gray-700/30 last:border-0 pb-1.5 pt-0.5">
                                        <div className="flex justify-between items-center text-[11px]">
                                            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                                                <CheckCircle2 size={12} /> Check-in
                                            </span>
                                            <span className="text-gray-500 font-medium">
                                                {record.check_in
                                                    ? new Date(record.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                                    : '—'}
                                            </span>
                                        </div>
                                        {record.check_out && (
                                            <div className="flex justify-between items-center text-[11px] mt-1">
                                                <span className="flex items-center gap-1.5 text-amber-500 font-medium">
                                                    <LogOut size={12} /> Check-out
                                                </span>
                                                <span className="text-gray-500 font-medium">
                                                    {new Date(record.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        )}
                                        {record.total_hours > 0 && (
                                            <div className="text-[10px] text-gray-400 dark:text-gray-500 pt-1">
                                                Duration: {record.total_hours} hrs
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="text-[10px] text-gray-400 text-center py-4 italic">No records today.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Attendance Note Modal */}
            <AttendanceNoteModal
                isOpen={noteModalOpen}
                onClose={() => setNoteModalOpen(false)}
                onSubmit={handleNoteSubmit}
                title={localCheckedIn ? 'Reason for Manual Check-Out' : 'Reason for Manual Check-In'}
                actionLabel={localCheckedIn ? 'Check Out' : 'Check In'}
            />
        </div>
    );
});

TenantDetail.displayName = 'TenantDetail';

export default TenantDetail;