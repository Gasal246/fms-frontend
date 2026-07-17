import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCompanyRooms } from '../../../features/companies/companyThunk';
import { fetchBeds } from '../../../features/beds/bedSlice';
import { updateBed } from '../../../features/beds/bedThunk';
import { getBeds } from '../../../features/beds/bedAPI';
import ModalBasic from '../../../components/ModalBasic';
import { Loader2, BedDouble, CheckCircle2, AlertCircle, ChevronRight } from 'lucide-react';
import DropdownClassic from '../../../components/DropdownClassic';
import SingleDatePicker from '../../../components/SingleDatePicker';

function AssignTenantToRoomModal({ isOpen, setIsOpen, tenant, company, onAssignmentSuccess }) {
    const dispatch = useDispatch();
    const { companyRooms, companyRoomsStatus } = useSelector(s => s.companies);
    const { beds, status: bedsStatus } = useSelector(s => s.beds);

    const [selectedRoomId, setSelectedRoomId] = useState('');
    const [selectedBedId, setSelectedBedId] = useState('');
    const [assignmentDate, setAssignmentDate] = useState(new Date().toISOString().split('T')[0]);
    const [isAssigning, setIsAssigning] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen && company?.id) {
            dispatch(getCompanyRooms({ companyId: company.id, params: { limit: 1000 } }));
        }
    }, [isOpen, company?.id, dispatch]);

    const roomNumber = companyRooms.find(r => r._id === selectedRoomId || r.id === selectedRoomId)?.room_number || 'Room';

    const sortedBeds = React.useMemo(() => {
        if (!beds) return [];
        const tempBeds = [...beds].sort((a, b) => {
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

        return tempBeds.map((b, idx) => {
            const hasName = (b.bed_number && b.bed_number !== 'N/A') || (b.number && b.number !== 'N/A');
            return {
                ...b,
                displayName: hasName
                    ? (b.bed_number || b.number)
                    : `${roomNumber}/${idx + 1}`
            };
        });
    }, [beds, roomNumber]);

    useEffect(() => {
        if (selectedRoomId) {
            dispatch(fetchBeds({ room_id: selectedRoomId }));
            setSelectedBedId('');
        }
    }, [selectedRoomId, dispatch]);

    const handleClose = () => {
        setIsOpen(false);
        setSelectedRoomId('');
        setSelectedBedId('');
        setError('');
    };

    const handleAssign = async () => {
        if (!selectedBedId || !tenant) return;

        if (Number(tenant.status) !== 1) {
            const statusNames = { 0: 'Inactive', 2: 'Blocked', 3: 'Transferred' };
            const currentStatus = statusNames[Number(tenant.status)] || 'Inactive';
            setError(`Cannot assign room: Tenant is currently ${currentStatus}.`);
            return;
        }

        setIsAssigning(true);
        setError('');
        try {
            const tenantId = tenant._id || tenant.id;
            const isAlreadyAssigned = tenant.allocation_status === 'yes' || tenant.allocation_status === true || tenant.allocated === true;

            // Automatically unassign from previous bed if they are already assigned
            if (isAlreadyAssigned) {
                try {
                    const prevBedsData = await getBeds({ tenant_id: tenantId });
                    let prevBeds = [];
                    if (Array.isArray(prevBedsData)) prevBeds = prevBedsData;
                    else if (prevBedsData?.beds) prevBeds = prevBedsData.beds;
                    else if (prevBedsData?.data) prevBeds = prevBedsData.data;

                    if (prevBeds && prevBeds.length > 0) {
                        const prevBedId = prevBeds[0]._id || prevBeds[0].id;
                        await dispatch(updateBed({
                            tenant_id: null,
                            tenant_assigned_at: null
                        }, prevBedId)).unwrap();
                    }
                } catch (e) {
                    console.error('Failed to fetch/unassign from previous bed:', e);
                }
            }

            const selectedRoom = companyRooms.find(r => r._id === selectedRoomId || r.id === selectedRoomId);
            const selectedBed = sortedBeds.find(b => (b._id || b.id) === selectedBedId);

            await dispatch(updateBed({
                tenant_id: tenantId,
                assignment_date: assignmentDate,
                room_id: selectedRoomId,
                camp_id: selectedRoom?.camp_id,
                zone_id: selectedRoom?.zone_id,
                building_id: selectedRoom?.building_id,
                contract_id: selectedRoom?.contract_id?._id || selectedRoom?.contract_id?.id || selectedRoom?.contract_id,
                bed_number: selectedBed?.displayName,
            
            }, selectedBedId)).unwrap();

            if (onAssignmentSuccess) onAssignmentSuccess();
            handleClose();
        } catch (err) {
            console.error('Failed to assign tenant to room:', err);
            setError(err?.message || 'Failed to assign tenant to room');
        } finally {
            setIsAssigning(false);
        }
    };

    return (
        <ModalBasic
            id="assign-tenant-to-room-modal"
            modalOpen={isOpen}
            setModalOpen={handleClose}
            title={`Assign ${tenant?.name || 'Tenant'} to Room`}
        >
            <div className="p-5 space-y-4">
                {error && (
                    <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                        <p className="text-xs text-red-700 dark:text-red-400 font-medium">{error}</p>
                    </div>
                )}

                <div className="space-y-4">
                    {/* Step 1: Select Room */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Select Room (Assigned to {company?.name})</label>
                        {companyRoomsStatus === 'loading' ? (
                            <div className="flex items-center gap-2 py-2 text-sm text-gray-400">
                                <Loader2 size={16} className="animate-spin text-violet-500" /> Loading rooms...
                            </div>
                        ) : companyRooms.length === 0 ? (
                            <p className="text-sm text-gray-500 italic py-2">No rooms assigned to this company yet.</p>
                        ) : (
                            <DropdownClassic
                                options={[
                                    { id: '', value: '-- Choose a Room --' },
                                    ...companyRooms.map(room => ({
                                        id: room._id || room.id,
                                        value: `Room ${room.room_number || room.room_name || room.name} (${room.room_type || 'N/A'})`
                                    }))
                                ]}
                                selected={selectedRoomId}
                                setSelected={setSelectedRoomId}
                                hasSearch={true}
                            />
                        )}
                    </div>

                    {/* Step 2: Select Bed */}
                    {selectedRoomId && (
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Select Bed</label>
                            {bedsStatus === 'loading' ? (
                                <div className="flex items-center gap-2 py-2 text-sm text-gray-400">
                                    <Loader2 size={16} className="animate-spin text-violet-500" /> Loading beds...
                                </div>
                            ) : sortedBeds.length === 0 ? (
                                <p className="text-sm text-gray-500 italic py-2">No beds found in this room.</p>
                            ) : (
                                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                                    {sortedBeds.map(bed => {
                                        const isOccupied = bed.tenant_id || bed.tenant;
                                        const isSelected = selectedBedId === (bed._id || bed.id);
                                        const hasName = (bed.bed_number && bed.bed_number !== 'N/A') || (bed.number && bed.number !== 'N/A');
                                        return (
                                            <button
                                                key={bed._id || bed.id}
                                                disabled={isOccupied && !isSelected}
                                                onClick={() => setSelectedBedId(bed._id || bed.id)}
                                                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all ${isSelected
                                                    ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/10'
                                                    : isOccupied
                                                        ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-700 opacity-50 cursor-not-allowed'
                                                        : 'border-gray-100 dark:border-gray-700 hover:border-violet-200 dark:hover:border-violet-500/30'
                                                    }`}
                                            >
                                                <BedDouble size={14} className={isSelected ? 'text-violet-500' : 'text-gray-400'} />
                                                <div className="min-w-0 flex-1">
                                                    <p className={`text-xs font-bold truncate ${isSelected ? 'text-violet-600 dark:text-violet-400' : 'text-gray-700 dark:text-gray-200'}`}>
                                                        {hasName ? `Bed ${bed.displayName}` : bed.displayName}
                                                    </p>
                                                    <p className="text-[10px] text-gray-400 uppercase font-medium">
                                                        {isOccupied ? 'Occupied' : 'Available'} • {{
                                                            SINGLE_BED: "Single",
                                                            BUNK_UPPER: "Bunk Upper",
                                                            BUNK_LOWER: "Bunk Lower"
                                                        }[bed.type] || "Single"}
                                                    </p>
                                                </div>
                                                {isSelected && <CheckCircle2 size={12} className="text-violet-500 shrink-0" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Step 3: Assignment Date */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Assignment Date</label>
                        <SingleDatePicker
                            date={assignmentDate}
                            setDate={setAssignmentDate}
                        />
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-gray-700/60">
                <button
                    type="button"
                    onClick={handleClose}
                    className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                    Cancel
                </button>
                <button
                    disabled={!selectedBedId || isAssigning}
                    onClick={handleAssign}
                    className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-all duration-200 shadow-lg shadow-violet-500/20 active:scale-95 text-sm disabled:opacity-50 disabled:cursor-not-allowed font-bold"
                >
                    {isAssigning ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Assigning...</span>
                        </>
                    ) : (
                        <>
                            <span>Assign to Room</span>
                            <ChevronRight size={16} />
                        </>
                    )}
                </button>
            </div>
        </ModalBasic>
    );
}

export default AssignTenantToRoomModal;
