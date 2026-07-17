import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchTechnicians,
    createTechnician,
    updateTechnician,
    deleteTechnician
} from '../../features/technicians/technicianThunk';
import { clearActionStatus } from '../../features/technicians/technicianSlice';
import { Plus, Search, RotateCcw, AlertCircle } from 'lucide-react';

import TechnicianTable from './components/TechnicianTable';
import TechnicianDetail from './components/TechnicianDetail';
import TechnicianForm from './components/TechnicianForm';
import ModalBasic from '../../components/ModalBasic';
import PaginationClassic from '../../components/PaginationClassic';
import AssignSiteModal from '../../components/AssignSiteModal';
import { useToast } from '../../context/ToastContext';

const TECHNICIAN_EMPTY_FORM = {
    name: '',
    email: '',
    phone: '',
    password: '',
    status: 1,
};

function Technicians() {
    const dispatch = useDispatch();
    const toast = useToast();
    const {
        technicians,
        pagination,
        status,
        error,
        actionStatus
    } = useSelector(state => state.technicians);

    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal states
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [assignSiteModalOpen, setAssignSiteModalOpen] = useState(false);

    const [form, setForm] = useState({ ...TECHNICIAN_EMPTY_FORM });
    const [targetTechnician, setTargetTechnician] = useState(null);

    // Fetch data with debouncing
    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(fetchTechnicians({
                page: currentPage,
                limit: 10,
                search: searchQuery
            }));
        }, 500);

        return () => clearTimeout(timer);
    }, [dispatch, currentPage, searchQuery]);

    // Action completion tracking
    useEffect(() => {
        if (actionStatus === 'succeeded') {
            const isAdd = addModalOpen;
            const isEdit = editModalOpen;
            const isDelete = deleteModalOpen;

            setAddModalOpen(false);
            setEditModalOpen(false);
            setDeleteModalOpen(false);

            if (isAdd) toast.success('Technician created successfully');
            if (isEdit) toast.success('Technician updated successfully');
            if (isDelete) toast.error('Technician deleted successfully');

            dispatch(clearActionStatus());
            dispatch(fetchTechnicians({ page: currentPage, limit: 10, search: searchQuery }));
        }

        if (actionStatus === 'failed') {
            const displayError = typeof error === 'object' ? error?.message || error?.error || 'Action failed' : error;
            toast.error(displayError || 'Action failed. Please try again.');
        }
    }, [actionStatus, dispatch, currentPage, searchQuery, addModalOpen, editModalOpen, deleteModalOpen, error, toast]);

    // Handlers
    const handleAdd = () => {
        dispatch(clearActionStatus());
        setForm({ ...TECHNICIAN_EMPTY_FORM });
        setAddModalOpen(true);
    };

    const handleEdit = (technician) => {
        dispatch(clearActionStatus());
        setTargetTechnician(technician);
        setForm({
            name: technician.name,
            email: technician.email,
            phone: technician.phone,
            status: technician.status,
            profile_picture: technician.profile_picture || '',
        });
        setEditModalOpen(true);
    };

    const handleDelete = (technician) => {
        setTargetTechnician(technician);
        setDeleteModalOpen(true);
    };

    const handleDetail = (technician) => {
        setTargetTechnician(technician);
        setDetailModalOpen(true);
    };

    const handleAssignSite = (technician) => {
        setTargetTechnician(technician);
        setAssignSiteModalOpen(true);
    };

    const handleAddSubmit = async (values) => {
        const { isEdit, ...data } = values;
        dispatch(createTechnician(data));
    };

    const handleEditSubmit = async (values) => {
        const { isEdit, ...data } = values;
        dispatch(updateTechnician({
            id: targetTechnician.id || targetTechnician._id,
            data: data
        }));
    };

    const confirmDelete = () => {
        dispatch(deleteTechnician(targetTechnician.id || targetTechnician._id));
    };

    const handleRefresh = () => {
        if (searchQuery === '' && currentPage === 1) {
            dispatch(fetchTechnicians({ page: 1, limit: 10, search: '' }));
        } else {
            setSearchQuery('');
            setCurrentPage(1);
        }
    };

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 font-sans">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">

                {/* Page Header */}
                <div className="mb-6 flex flex-row items-center justify-between gap-4">
                    <div className="hidden sm:block">
                        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Technicians</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Manage your team of technicians and their assignments.</p>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto gap-3">
                        <button
                            onClick={handleRefresh}
                            className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group active:scale-95"
                            title="Refresh"
                        >
                            <RotateCcw size={18} className={`text-gray-500 dark:text-gray-400 group-hover:text-violet-600 transition-colors ${status === 'loading' ? 'animate-spin' : ''}`} />
                        </button>

                        <button
                            onClick={handleAdd}
                            className="btn bg-violet-500 hover:bg-violet-600 text-white gap-2 shadow-lg shadow-violet-500/20"
                        >
                            <Plus size={18} />
                            <span>Add Technician</span>
                        </button>
                    </div>
                </div>

                {/* Filter Bar (Sticky) */}
                <div className="sticky top-0 z-20 backdrop-blur-md -mx-6 md:-mx-8 px-6 md:px-8 py-2 mb-6 border-b border-gray-200/60 dark:border-gray-700/40 transition-all duration-300 flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center w-full">

                    {/* Search with Debounce */}
                    <div className="w-full xl:w-auto relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-gray-50 dark:bg-gray-700/40 rounded-lg transition-colors">
                            <Search className="text-gray-400" size={16} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search technicians..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full xl:w-96 pl-14 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 transition-all font-medium shadow-sm hover:shadow-md focus:ring-4 focus:ring-gray-900/5 dark:focus:ring-white/5"
                        />
                    </div>
                </div>


                <div className="animate-fade-in">
                    <TechnicianTable
                        technicians={technicians}
                        totalCount={pagination.total}
                        onAssignSite={handleAssignSite}
                        onDetail={handleDetail}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        isLoading={status === 'loading'}
                    />
                </div>

                {/* Pagination */}
                {technicians && technicians.length > 0 && (
                    <div className="mt-8 py-6 border-t border-gray-100 dark:border-gray-800">
                        <PaginationClassic
                            totalItems={pagination.total}
                            itemsPerPage={10}
                            currentPage={currentPage}
                            onPageChange={setCurrentPage}
                        />
                    </div>
                )}
            </div>

            {/* ═══ MODALS ═══ */}

            <ModalBasic id="add-technician-modal" modalOpen={addModalOpen} setModalOpen={setAddModalOpen} title="Add New Technician">
                <TechnicianForm key="technician-add" form={form} onSubmit={handleAddSubmit} onCancel={() => setAddModalOpen(false)} isEdit={false} error={actionStatus === 'failed' ? error.message : null} />
            </ModalBasic>

            <ModalBasic id="edit-technician-modal" modalOpen={editModalOpen} setModalOpen={setEditModalOpen} title="Edit Technician Details">
                <TechnicianForm key={targetTechnician?.id || targetTechnician?._id || 'technician-edit'} form={form} onSubmit={handleEditSubmit} onCancel={() => setEditModalOpen(false)} isEdit={true} error={actionStatus === 'failed' ? error.message : null} />
            </ModalBasic>

            <ModalBasic id="delete-technician-modal" modalOpen={deleteModalOpen} setModalOpen={setDeleteModalOpen} title="Confirm Deletion">
                <div className="px-5 py-4">
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                        Are you sure you want to delete <span className="font-bold text-gray-800 dark:text-white underline decoration-red-500/30">{targetTechnician?.name}</span>? This action will remove all system access.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setDeleteModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">
                        Cancel
                    </button>
                    <button onClick={confirmDelete} className="btn bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20">
                        Yes, Delete Technician
                    </button>
                </div>
            </ModalBasic>

            <ModalBasic id="detail-technician-modal" modalOpen={detailModalOpen} setModalOpen={setDetailModalOpen} title="Detailed Information">
                <TechnicianDetail technicianId={targetTechnician?.id || targetTechnician?._id} />
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setDetailModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">Close Details</button>
                    <button onClick={() => { setDetailModalOpen(false); handleEdit(targetTechnician); }} className="btn bg-violet-500 hover:bg-violet-600 text-white">Edit Technician</button>
                </div>
            </ModalBasic>

            <ModalBasic id="assign-site-technician-modal" modalOpen={assignSiteModalOpen} setModalOpen={setAssignSiteModalOpen} title="Assign Site(s) to Technician">
                {assignSiteModalOpen && (
                    <AssignSiteModal
                        type="technician"
                        targetId={targetTechnician?.id || targetTechnician?._id}
                        targetName={targetTechnician?.full_name}
                        onClose={() => setAssignSiteModalOpen(false)}
                        onSuccess={() => { }}
                    />
                )}
            </ModalBasic>

        </div>
    );
}

export default Technicians;
