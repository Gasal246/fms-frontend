import React, { memo } from 'react';
import { X, Calendar, DollarSign, CreditCard, Phone, FileText, MapPin, Settings, Clock, User } from 'lucide-react';

const DetailItem = memo(({ icon, label, value, valueClass = "text-gray-900 dark:text-gray-100" }) => (
    <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-3">
            <div className="text-indigo-500">
                {icon}
            </div>
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{label}</span>
        </div>
        <div className={`text-sm ${valueClass}`}>
            {value}
        </div>
    </div>
));

DetailItem.displayName = 'DetailItem';

const TenantSidebar = memo(({ bed, roomName, roomNumber, onClose }) => {
    if (!bed || !bed.tenant) return (
        <div className="hidden lg:block lg:w-96 p-8 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col items-center justify-center text-center opacity-50">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                <User size={32} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-bold mb-1">No Tenant Selected</h3>
            <p className="text-sm text-gray-500">Click an occupied bed to view details</p>
        </div>
    );

    const { tenant } = bed;

    return (
        <div className="lg:w-96 w-full animate-slide-in sticky top-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 overflow-hidden shadow-xl dark:shadow-none">
                <div className="p-6">
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl overflow-hidden bg-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-indigo-600/20">
                                {tenant.image || tenant.user_image ? (
                                    <img src={tenant.image || tenant.user_image} alt={tenant.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="select-none">{tenant.name?.charAt(0).toUpperCase() || '?'}</span>
                                )}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">{tenant.name}</h2>
                                <p className="text-xs text-gray-500 font-medium">{bed.number} · {roomName}, {roomNumber}</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-400"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="space-y-1">
                        <DetailItem icon={<Calendar size={16} />} label="Joined On" value={tenant.joined} />
                        <div className="h-px bg-gray-100 dark:bg-gray-700/40 my-2"></div>
                        <DetailItem
                            icon={<DollarSign size={16} />}
                            label="Monthly Rent"
                            value={`₹${tenant.rent} /month`}
                            valueClass="text-lg font-bold"
                        />
                        <div className="h-px bg-gray-100 dark:bg-gray-700/40 my-2"></div>
                        <DetailItem
                            icon={<CreditCard size={16} />}
                            label="Advance Paid"
                            value={
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-gray-900 dark:text-white">₹{tenant.paid}</span>
                                    <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-bold rounded">Paid</span>
                                </div>
                            }
                        />
                        <div className="h-px bg-gray-100 dark:bg-gray-700/40 my-2"></div>
                        <DetailItem icon={<Phone size={16} />} label="Phone" value={tenant.phone} valueClass="text-indigo-500 font-bold" />
                        <div className="h-px bg-gray-100 dark:bg-gray-700/40 my-2"></div>
                        <DetailItem
                            icon={<FileText size={16} />}
                            label="ID Proof"
                            value={
                                <button className="flex items-center gap-2 text-xs font-bold bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                                    {tenant.idProof}
                                    <X size={12} className="rotate-45" />
                                </button>
                            }
                        />
                        <div className="h-px bg-gray-100 dark:bg-gray-700/40 my-2"></div>
                        <DetailItem icon={<MapPin size={16} />} label="Address" value={tenant.address} />
                    </div>

                    <div className="mt-8 space-y-3">
                        <button className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm  shadow-lg shadow-indigo-600/20 transition-all active:scale-[0.98]">
                            <Settings size={18} />
                            Edit Tenant Details
                        </button>
                        <button className="w-full flex items-center justify-center gap-2 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-sm font-bold transition-all active:scale-[0.98]">
                            <Clock size={18} />
                            View All Options
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
});

TenantSidebar.displayName = 'TenantSidebar';

export default TenantSidebar;
