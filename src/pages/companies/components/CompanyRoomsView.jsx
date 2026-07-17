import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCompanyRooms } from '../../../features/companies/companyThunk';
import { Building2, Loader2, FileText } from 'lucide-react';
import RoomCard from '../../Rooms/components/List/RoomCard';

const getStatusBadgeClass = (s) => {
    switch (s) {
        case 'Active':
            return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20';
        case 'Draft':
            return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600';
        case 'Pending Approval':
            return 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-100 dark:border-amber-500/20';
        case 'Approved':
            return 'bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400 border border-cyan-100 dark:border-cyan-500/20';
        case 'Expiring Soon':
            return 'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400 border border-orange-100 dark:border-orange-500/20';
        case 'Expired':
        case 'Terminated':
            return 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400 border border-rose-100 dark:border-rose-500/20';
        default:
            return 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20';
    }
};

const getStatusStyles = (s) => {
    switch (s) {
        case 'Active':
            return {
                text: 'text-emerald-600 dark:text-emerald-400',
                bg: 'bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20'
            };
        case 'Draft':
            return {
                text: 'text-gray-500 dark:text-gray-400',
                bg: 'bg-gray-100 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-700/50'
            };
        case 'Pending Approval':
            return {
                text: 'text-amber-600 dark:text-amber-400',
                bg: 'bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20'
            };
        case 'Approved':
            return {
                text: 'text-cyan-600 dark:text-cyan-400',
                bg: 'bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-100 dark:border-cyan-500/20'
            };
        case 'Expiring Soon':
            return {
                text: 'text-orange-600 dark:text-orange-400',
                bg: 'bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20'
            };
        case 'Expired':
        case 'Terminated':
            return {
                text: 'text-rose-600 dark:text-rose-400',
                bg: 'bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20'
            };
        default:
            return {
                text: 'text-violet-600 dark:text-violet-400',
                bg: 'bg-violet-50 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-500/20'
            };
    }
};

function CompanyRoomsView({ company, contractId }) {
    const dispatch = useDispatch();

    const { companyRooms, companyRoomsStatus } = useSelector(s => s.companies);
    const { contracts } = useSelector(s => s.contracts || { contracts: [] });

    useEffect(() => {
        if (company?.id || company?._id) {
            const params = {};
            if (contractId) {
                params.contract_id = contractId;
            }
            dispatch(getCompanyRooms({ companyId: company.id || company._id, params }));
        }
    }, [dispatch, company, contractId]);

    // Group rooms by contract
    const groupedRooms = useMemo(() => {
        const groups = {};

        companyRooms.forEach(room => {
            let contractKey = 'no_contract';
            let contractName = 'No Contract Assigned';
            let contractStatus = '';

            if (room.contract_id && room.contract_id.contract_name) {
                contractKey = room.contract_id.id || room.contract_id._id;
                contractName = room.contract_id.contract_name;
                contractStatus = room.contract_id.status || '';
            }

            // Fallback lookup from contracts list if not populated
            if (contractKey !== 'no_contract' && !contractStatus && contracts) {
                const storeContract = contracts.find(c => (c.id || c._id) === contractKey);
                if (storeContract) {
                    contractStatus = storeContract.status || '';
                }
            }

            if (!groups[contractKey]) {
                groups[contractKey] = {
                    id: contractKey,
                    name: contractName,
                    status: contractStatus,
                    rooms: []
                };
            }

            groups[contractKey].rooms.push(room);
        });

        // Sort groups: "No Contract" at the bottom, others alphabetically
        return Object.values(groups).sort((a, b) => {
            if (a.id === 'no_contract') return 1;
            if (b.id === 'no_contract') return -1;
            return a.name.localeCompare(b.name);
        });
    }, [companyRooms, contracts]);

    if (companyRoomsStatus === 'loading') {
        return (
            <div className="flex-1 flex flex-col items-center justify-center py-24 text-gray-400">
                <Loader2 size={32} className="animate-spin mb-4 text-violet-500" />
                <p>Loading allocated rooms...</p>
            </div>
        );
    }

    // Check if a specific contract is selected and its status is not Active or Expiring Soon
    const selectedContract = contractId && contractId !== 'unassigned'
        ? contracts.find(c => (c.id || c._id) === contractId)
        : null;

    const isContractInactive = contractId && contractId !== 'unassigned' && selectedContract &&
        selectedContract.status !== 'Active' && selectedContract.status !== 'Expiring Soon';

    if (isContractInactive) {
        const styles = getStatusStyles(selectedContract.status);
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-gray-800 transition-colors duration-200">
                <div className="flex flex-col items-center max-w-sm">
                    {/* Status Styled Icon */}
                    <div className={`w-12 h-12 rounded-xl ${styles.bg} ${styles.text} flex items-center justify-center mb-4`}>
                        <FileText size={24} className="stroke-[2]" />
                    </div>

                    {/* Contract Details */}
                    <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">
                        {selectedContract.contract_name || selectedContract.name}
                    </h3>
                    <p className="text-[11px] text-gray-400 dark:text-gray-500 font-mono mt-0.5">
                        {selectedContract.contract_number || selectedContract.contractNumber}
                    </p>

                    {/* Big Status Text */}
                    <div className={`mt-6 text-3xl md:text-4xl font-bold tracking-wide uppercase ${styles.text}`}>
                        {selectedContract.status}
                    </div>

                    {/* Concise description */}
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-4 leading-relaxed max-w-xs border-t border-gray-100 dark:border-gray-700/60 pt-4 w-full">
                        Only Active or Expiring Soon contracts display room allocations.
                    </p>
                </div>
            </div>
        );
    }

    if (companyRooms.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center py-24 text-gray-400 dark:text-gray-500">
                <Building2 size={40} className="mb-3 opacity-40" />
                <p className="text-base font-medium">No Rooms Assigned</p>
                <p className="text-sm mt-1">This company currently has no allocated rooms.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full min-h-0">
            <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-8 custom-scrollbar">

                {groupedRooms.map(group => {
                    // Calculate sum of space for rooms in this group
                    const totalSpace = group.rooms.reduce((sum, r) => {
                        const val = parseFloat(r.space);
                        return sum + (isNaN(val) ? 0 : val);
                    }, 0);
                    const formattedSpace = parseFloat(totalSpace.toFixed(2));

                    return (
                        <div key={group.id} className="bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60 rounded-2xl overflow-hidden shadow-sm">
                            {/* Group Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 bg-gray-50/50 dark:bg-gray-800/80 border-b border-gray-100 dark:border-gray-700/60">
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${group.id === 'no_contract' ? 'bg-orange-50 text-orange-500 dark:bg-orange-500/10' : 'bg-violet-50 text-violet-500 dark:bg-violet-500/10'}`}>
                                        <FileText size={16} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{group.name}</h3>
                                            {group.id !== 'no_contract' && group.status && (
                                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadgeClass(group.status)}`}>
                                                    {group.status}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2 flex-wrap">
                                            <span>{group.rooms.length} room{group.rooms.length !== 1 ? 's' : ''}</span>
                                            {group.id !== 'no_contract' && (
                                                <>
                                                    <span className="text-gray-300 dark:text-gray-600">•</span>
                                                    <span>Total Space: <strong className="font-semibold text-gray-700 dark:text-gray-200">{formattedSpace}</strong></span>
                                                </>
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Rooms Grid */}
                            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
                                {group.rooms.map(room => (
                                    <RoomCard key={room.id || room._id} room={room} hideCompany={true} />
                                ))}
                            </div>
                        </div>
                    );
                })}

            </div>
        </div>
    );
}

export default CompanyRoomsView;
