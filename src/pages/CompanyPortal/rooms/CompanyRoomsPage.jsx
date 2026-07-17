import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../../services/axiosInstance';
import CompanyLayout from '../layout/CompanyLayout';
import { BedDouble, Building, MapPin, Users as UsersIcon, Home, ChevronRight } from 'lucide-react';

const PremiumRoomSkeleton = () => (
    <div className="relative overflow-hidden rounded-3xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl border border-white/40 dark:border-gray-700/50 p-6 shadow-lg animate-pulse">
        <div className="flex items-start justify-between mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gray-200 dark:bg-gray-700"></div>
            <div className="w-24 h-8 rounded-full bg-gray-200 dark:bg-gray-700"></div>
        </div>
        <div className="space-y-4">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-lg w-2/3"></div>
            <div className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-lg w-full"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-lg w-3/4"></div>
            </div>
        </div>
        <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-700/50 flex justify-between">
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-lg w-1/3"></div>
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-full w-6"></div>
        </div>
    </div>
);

function CompanyRoomsPage() {
    const navigate = useNavigate();
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('company_token');
        if (!token) { navigate('/company/login'); return; }

        const fetchRooms = async () => {
            try {
                const user = JSON.parse(localStorage.getItem('company_user') || '{}');
                const companyId = user._id || user.id;
                if (!companyId) { setLoading(false); return; }
                const res = await axiosInstance.get('/rooms', { params: { company_id: companyId } });
                const data = res.data?.data ?? res.data;
                setRooms(Array.isArray(data) ? data : (data?.rooms || data?.items || []));
            } catch (e) {
                setError(e?.response?.data?.message || 'Failed to load rooms.');
            } finally {
                setLoading(false);
            }
        };
        fetchRooms();
    }, [navigate]);

    return (
        <CompanyLayout>
            <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900/20 p-4 sm:p-6 lg:p-10 overflow-y-hidden">
                <div className="max-w-7xl mx-auto space-y-8">

                    {/* Hero Header */}
                    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-gray-800 shadow-xl border border-gray-100 dark:border-gray-700 p-6 sm:p-10 z-10">
                        {/* Decorative background gradients */}
                        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-violet-400/10 dark:bg-violet-500/10 blur-3xl pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 rounded-full bg-fuchsia-400/10 dark:bg-fuchsia-500/10 blur-3xl pointer-events-none"></div>

                        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="flex items-center gap-4 sm:gap-5">
                                <div className="flex h-12 w-12 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-500/30 text-white transform transition-transform hover:scale-105 duration-300">
                                    <BedDouble className="w-6 h-6 sm:w-8 sm:h-8" strokeWidth={1.5} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h1 className="text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 tracking-tight truncate">
                                        Company Rooms
                                    </h1>
                                    <p className="text-xs sm:text-base font-medium text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1.5 sm:gap-2 flex-wrap">
                                        Assigned <span className="px-2 py-0.5 rounded-md bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 font-bold">{rooms.length}</span> rooms
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    {error ? (
                        <div className="rounded-2xl bg-red-50 dark:bg-red-500/10 p-6 border border-red-200 dark:border-red-500/20 flex items-center gap-4 text-red-700 dark:text-red-400">
                            <div className="p-3 bg-red-100 dark:bg-red-500/20 rounded-xl">
                                <Home size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">Error Loading Rooms</h3>
                                <p className="text-sm opacity-90 mt-1">{error}</p>
                            </div>
                        </div>
                    ) : loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => <PremiumRoomSkeleton key={i} />)}
                        </div>
                    ) : rooms.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-gray-300 dark:border-gray-700 bg-white/50 dark:bg-gray-800/30 backdrop-blur-sm p-16 text-center">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-6 shadow-inner">
                                <BedDouble size={36} className="text-gray-400" />
                            </div>
                            <h3 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">No rooms assigned yet</h3>
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                                There are currently no rooms assigned to your company. Please contact your system administrator to request room assignments.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {rooms.map(room => {
                                const isAvailable = room.status === 'available' || room.status === 1;
                                return (
                                    <div key={room._id || room.id} className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-gray-800 p-4 sm:p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-2xl hover:shadow-violet-500/10 hover:-translate-y-1 transition-all duration-300 cursor-pointer">
                                        {/* Background hover effect */}
                                        <div className="absolute inset-0 bg-gradient-to-br from-violet-50/50 to-transparent dark:from-violet-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

                                        <div className="relative z-10">
                                            <div className="flex items-start justify-between gap-3 mb-4 sm:mb-5">
                                                <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-2xl bg-violet-50 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 transform group-hover:bg-violet-500 group-hover:text-white group-hover:rotate-3 transition-all duration-300">
                                                    <BedDouble className="w-6 h-6 sm:w-[26px] sm:h-[26px]" strokeWidth={1.5} />
                                                </div>
                                                <span className={`inline-flex shrink-0 items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold shadow-sm ${isAvailable
                                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                                                        : 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400 border border-orange-200 dark:border-orange-500/30'
                                                    }`}>
                                                    <span className={`relative flex h-2 w-2`}>
                                                        {isAvailable && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
                                                        <span className={`relative inline-flex rounded-full h-2 w-2 ${isAvailable ? 'bg-emerald-500' : 'bg-orange-500'}`}></span>
                                                    </span>
                                                    {room.status || 'Available'}
                                                </span>
                                            </div>

                                            <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white mb-4 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors truncate">
                                                {room.room_number || room.room_name || room.name || 'Unnamed Room'}
                                            </h3>

                                            <div className="space-y-3 pt-2">
                                                {room.building_name && (
                                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300 p-2 rounded-xl bg-gray-50/50 dark:bg-gray-700/30">
                                                        <div className="p-1.5 bg-white dark:bg-gray-800 rounded-lg shadow-sm text-gray-400">
                                                            <MapPin size={16} />
                                                        </div>
                                                        <span className="font-medium truncate">{room.building_name}</span>
                                                    </div>
                                                )}
                                                {room.floor && (
                                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300 p-2 rounded-xl bg-gray-50/50 dark:bg-gray-700/30">
                                                        <div className="p-1.5 bg-white dark:bg-gray-800 rounded-lg shadow-sm text-gray-400">
                                                            <Building size={16} />
                                                        </div>
                                                        <span className="font-medium">Floor {room.floor}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-700/50 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex items-center justify-center p-1.5 rounded-lg bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400">
                                                        <UsersIcon size={16} />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Capacity</span>
                                                        <span className="text-sm font-bold text-gray-900 dark:text-white">{room.capacity || room.bed_count || 0} Beds</span>
                                                    </div>
                                                </div>
                                                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400 group-hover:bg-violet-500 group-hover:text-white transition-colors duration-300 shadow-sm">
                                                    <ChevronRight size={16} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </CompanyLayout>
    );
}

export default CompanyRoomsPage;
