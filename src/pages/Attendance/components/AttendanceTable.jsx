import React from 'react';
import { User, Clock, CalendarCheck, Info } from 'lucide-react';
import moment from 'moment';

const AttendanceTable = ({ records, isLoading, onRowClick, onManualClick }) => {

    if (isLoading) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/60 overflow-hidden min-h-[400px] flex items-center justify-center">
                <div className="flex flex-col items-center justify-center space-y-4">
                    <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">Loading attendance data...</p>
                </div>
            </div>
        );
    }

    if (!records || records.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/60 overflow-hidden min-h-[400px] flex items-center justify-center">
                <div className="flex flex-col items-center justify-center space-y-3 text-center px-4">
                    <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800/50 rounded-full flex items-center justify-center mb-2 border border-gray-100 dark:border-gray-700">
                        <Info className="text-gray-400" size={28} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">No Attendance Records Found</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-[250px]">
                        No check-in or check-out records exist for the selected filters.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-[#111c2e] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800/40 overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-800/60">
                            <th className="py-4 px-6 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">User</th>
                            <th className="py-4 px-6 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="py-4 px-6 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Method</th>
                            <th className="py-4 px-6 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">First Check-In</th>
                            <th className="py-4 px-6 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Last Check-Out</th>
                            <th className="py-4 px-6 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Total Hours</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-800/40">
                        {records.map((record) => (
                            <tr
                                key={record.user_id}
                                onClick={() => onRowClick(record)}
                                className="hover:bg-violet-50/30 dark:hover:bg-violet-500/5 transition-colors cursor-pointer group"
                            >
                                <td className="py-4 px-6 whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center flex-shrink-0 border border-violet-200 dark:border-violet-500/30 group-hover:bg-violet-200 dark:group-hover:bg-violet-500/30 transition-colors">
                                            <User size={16} className="text-violet-600 dark:text-violet-400" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                                                {record.user_name}
                                            </div>
                                            <div className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mt-0.5">{record.user_type_label}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-4 px-6 whitespace-nowrap">
                                    <span className="px-2.5 py-1 rounded-full text-xs font-medium flex w-fit items-center gap-1.5 border bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                                        <CalendarCheck size={14} /> Attended
                                    </span>
                                </td>
                                <td className="py-4 px-6 whitespace-nowrap">
                                    {record.is_manual ? (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onManualClick(record.notes || "Manual entry reason not specified");
                                            }}
                                            className="px-2.5 py-1 rounded-full text-xs font-semibold flex w-fit items-center gap-1.5 border bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-all cursor-pointer shadow-sm active:scale-95"
                                            title="Click to view reason"
                                        >
                                            <Info size={12} className="text-amber-600 dark:text-amber-400" />
                                            Manual
                                        </button>
                                    ) : (
                                        <span className="px-2.5 py-1 rounded-full text-xs font-medium flex w-fit items-center gap-1.5 border bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20">
                                            System
                                        </span>
                                    )}
                                </td>
                                <td className="py-4 px-6 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {record.check_in ? moment(record.check_in).format('hh:mm A') : '-'}
                                </td>
                                <td className="py-4 px-6 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {record.check_out ? moment(record.check_out).format('hh:mm A') : 'Active'}
                                </td>
                                <td className="py-4 px-6 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                        <Clock size={16} className="text-gray-400" />
                                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                                            {record.total_hours ? `${record.total_hours.toFixed(2)} hrs` : '0.00 hrs'}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AttendanceTable;
