import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    getCompanies, createCompany, editCompany, removeCompany,
} from '../../features/companies/companyThunk';
import { clearCompanySubViews } from '../../features/companies/companySlice';

import { fetchCamps } from '../../features/camps/campThunk';
import { fetchZones } from '../../features/zones/zoneThunk';
import { fetchBuildingsList } from '../../features/buildings/buildingThunk';
import { fetchRooms } from '../../features/rooms/roomThunk';
import ModalBasic from '../../components/ModalBasic';
import PaginationClassic from '../../components/PaginationClassic';
import DropdownClassic from '../../components/DropdownClassic';
import { useToast } from '../../context/ToastContext';
import CompanyTable from './components/CompanyTable';
import CompanyForm from './components/CompanyForm';
import { Building2, Plus, Search, X, RefreshCw, Users, BedDouble } from 'lucide-react';

const EMPTY_FORM = {
    company_name: '', alias: '', company_code: '', email: '',
    phone: '', contact_person: '', address: '', city: '',
    employee_count: '', password: '', role_id: '',
};

function Companies() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { companies, total, status } = useSelector(s => s.companies);
    const roles = useSelector(s => s.roles?.roles || []);
    const toast = useToast();

    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const limit = 10;

    // Modal states
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const [selectedCompany, setSelectedCompany] = useState(null);
    const [form, setForm] = useState({ ...EMPTY_FORM });
    const [formError, setFormError] = useState('');

    // Fetch companies
    useEffect(() => {
        const t = setTimeout(() => {
            dispatch(getCompanies({
                page: currentPage, limit,
                ...(searchQuery && { search: searchQuery }),
                ...(statusFilter !== '' && { status: statusFilter }),
            }));
        }, 300);
        return () => clearTimeout(t);
    }, [dispatch, currentPage, searchQuery, statusFilter]);



    const handleSearchChange = (v) => { setSearchQuery(v); setCurrentPage(1); };
    const handleStatusFilter = (v) => { setStatusFilter(v); setCurrentPage(1); };

    // ── CRUD ──────────────────────────────────────────────────────────────
    const handleAdd = () => { setForm({ ...EMPTY_FORM }); setFormError(''); setAddModalOpen(true); };

    const handleAddSubmit = useCallback(async () => {
        if (!form.company_name || !form.email || !form.password) {
            setFormError('Company name, email, and password are required.');
            return;
        }
        setFormError('');
        try {
            await dispatch(createCompany({
                ...form,
                employee_count: form.employee_count ? Number(form.employee_count) : 0,
            })).unwrap();
            setAddModalOpen(false);
            dispatch(getCompanies({ page: 1, limit }));
            toast.success('Company created successfully');
        } catch (e) {
            setFormError(e?.message || e || 'Failed to create company.');
        }
    }, [form, dispatch, toast]);

    const handleEdit = (company) => {
        navigate(`/client/companies/edit/${company.id || company._id}`);
    };



    const handleDeleteConfirm = (company) => { setSelectedCompany(company); setDeleteModalOpen(true); };

    const handleDelete = useCallback(async () => {
        try {
            await dispatch(removeCompany(selectedCompany.id)).unwrap();
            setDeleteModalOpen(false);
            toast.success('Company deleted successfully');
        } catch (e) { 
            console.error(e); 
            toast.error(e?.message || e || 'Failed to delete company.');
        }
    }, [selectedCompany, dispatch, toast]);

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                {/* ── Page Header ──────────────────────────────────────────── */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                                <Building2 size={20} className="text-violet-500" />
                            </div>
                            <div>
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Companies</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                                    Manage client companies, room assignments, and tenant records
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/client/companies/rooms')}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 text-sm font-semibold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <BedDouble size={16} />
                            Company Rooms
                        </button>
                        <button
                            onClick={() => navigate('/client/companies/tenants')}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 text-sm font-semibold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <Users size={16} />
                            Company Tenants
                        </button>
                        <button
                            id="add-company-btn"
                            onClick={() => navigate('/client/companies/create')}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <Plus size={16} />
                            Create Company
                        </button>
                    </div>
                </div>

                {/* ── Filter Bar ───────────────────────────────────────────── */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <div className="relative flex-1">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            id="company-search"
                            type="text"
                            placeholder="Search companies…"
                            value={searchQuery}
                            onChange={e => handleSearchChange(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                        />
                        {searchQuery && (
                            <button onClick={() => handleSearchChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    <DropdownClassic
                        options={[
                            { id: '', value: 'All Status' },
                            { id: 'Active', value: 'Active' },
                            { id: 'Inactive', value: 'Inactive' }
                        ]}
                        selected={statusFilter}
                        setSelected={handleStatusFilter}
                    />
                    <button
                        onClick={() => dispatch(getCompanies({ page: currentPage, limit }))}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        <RefreshCw size={14} className={status === 'loading' ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>

                {/* ── Table ────────────────────────────────────────────────── */}
                <CompanyTable
                    companies={companies}
                    loading={status === 'loading'}
                    onEdit={handleEdit}
                    onDelete={handleDeleteConfirm}
                />

                {/* ── Pagination ───────────────────────────────────────────── */}
                {total > 0 && (
                    <div className="mt-8 py-6 border-t border-gray-100 dark:border-gray-800">
                        <PaginationClassic
                            totalItems={total}
                            itemsPerPage={limit}
                            currentPage={currentPage}
                            onPageChange={setCurrentPage}
                        />
                    </div>
                )}
            </div>

            {/* ═══ MODALS ═══════════════════════════════════════════════════ */}

            {/* Add Company Modal */}
            {/* <ModalBasic id="add-company-modal" modalOpen={addModalOpen} setModalOpen={setAddModalOpen} title="Add New Company">
                <CompanyForm
                    form={form}
                    setForm={setForm}
                    roles={roles}
                    error={formError}
                    isEdit={false}
                    onSubmit={handleAddSubmit}
                    onCancel={() => setAddModalOpen(false)}
                    submitting={status === 'loading'}
                />
            </ModalBasic> */}



            {/* Delete Confirm Modal */}
            <ModalBasic id="delete-company-modal" modalOpen={deleteModalOpen} setModalOpen={setDeleteModalOpen} title="Confirm Deletion">
                <div className="px-5 py-5">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Are you sure you want to delete{' '}
                        <span className="font-bold text-gray-800 dark:text-white">{selectedCompany?.name}</span>?
                        This action cannot be undone.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setDeleteModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                        Cancel
                    </button>
                    <button onClick={handleDelete} className="btn bg-red-500 hover:bg-red-600 text-white text-sm shadow-lg shadow-red-500/20">
                        Yes, Delete
                    </button>
                </div>
            </ModalBasic>

        </div>
    );
}

export default Companies;
