import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, Loader2, AlertCircle } from 'lucide-react';
import ModalBasic from '../../../../../components/ModalBasic';
import { useDispatch, useSelector } from 'react-redux';
import { getTenants } from '../../../../../features/tenants/tenantSlice';
import { fetchRoomDetail } from '../../../../../features/rooms/roomSlice';
import { updateBed, fetchBeds } from '../../../../../features/beds/bedThunk';
import { useToast } from '../../../../../context/ToastContext';
import SingleDatePicker from '../../../../../components/SingleDatePicker';
import { Link } from 'react-router-dom';

const AssignTenantModal = ({ isOpen, setIsOpen, selectedBed, roomCompanyId }) => {
    const dispatch = useDispatch();
    const toast = useToast();
    const { tenants, status, total } = useSelector((state) => state.tenants);
    const { currentRoom } = useSelector((state) => state.rooms);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTenant, setSelectedTenant] = useState(null);
    const [page, setPage] = useState(1);
    const [assignmentDate, setAssignmentDate] = useState(new Date().toISOString().split('T')[0]);
    const [isAssigning, setIsAssigning] = useState(false);
    const [bedNumber, setBedNumber] = useState('');
    const [bedNumberError, setBedNumberError] = useState('');
    const [confirmCompanyModalOpen, setConfirmCompanyModalOpen] = useState(false);
    const observer = React.useRef();
    const limit = 5;
    const isTenantAllocated = selectedTenant && (selectedTenant.allocated || selectedTenant.allocation_status);
    const isTenantPassportUnverified = selectedTenant && (selectedTenant.passport_verification_status !== 'Verified');

    useEffect(() => {
        if (selectedBed && isOpen) {
            const num = selectedBed.displayName || selectedBed.bed_number || selectedBed.number || '';
            setBedNumber(num === 'N/A' ? '' : num);
        }
    }, [selectedBed, isOpen]);
    const isLoading = status === 'loading';
    const isFetchingMore = isLoading && page > 1;
    const [isDebouncing, setIsDebouncing] = useState(false);

    useEffect(() => {
        setIsDebouncing(true);
        const handler = setTimeout(() => {
            if (isOpen) {
                setPage(1);
                const params = {
                    page: 1,
                    limit,
                    search: searchTerm
                };
                if (!searchTerm) {
                    params.allocation_status = false;
                    params.status = 1;
                }
                dispatch(getTenants(params));
            }
            setIsDebouncing(false);
        }, 500);

        return () => clearTimeout(handler);
    }, [isOpen, dispatch, searchTerm, limit]);

    const lastTenantRef = useCallback(node => {
        if (isLoading) return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            // Only fetch more if we have reached the bottom AND there's more to fetch
            // Also ensure we are not already at the end of total pages
            if (entries[0].isIntersecting && tenants.length < total && !isLoading) {
                setPage(prevPage => {
                    const nextPage = prevPage + 1;
                    const params = {
                        page: nextPage,
                        limit,
                        search: searchTerm,
                        append: true
                    };
                    if (!searchTerm) {
                        params.allocation_status = false;
                        params.status = 1;
                    }
                    dispatch(getTenants(params));
                    return nextPage;
                });
            }
        }, { threshold: 1.0 }); // Be more specific about visibility
        if (node) observer.current.observe(node);
    }, [isLoading, tenants.length, total, dispatch, searchTerm, limit]);

    // Memoize the filtered list to prevent unnecessary re-renders and re-calculations
    const filteredTenants = useMemo(() => {
        return tenants || [];
    }, [tenants]);

    // Track the total actually available in the filtered set if the server provides it
    // But for pagination, we usually rely on the server's total for the filtered query.

    const handleClose = () => {
        setIsOpen(false);
        setSearchTerm('');
        setSelectedTenant(null);
    };

    const handleConfirmAssignmentClick = () => {
        if (!selectedTenant || !selectedBed) return;

        if (selectedTenant.passport_verification_status !== 'Verified') {
            toast.error("Passport verification required before room allocation.");
            return;
        }

        if (Number(selectedTenant.status) !== 1) {
            const statusNames = { 0: 'Deleted', 2: 'Pending', 3: 'Blocked', 4: 'Deactivated', 5: 'Unverified' };
            const currentStatus = statusNames[Number(selectedTenant.status)] || 'Deleted';
            toast.error(`Cannot assign room: Tenant is currently ${currentStatus}.`);
            return;
        }



        const getSafeId = (val) => {
            if (!val) return null;
            if (typeof val === 'string') return val;
            if (val._id) return String(val._id);
            if (val.id) return String(val.id);
            return String(val);
        };
        
        const finalRoomCompanyId = getSafeId(roomCompanyId) || getSafeId(currentRoom?.company_id);
        const tenantCompanyId = getSafeId(selectedTenant?.company_id);

        if (finalRoomCompanyId && tenantCompanyId !== finalRoomCompanyId) {
            setConfirmCompanyModalOpen(true);
            return;
        }

        executeAssignment();
    };

    const executeAssignment = async () => {
        setIsAssigning(true);
        setBedNumberError('');
        try {
            const bedId = selectedBed._id || selectedBed.id;
            const result = await dispatch(updateBed({
                tenant_id: selectedTenant._id || selectedTenant.id,
                assignment_date: assignmentDate,
                room_id: currentRoom?._id || currentRoom?.id,
                camp_id: currentRoom?.camp_id,
                zone_id: currentRoom?.zone_id,
                building_id: currentRoom?.building_id,
                contract_id: currentRoom?.contract_id?._id || currentRoom?.contract_id?.id || currentRoom?.contract_id,
            }, bedId)).unwrap();

            if (result) {
                // Re-fetch beds to update the UI
                const roomId = currentRoom?._id || currentRoom?.id;
                if (roomId) {
                    dispatch(fetchBeds({ room_id: roomId }));
                    dispatch(fetchRoomDetail(roomId));
                }
                toast.success(`Tenant assigned to Bed successfully!`);
                setConfirmCompanyModalOpen(false);
                handleClose();
            }
        } catch (error) {
            console.error('Failed to assign tenant:', error);
            toast.error(error?.message || 'Failed to assign tenant. Please try again.');
        } finally {
            setIsAssigning(false);
        }
    };

    return (
        <ModalBasic
            id="assign-tenant-modal"
            modalOpen={isOpen}
            setModalOpen={handleClose}
            title={confirmCompanyModalOpen ? "Company Mismatch" : `Assign Tenant — ${selectedBed?.displayName || selectedBed?.bed_number || selectedBed?.number || 'N/A'}${selectedBed?.type ? ' (' + ({
                SINGLE_BED: "Single Bed",
                BUNK_UPPER: "Bunk Bed - Upper",
                BUNK_LOWER: "Bunk Bed - Lower"
            }[selectedBed.type] || selectedBed.type.replace('_', ' ')) + ')' : ''}`}
        >
            {confirmCompanyModalOpen ? (
                <div className="p-6">
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-500 mb-4 shadow-sm border border-amber-100 dark:border-amber-800/50">
                            <AlertCircle size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Company Mismatch</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-[280px] mx-auto">
                            This room is assigned to a company, but the selected tenant is not under that company. Are you sure you want to assign them to this room?
                        </p>
                        <div className="flex flex-col sm:flex-row-reverse gap-3">
                            <button
                                className={`flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-violet-500/20 active:scale-95 flex items-center justify-center gap-2 ${isAssigning ? 'opacity-70 cursor-not-allowed' : ''}`}
                                onClick={executeAssignment}
                                disabled={isAssigning}
                            >
                                {isAssigning ? <Loader2 size={16} className="animate-spin" /> : null}
                                {isAssigning ? 'Assigning...' : 'Yes, Assign Anyway'}
                            </button>
                            <button
                                className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 font-semibold text-sm transition-all duration-200 active:scale-95"
                                onClick={() => setConfirmCompanyModalOpen(false)}
                                disabled={isAssigning}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    <div className="p-0">
                        <div className="p-5 pb-0 flex flex-col gap-4">
                            <div className="relative group">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Find a tenant..."
                                    className="w-full pl-11 pr-11 py-3 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 rounded-xl text-sm focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/50 outline-none transition-all dark:text-gray-200 placeholder:text-gray-400 font-medium"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                {(isLoading && page === 1 || isDebouncing) && (
                                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                                        <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="flex flex-col gap-1.5 flex-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Assignment Date</label>
                                    <SingleDatePicker
                                        date={assignmentDate}
                                        setDate={setAssignmentDate}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 h-[380px] flex flex-col overflow-hidden">
                            <div className="relative flex-1 min-h-0 group/scroll">
                                {/* Top Fade Indicator */}
                                <div className="absolute top-0 inset-x-0 h-6 bg-gradient-to-b from-white dark:from-gray-800 to-transparent z-10 pointer-events-none opacity-0 group-hover/scroll:opacity-100 transition-opacity duration-500" />

                                <div className="h-full overflow-y-auto px-5 py-2 space-y-1.5 scrollbar-hide relative">
                                    <style dangerouslySetInnerHTML={{
                                        __html: `
                                    .scrollbar-hide::-webkit-scrollbar { display: none; }
                                    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
                                `}} />
                                    {isLoading && page === 1 ? (
                                        <div className="h-full flex flex-col items-center justify-center space-y-4 animate-pulse">
                                            <div className="relative">
                                                <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                                                <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full" />
                                            </div>
                                            <p className="text-sm font-medium text-gray-400">Fetching tenants...</p>
                                        </div>
                                    ) : filteredTenants.length > 0 ? (
                                        <>
                                            {filteredTenants.map((tenant, index) => {
                                                const isSelected = selectedTenant?.id === tenant.id;
                                                const isLast = filteredTenants.length === index + 1;
                                                return (
                                                    <div
                                                        key={tenant._id}
                                                        ref={isLast ? lastTenantRef : null}
                                                        onClick={() => setSelectedTenant(tenant)}
                                                        className={`flex items-center justify-between p-3.5 rounded-xl transition-all cursor-pointer group/item border ${isSelected
                                                            ? 'bg-gray-50/80 dark:bg-gray-700/40 border-gray-200 dark:border-gray-600 shadow-sm'
                                                            : 'hover:bg-gray-50/30 dark:hover:bg-gray-700/20 border-transparent hover:border-gray-100 dark:hover:border-gray-700/30'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <div className="relative">
                                                                <div className={`w-11 h-11 rounded-full border-2 overflow-hidden bg-gray-100 flex-shrink-0 transition-transform group-hover/item:scale-105 ${isSelected ? 'border-indigo-500' : 'border-white dark:border-gray-800'}`}>
                                                                    {tenant.image ? (
                                                                        <img src={tenant.image} alt={tenant.name} className="w-full h-full object-cover" />
                                                                    ) : (
                                                                        <div className="w-full h-full flex items-center justify-center text-sm font-bold text-gray-400 bg-gray-50 dark:bg-gray-700">
                                                                            {tenant.name.substring(0, 2).toUpperCase()}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                {tenant.allocated && (
                                                                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-gray-800 rounded-full" title="Already Allocated" />
                                                                )}
                                                            </div>
                                                            <div>
                                                                <h4 className={`text-[14px] font-bold transition-colors ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-800 dark:text-gray-200 group-hover/item:text-indigo-600'}`}>
                                                                    {tenant.name}
                                                                </h4>
                                                                <div className="flex items-center gap-2 mt-0.5">
                                                                    {tenant.company_id ? (
                                                                        <Link
                                                                            to={`/client/companies/${tenant.company_id}`}
                                                                            onClick={(e) => e.stopPropagation()}
                                                                            className="text-[10px] font-bold text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 uppercase tracking-wider hover:underline"
                                                                        >
                                                                            {tenant.businessName || 'No Company'}
                                                                        </Link>
                                                                    ) : (
                                                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                                                            {tenant.businessName || 'No Company'}
                                                                        </span>
                                                                    )}
                                                                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                                                                    <span className="text-[10px] font-medium text-gray-500">
                                                                        ID: #{tenant.id?.toString().substring(0, 4) || '---'}
                                                                    </span>
                                                                    {Number(tenant.status) !== 1 && (
                                                                        <>
                                                                            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                                                                            <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">
                                                                                {{ 0: 'Deleted', 2: 'Pending', 3: 'Blocked', 4: 'Deactivated', 5: 'Unverified' }[Number(tenant.status)] || 'Deleted'}
                                                                            </span>
                                                                        </>
                                                                    )}
                                                                    {(tenant.passport_verification_status !== 'Verified') && (
                                                                        <>
                                                                            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                                                                            <span className="text-[10px] font-bold text-amber-500 dark:text-amber-400 uppercase tracking-wider">
                                                                                Unverified Passport
                                                                            </span>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-3">
                                                            <div className="text-right hidden sm:block">
                                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Status</p>
                                                                <p className={`text-[11px] font-bold ${tenant.allocation_status ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                                    {tenant.allocated ? 'Allocated' : 'Unallocated'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                            {isFetchingMore && (
                                                <div className="py-4 flex items-center justify-center">
                                                    <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-center px-8">
                                            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800/50 rounded-full flex items-center justify-center mb-4 transition-transform hover:scale-110 duration-300">
                                                <Search size={32} className="text-gray-200 dark:text-gray-700" />
                                            </div>
                                            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-1">No tenants found</h3>
                                            <p className="text-xs text-gray-400 font-medium leading-relaxed">
                                                We couldn't find anyone matching "{searchTerm}". Try a different name or email.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Bottom Fade Indicator */}
                                <div className="absolute bottom-0 inset-x-0 h-6 bg-gradient-to-t from-white dark:from-gray-800 to-transparent z-10 pointer-events-none opacity-0 group-hover/scroll:opacity-100 transition-opacity duration-500" />
                            </div>

                            {isTenantAllocated && (
                                <div className="mx-5 mb-2 mt-1 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-bold text-amber-800 dark:text-amber-400">Tenant Already Allocated</p>
                                        <p className="text-[11px] text-amber-700/80 dark:text-amber-500/80 font-medium leading-normal">
                                            This tenant is already assigned to a bed. Choose another or unassign them first.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {selectedTenant && Number(selectedTenant.status) !== 1 && (
                                <div className="mx-5 mb-2 mt-1 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-bold text-red-800 dark:text-red-400">Cannot Assign Tenant</p>
                                        <p className="text-[11px] text-red-700/80 dark:text-red-500/80 font-medium leading-normal">
                                            This tenant is currently {
                                                { 0: 'Deleted', 2: 'Pending', 3: 'Blocked', 4: 'Deactivated', 5: 'Unverified' }[Number(selectedTenant.status)] || 'Deleted'
                                            } and cannot be assigned to a room.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {isTenantPassportUnverified && (
                                <div className="mx-5 mb-2 mt-1 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-bold text-red-800 dark:text-red-400">Passport Verification Required</p>
                                        <p className="text-[11px] text-red-700/80 dark:text-red-500/80 font-medium leading-normal">
                                            Passport verification required before room allocation. Please verify the tenant's passport first.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-gray-700/60 transition-all duration-300">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            disabled={!selectedTenant || isAssigning || isTenantAllocated || isTenantPassportUnverified || Number(selectedTenant.status) !== 1}
                            onClick={handleConfirmAssignmentClick}
                            className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-all duration-200 shadow-sm active:scale-95 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isAssigning ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Assigning...</span>
                                </>
                            ) : (
                                <span>Assign Tenant</span>
                            )}
                        </button>
                    </div>
                </>
            )}
        </ModalBasic>
    );
};

export default AssignTenantModal;
