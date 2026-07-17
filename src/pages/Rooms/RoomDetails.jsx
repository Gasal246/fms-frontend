import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Bed, UserMinus, AlertCircle, Trash2, Loader2 } from 'lucide-react';
import BedCard from './components/Details/BedDetails/BedCard';
import AssignTenantModal from './components/Details/BedDetails/AssignTenantModal';
import ModalBasic from '../../components/ModalBasic';
import TenantDetail from '../tenants/components/TenantDetail';
import DropdownClassic from '../../components/DropdownClassic';

import { useDispatch, useSelector } from 'react-redux';
import { fetchRoomDetail, clearCurrentRoom, updateRoom } from '../../features/rooms/roomSlice';
import { fetchBeds, clearBeds, updateBed, deleteBed } from '../../features/beds/bedSlice';
import { fetchCountryStates } from '../../features/country_states/countryStatesThunk';
import { fetchBasicTenantById } from '../../features/tenants/tenantAPI';
import { usePermissions } from '../../hooks/usePermissions';
import { useToast } from '../../context/ToastContext';

import { Skeleton } from '../../components/Skeleton';

const RoomDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const toast = useToast();
    const roomNumberFromState = location.state?.roomNumber;
    const companyIdFromState = location.state?.company_id;
    const { currentRoom: room, detailStatus, error: roomError } = useSelector((state) => state.rooms);
    const { beds: apiBeds, status: bedsStatus, error: bedsError } = useSelector((state) => state.beds);
    const { canViewBeds, canEditBeds } = usePermissions();
    const [selectedBed, setSelectedBed] = useState(null);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [unassignModalOpen, setUnassignModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [warningModalOpen, setWarningModalOpen] = useState(false);
    const [warningMessage, setWarningMessage] = useState('');
    const [bedToUnassign, setBedToUnassign] = useState(null);
    const [bedToDelete, setBedToDelete] = useState(null);
    const [isActionLoading, setIsActionLoading] = useState(false);

    // Tenant detail modal state
    const [selectedTenantFull, setSelectedTenantFull] = useState(null);
    const [tenantDetailLoading, setTenantDetailLoading] = useState(false);

    // Edit bed name state
    const [editNameModalOpen, setEditNameModalOpen] = useState(false);
    const [editBedNameValue, setEditBedNameValue] = useState('');
    const [editBedTypeValue, setEditBedTypeValue] = useState('SINGLE_BED');

    // Check loading status from detailStatus (for room) and bedsStatus (for beds)
    const isLoading = detailStatus === 'loading' || bedsStatus === 'loading';

    // Filter room data
    useEffect(() => {
        dispatch(fetchRoomDetail(id));
        dispatch(fetchBeds({ room_id: id }));
        dispatch(fetchCountryStates());
        return () => {
            dispatch(clearCurrentRoom());
            dispatch(clearBeds());
        };
    }, [dispatch, id]);

    // Show beds based on room capacity
    const beds = useMemo(() => {
        const existingBeds = Array.isArray(apiBeds) ? [...apiBeds] : [];

        // Sort existing beds in ascending order
        existingBeds.sort((a, b) => {
            const valA = a.bed_number || a.number || '';
            const valB = b.bed_number || b.number || '';
            if (valA && valB) {
                const numA = parseFloat(valA);
                const numB = parseFloat(valB);
                if (!isNaN(numA) && !isNaN(numB)) {
                    return numA - numB;
                }
                return String(valA).localeCompare(String(valB));
            }
            if (valA) return -1;
            if (valB) return 1;
            const dateA = new Date(a.createdAt || 0);
            const dateB = new Date(b.createdAt || 0);
            if (dateA - dateB !== 0) {
                return dateA - dateB;
            }
            return String(a._id || a.id || '').localeCompare(String(b._id || b.id || ''));
        });

        const roomNumber = room?.room_number || roomNumberFromState || room?.room_name || room?.name || 'Room';

        return existingBeds.map((b, idx) => {
            const hasName = (b.bed_number && b.bed_number !== 'N/A') || (b.number && b.number !== 'N/A');
            return {
                ...b,
                displayName: !hasName
                    ? `${roomNumber}/${idx + 1}`
                    : (b.bed_number || b.number)
            };
        });
    }, [apiBeds, room, roomNumberFromState]);

    const handleUnassignClick = (bed) => {
        setBedToUnassign(bed);
        setUnassignModalOpen(true);
    };

    const confirmUnassign = async () => {
        if (!bedToUnassign) return;

        setIsActionLoading(true);
        try {
            const bedId = bedToUnassign._id || bedToUnassign.id;
            await dispatch(updateBed({
                tenant_id: null,
                tenant_assigned_at: null
            }, bedId)).unwrap();

            // Refresh data
            dispatch(fetchBeds({ room_id: id }));
            dispatch(fetchRoomDetail(id));
            toast.success('Tenant unassigned successfully');
            setUnassignModalOpen(false);
            setBedToUnassign(null);
        } catch (error) {
            console.error('Failed to unassign tenant:', error);
            toast.error(error?.message || 'Failed to unassign tenant');
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleDeleteClick = (bed) => {
        setBedToDelete(bed);
        setDeleteModalOpen(true);
    };

    const handleUpdateBedName = async () => {
        const rNum = room?.room_number || roomNumberFromState;
        if (!selectedBed || editBedNameValue.trim() === `${rNum}-` || !editBedNameValue.trim()) return;
        setIsActionLoading(true);
        try {
            await dispatch(updateBed(
                {
                    bed_number: editBedNameValue.trim(),
                    type: editBedTypeValue
                },
                selectedBed._id || selectedBed.id
            )).unwrap();

            toast.success("Bed name updated successfully");
            setEditNameModalOpen(false);
            dispatch(fetchBeds({ room_id: room.id || room._id }));
        } catch (error) {
            console.error("Failed to update bed name", error);
            toast.error(error?.message || "Failed to update bed name");
        } finally {
            setIsActionLoading(false);
        }
    };

    const confirmDeleteBed = async () => {
        if (!bedToDelete) return;

        setIsActionLoading(true);
        try {
            if (bedToDelete.isPlaceholder) {
                // Update room occupancy (capacity) and available_space by decrementing them
                const newOccupancy = Math.max(0, parseInt(room.occupancy || 0) - 1);
                const newAvailableSpace = Math.max(0, parseInt(room.available_space || 0) - 1);

                await dispatch(updateRoom({
                    _id: room._id || room.id,
                    occupancy: newOccupancy,
                    available_space: newAvailableSpace
                })).unwrap();
            } else {
                const bedId = bedToDelete._id || bedToDelete.id;
                await dispatch(deleteBed(bedId)).unwrap();
            }

            // Refresh data
            dispatch(fetchBeds({ room_id: id }));
            dispatch(fetchRoomDetail(id));
            setDeleteModalOpen(false);
            setBedToDelete(null);
            toast.success('Bed removed successfully');
        } catch (error) {
            console.error('Failed to delete bed:', error);
            toast.error(error?.message || 'Failed to remove bed');
        } finally {
            setIsActionLoading(false);
        }
    };

    if (roomError) {
        return (
            <div className="max-w-[1920px] mx-auto p-6 md:p-8 flex flex-col items-center justify-center min-h-[400px]">
                <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/30 rounded-2xl flex items-center justify-center mb-4 text-rose-500">
                    <AlertCircle size={32} />
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">Failed to load room details</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{roomError || 'An error occurred while fetching the room.'}</p>
                <button
                    onClick={() => navigate(-1)}
                    className="mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
                >
                    Go Back
                </button>
            </div>
        );
    }

    return (
        <div className="transition-colors duration-200">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                {/* Header Section */}
                <div className="mb-6">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-widest">

                        <span className="opacity-30">/</span>
                        <span onClick={() => navigate('/client/rooms')} className="hover:text-indigo-600 transition-colors cursor-pointer">{room?.room_number || roomNumberFromState || 'Loading...'}</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group active:scale-95"
                            title="Back to Rooms"
                        >
                            <ArrowLeft size={18} className="text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 transition-colors" />
                        </button>
                        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold leading-tight">
                            {room?.room_number || roomNumberFromState || 'Loading...'}
                        </h1>
                    </div>
                </div>

                {/* Status Selection Legend */}
                <div className="flex items-center gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide">
                    <StatusBadge label="Available" color="emerald" glow />
                    <StatusBadge label="Occupied" color="amber" glow />

                </div>

                {/* Simplified Grid Board */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <div key={i} className="bg-white dark:bg-gray-800 rounded-3xl p-5 border border-gray-100 dark:border-gray-700/60 shadow-xs space-y-4 animate-pulse">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-2">
                                        <Skeleton className="h-3 w-12" />
                                        <Skeleton className="h-6 w-24" />
                                    </div>
                                    <Skeleton className="h-6 w-20 rounded-full" />
                                </div>
                                <div className="py-4 border-y border-gray-50 dark:border-gray-700/50 space-y-3">
                                    <div className="flex items-center gap-3">
                                        <Skeleton className="h-10 w-10 rounded-full" />
                                        <div className="space-y-1.5">
                                            <Skeleton className="h-2.5 w-16" />
                                            <Skeleton className="h-3.5 w-28" />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Skeleton className="h-9 flex-1 rounded-xl" />
                                    <Skeleton className="h-9 w-9 rounded-xl" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : !canViewBeds ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white/50 dark:bg-gray-800/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/30 rounded-2xl flex items-center justify-center mb-4 text-rose-500">
                            <AlertCircle size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">Access Denied</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">You don't have permission to view beds in this room.</p>
                    </div>
                ) : beds.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {beds.map((bed) => (
                            <BedCard
                                key={bed._id || bed.id}
                                bed={bed}
                                canEdit={canEditBeds}
                                isSelected={selectedBed?._id === bed._id || selectedBed?.id === bed.id}
                                onClick={(b, action) => {
                                    if (!canEditBeds && action !== 'detail') {
                                        // If not editing and not viewing detail, do nothing
                                        return;
                                    }
                                    if (room?.status === 0 && (action === 'assign' || !action)) {
                                        setWarningMessage("This room is currently deactivated. You cannot assign tenants to its beds until it is reactivated.");
                                        setWarningModalOpen(true);
                                        return;
                                    }
                                    setSelectedBed(b);
                                    if (action === 'assign') {
                                        setAssignModalOpen(true);
                                    } else if (action === 'detail') {
                                        // Fetch full tenant data from API then show modal
                                        const rawId = typeof b.tenant_id === 'object'
                                            ? (b.tenant_id?._id || b.tenant_id?.id)
                                            : b.tenant_id;
                                        if (rawId) {
                                            setSelectedTenantFull(null);
                                            setDetailModalOpen(true);
                                            setTenantDetailLoading(true);
                                            fetchBasicTenantById(rawId)
                                                .then(fetched => {
                                                    setSelectedTenantFull({
                                                        ...fetched,
                                                        client: fetched.company_id ? fetched.client_name : fetched.company_name,
                                                        company_name: fetched.company_id ? fetched.company_name : 'Own User',
                                                        type: fetched.company_id ? 'Client' : 'Individual',
                                                        compliance_score: (typeof b.tenant_id === 'object' ? b.tenant_id?.compliance_score : null) ?? fetched.compliance_score
                                                    });
                                                })
                                                .catch(() => setSelectedTenantFull(b.tenant_id ?? null))
                                                .finally(() => setTenantDetailLoading(false));
                                        } else {
                                            setDetailModalOpen(true);
                                        }
                                    } else if (action === 'unassign') {
                                        handleUnassignClick(b);
                                    } else if (action === 'delete') {
                                        handleDeleteClick(b);
                                    } else if (action === 'edit_name') {
                                        const rawName = b.bed_number && b.bed_number !== 'N/A' ? b.bed_number : (b.number && b.number !== 'N/A' ? b.number : '');
                                        const prefix = `${room?.room_number || roomNumberFromState}-`;
                                        if (rawName && rawName.startsWith(prefix)) {
                                            setEditBedNameValue(rawName);
                                        } else if (rawName) {
                                            setEditBedNameValue(`${prefix}${rawName}`);
                                        } else {
                                            setEditBedNameValue(prefix);
                                        }
                                        setEditBedTypeValue(b.type || 'SINGLE_BED');
                                        setEditNameModalOpen(true);
                                    } else if (b.tenant_id || b.tenant) {
                                        const rawId = typeof b.tenant_id === 'object'
                                            ? (b.tenant_id?._id || b.tenant_id?.id)
                                            : b.tenant_id;
                                        if (rawId) {
                                            setSelectedTenantFull(null);
                                            setDetailModalOpen(true);
                                            setTenantDetailLoading(true);
                                            fetchBasicTenantById(rawId)
                                                .then(fetched => {
                                                    setSelectedTenantFull({
                                                        ...fetched,
                                                        client: fetched.company_id ? fetched.client_name : fetched.company_name,
                                                        company_name: fetched.company_id ? fetched.company_name : 'Own User',
                                                        type: fetched.company_id ? 'Client' : 'Individual',
                                                        compliance_score: (typeof b.tenant_id === 'object' ? b.tenant_id?.compliance_score : null) ?? fetched.compliance_score
                                                    });
                                                })
                                                .catch(() => setSelectedTenantFull(b.tenant_id ?? null))
                                                .finally(() => setTenantDetailLoading(false));
                                        } else {
                                            setDetailModalOpen(true);
                                        }
                                    } else {
                                        setAssignModalOpen(true);
                                    }
                                }}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 bg-white/50 dark:bg-gray-800/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                        <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700/50 rounded-2xl flex items-center justify-center mb-4 text-gray-300">
                            <Bed size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">No beds available</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">This room doesn't have any beds assigned yet.</p>
                    </div>
                )}
            </div>

            {/* Standard Project Modal for Tenant Details */}
            <ModalBasic
                id="tenant-detail"
                modalOpen={detailModalOpen}
                setModalOpen={() => { setDetailModalOpen(false); setSelectedTenantFull(null); }}
                title="Tenant Details"
            >
                {tenantDetailLoading ? (
                    <div className="flex flex-col items-center justify-center py-14 gap-3">
                        <Loader2 size={28} className="animate-spin text-violet-500" />
                        <span className="text-sm text-gray-400 font-medium">Loading tenant details...</span>
                    </div>
                ) : (
                    <TenantDetail tenant={selectedTenantFull ?? selectedBed?.tenant_id} showAssignment={false} />
                )}
                <div className="px-5 py-4 border-t border-gray-200 dark:border-gray-700/60 flex justify-end gap-2">
                    <button
                        onClick={() => { setDetailModalOpen(false); setSelectedTenantFull(null); }}
                        className="btn-xs bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 font-bold"
                    >
                        Close
                    </button>
                    {selectedTenantFull && (
                        <button
                            onClick={() => {
                                setDetailModalOpen(false);
                                navigate(`/client/tenants/${selectedTenantFull._id || selectedTenantFull.id}`);
                            }}
                            className="btn-xs bg-violet-600 hover:bg-violet-700 text-white font-bold"
                        >
                            View Full Profile
                        </button>
                    )}
                </div>
            </ModalBasic>

            {/* Componentized Assign Tenant Modal */}
            <AssignTenantModal
                isOpen={assignModalOpen}
                setIsOpen={setAssignModalOpen}
                selectedBed={selectedBed}
                roomCompanyId={companyIdFromState}
            />

            {/* Unassign Confirmation Modal */}
            <ModalBasic
                id="unassign-modal"
                modalOpen={unassignModalOpen}
                setModalOpen={setUnassignModalOpen}
            >
                <div className="p-6">
                    <div className="text-center">
                        {/* Danger Icon */}
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/30 text-red-500 mb-4 shadow-sm border border-red-100 dark:border-red-800/50">
                            <UserMinus size={32} />
                        </div>

                        {/* Title & Description */}
                        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Remove Tenant</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-[280px] mx-auto">
                            Are you sure you want to remove <span className="font-bold text-gray-700 dark:text-gray-200">{bedToUnassign?.tenant_id?.name || bedToUnassign?.tenant?.name || 'this tenant'}</span> from this bed? This action will set their assignment status to unallocated.
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row-reverse gap-3">
                            <button
                                className={`flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-red-500/20 active:scale-95 flex items-center justify-center gap-2 ${isActionLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                                onClick={confirmUnassign}
                                disabled={isActionLoading}
                            >
                                {isActionLoading ? <Loader2 size={16} className="animate-spin" /> : null}
                                {isActionLoading ? 'Removing...' : 'Yes, Remove'}
                            </button>
                            <button
                                className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 font-semibold text-sm transition-all duration-200 active:scale-95"
                                onClick={() => {
                                    setUnassignModalOpen(false);
                                    setBedToUnassign(null);
                                }}
                                disabled={isActionLoading}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </ModalBasic>

            {/* Delete Confirmation Modal */}
            <ModalBasic
                id="delete-bed-modal"
                modalOpen={deleteModalOpen}
                setModalOpen={setDeleteModalOpen}
            >
                <div className="p-6">
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-500 mb-4 shadow-sm border border-rose-100 dark:border-rose-800/50">
                            <Trash2 size={32} />
                        </div>

                        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Delete Bed</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-[280px] mx-auto">
                            Are you sure you want to permanently delete <span className="font-bold text-gray-700 dark:text-gray-200">Bed {bedToDelete?.bed_number || bedToDelete?.number || 'this bed'}</span>? This action cannot be undone.
                        </p>

                        <div className="flex flex-col sm:flex-row-reverse gap-3">
                            <button
                                className={`flex-1 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-rose-500/20 active:scale-95 flex items-center justify-center gap-2 ${isActionLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                                onClick={confirmDeleteBed}
                                disabled={isActionLoading}
                            >
                                {isActionLoading ? <Loader2 size={16} className="animate-spin" /> : null}
                                {isActionLoading ? 'Deleting...' : 'Yes, Delete'}
                            </button>
                            <button
                                className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 font-semibold text-sm transition-all duration-200 active:scale-95"
                                onClick={() => {
                                    setDeleteModalOpen(false);
                                    setBedToDelete(null);
                                }}
                                disabled={isActionLoading}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </ModalBasic>

            {/* Customized Warning Modal */}
            <ModalBasic
                id="warning-modal"
                modalOpen={warningModalOpen}
                setModalOpen={setWarningModalOpen}
            >
                <div className="p-6 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-500 mb-4 border border-amber-100 dark:border-amber-800/50 shadow-sm animate-pulse">
                        <AlertCircle size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2 tracking-tight">Room Restricted</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-[280px] mx-auto leading-relaxed">
                        {warningMessage}
                    </p>
                    <button
                        className="w-full px-4 py-3 rounded-xl bg-gray-900 hover:bg-black dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-bold text-sm transition-all duration-200 active:scale-95 shadow-xl shadow-gray-200 dark:shadow-none"
                        onClick={() => setWarningModalOpen(false)}
                    >
                        Understood
                    </button>
                </div>
            </ModalBasic>

            {/* Edit Bed Name Modal */}
            <ModalBasic
                id="edit-bed-name-modal"
                modalOpen={editNameModalOpen}
                setModalOpen={setEditNameModalOpen}
                title="Edit Bed Details"
            >
                <div className="p-5">
                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Bed Identifier
                        </label>
                        <input
                            type="text"
                            value={editBedNameValue}
                            onChange={(e) => {
                                const val = e.target.value;
                                const prefix = `${room?.room_number || roomNumberFromState}-`;
                                if (val.startsWith(prefix)) {
                                    setEditBedNameValue(val);
                                } else if (val.length < prefix.length) {
                                    setEditBedNameValue(prefix);
                                }
                            }}
                            className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm font-semibold text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        />
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            The room number prefix cannot be removed.
                        </p>
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Bed Type
                        </label>
                        <DropdownClassic
                            options={[
                                { id: "SINGLE_BED", value: "Single Bed" },
                                { id: "BUNK_UPPER", value: "Bunk Bed - Upper" },
                                { id: "BUNK_LOWER", value: "Bunk Bed - Lower" },
                            ]}
                            selected={editBedTypeValue}
                            setSelected={setEditBedTypeValue}
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-5 border-t border-gray-100 dark:border-gray-800">
                        <button
                            onClick={() => setEditNameModalOpen(false)}
                            className="px-5 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleUpdateBedName}
                            disabled={isActionLoading || editBedNameValue.trim() === `${room?.room_number || roomNumberFromState}-` || !editBedNameValue.trim()}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-sm font-bold text-white transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isActionLoading ? <Loader2 size={16} className="animate-spin" /> : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </ModalBasic>
        </div>
    );
};

const StatusBadge = ({ label, color, glow }) => {
    const colors = {
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 shadow-emerald-500/5",
        amber: "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 shadow-amber-500/5",
        sky: "bg-sky-50 text-sky-600 border-sky-100 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/20 shadow-sky-500/5",
        gray: "bg-gray-50 text-gray-600 border-gray-100 dark:bg-gray-500/10 dark:text-gray-400 dark:border-gray-500/20 shadow-gray-500/5",
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20 shadow-indigo-500/5",
    };

    const dotColors = {
        emerald: "bg-emerald-500",
        amber: "bg-amber-500",
        sky: "bg-sky-500",
        gray: "bg-gray-500",
        indigo: "bg-indigo-600",
    };

    return (
        <div className={`flex items-center gap-2 px-3 py-1.5 border rounded-full text-[10px] font-bold uppercase tracking-wider ${colors[color]}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${dotColors[color]} ${glow ? 'shadow-[0_0_8px_rgba(var(--tw-shadow-color),0.5)]' : ''}`}></span>
            {label}
        </div>
    );
};

export default RoomDetails;
