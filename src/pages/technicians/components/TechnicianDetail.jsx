import React, { memo, useEffect } from 'react';
import { Phone, Mail, User, Briefcase, Calendar, ShieldCheck, Hash, Loader2, Activity, MapPin } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTechnicianDetail } from '../../../features/technicians/technicianThunk';
import { clearSelectedTechnician } from '../../../features/technicians/technicianSlice';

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

const TechnicianDetail = memo(({ technicianId }) => {
    const dispatch = useDispatch();
    const { selectedTechnician, detailStatus } = useSelector(state => state.technicians);

    useEffect(() => {
        if (technicianId) {
            dispatch(fetchTechnicianDetail(technicianId));
        }
        return () => {
            dispatch(clearSelectedTechnician());
        };
    }, [technicianId, dispatch]);

    if (detailStatus === 'loading' || !selectedTechnician) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 size={32} className="text-violet-500 animate-spin" />
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Fetching technician details...</p>
            </div>
        );
    }

    const technician = selectedTechnician;
    const assignedSite = technician.site_name || 'No site assigned';

    return (
        <div className="px-5 py-5 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
            {/* Header Section */}
            <div className="flex items-center gap-5 pb-6 border-b border-gray-100 dark:border-gray-800">
                <div className="relative shrink-0">
                    <div className="w-20 h-20 rounded-2xl bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center border-2 border-white dark:border-gray-800 shadow-xl overflow-hidden">
                        {technician.profile_picture ? (
                            <img src={technician.profile_picture} alt={technician.name} className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-3xl font-bold text-violet-500 select-none">
                                {technician.name?.charAt(0).toUpperCase() || <User size={32} />}
                            </span>
                        )}
                    </div>
                    <span className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-4 border-white dark:border-gray-800 ${technician.status === 1 ? 'bg-emerald-500' : 'bg-gray-400'
                        }`} />
                </div>

                <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-1 truncate">
                        {technician.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400 border border-violet-200 dark:border-violet-500/20">
                            Technician
                        </span>
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${technician.status === 1
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                            : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
                            }`}>
                            {technician.status === 1 ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoGroup icon={Mail} label="Email Address" value={technician.email} />
                <InfoGroup icon={Phone} label="Phone Number" value={technician.phone} />
                <InfoGroup icon={MapPin} label="Assigned Site" value={assignedSite} />
                <InfoGroup icon={Calendar} label="Joined Date" value={technician.createdAt ? new Date(technician.createdAt).toLocaleDateString() : 'N/A'} />
            </div>

            {/* Additional Details */}
            <div className="pt-2">
                <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3 px-1">
                    System Information
                </div>
                <div className="p-4 rounded-xl bg-gray-50/30 dark:bg-gray-800/20 border border-gray-100 dark:border-gray-700/60">
                    <div className="space-y-3">
                  
                        <div className="flex justify-between text-xs">
                            <span className="text-gray-500">Account Created</span>
                            <span className="text-gray-800 dark:text-gray-200 font-medium">{technician.createdAt ? new Date(technician.createdAt).toLocaleString() : 'N/A'}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
});

TechnicianDetail.displayName = 'TechnicianDetail';

export default TechnicianDetail;
