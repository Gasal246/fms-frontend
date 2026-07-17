import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchCoordinators,
    createCoordinator,
    updateCoordinator,
    deleteCoordinator
} from '../../features/coordinators/coordinatorThunk';
import { fetchCamps } from '../../features/camps/campThunk';
import { fetchZones } from '../../features/zones/zoneThunk';
import { clearActionStatus } from '../../features/coordinators/coordinatorSlice';

import {
    Plus, Search, RotateCcw, MapPin, ChevronDown, ChevronUp,
    Edit3, Trash2, UserCircle2, Inbox, Layers
} from 'lucide-react';

import CoordinatorDetail from './components/CoordinatorDetail';
import CoordinatorForm from './components/CoordinatorForm';
import SiteGroup from './components/SiteGroup';
import ModalBasic from '../../components/ModalBasic';
import AssignSiteModal from '../../components/AssignSiteModal';
import { useToast } from '../../context/ToastContext';

const COORDINATOR_EMPTY_FORM = {
    full_name: '', email: '', phone: '', password: '',
    status: 1, roles: [],
    role_id: 'ROLE_COORDINATOR',
    camp_id: '', zone_id: '',
    siteLabel: '', zoneLabel: ''
};



// ─── Main page ────────────────────────────────────────────────────────────────
function Coordinators() {
    const dispatch = useDispatch();
    const toast = useToast();

    const { coordinators, status, error, actionStatus } = useSelector(s => s.coordinators);
    const { camps } = useSelector(s => s.camps);
    const { zones } = useSelector(s => s.zones);

    const [searchQuery, setSearchQuery] = useState('');
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [assignSiteModalOpen, setAssignSiteModalOpen] = useState(false);
    const [form, setForm] = useState({ ...COORDINATOR_EMPTY_FORM });
    const [targetCoordinator, setTargetCoordinator] = useState(null);

    // ── Bootstrap data ────────────────────────────────────────────────────────
    useEffect(() => {
        dispatch(fetchZones());
        dispatch(fetchCamps()).unwrap().then(() => {
            dispatch(fetchCoordinators({ page: 1, limit: 9999 }));
        }).catch(() => {
            dispatch(fetchCoordinators({ page: 1, limit: 9999 }));
        });
    }, [dispatch]);

    // ── Action feedback ───────────────────────────────────────────────────────
    useEffect(() => {
        if (actionStatus === 'succeeded') {
            const wasAdd = addModalOpen, wasEdit = editModalOpen, wasDel = deleteModalOpen;
            setAddModalOpen(false); setEditModalOpen(false); setDeleteModalOpen(false);
            if (wasAdd) toast.success('Coordinator created successfully');
            if (wasEdit) toast.success('Coordinator updated successfully');
            if (wasDel) toast.error('Coordinator deleted');
            dispatch(clearActionStatus());
            dispatch(fetchCoordinators({ page: 1, limit: 9999 }));
        }
        if (actionStatus === 'failed') {
            const msg = typeof error === 'object' ? error?.message || error?.error || 'Action failed' : error;
            toast.error(msg || 'Action failed.');
        }
    }, [actionStatus, dispatch, addModalOpen, editModalOpen, deleteModalOpen, error, toast]);

    // ── Build site → zones → coordinator hierarchy ────────────────────────────
    const siteGroups = useMemo(() => {
        // Index zones by camp
        const zonesByCamp = {};
        zones.forEach(z => {
            const cId = z.camp_id?.toString();
            if (cId) {
                if (!zonesByCamp[cId]) zonesByCamp[cId] = [];
                zonesByCamp[cId].push(z);
            }
        });

        // Index coordinators by camp
        const coordsByCamp = {};
        coordinators.forEach(c => {
            const campIds = new Set();
            if (c.camp_id) campIds.add(c.camp_id.toString());
            if (c.assigned_site?.id) campIds.add(c.assigned_site.id.toString());
            if (Array.isArray(c.assigned_sites)) {
                c.assigned_sites.forEach(site => {
                    const id = site.id || site._id;
                    if (id) campIds.add(id.toString());
                });
            }

            campIds.forEach(campId => {
                if (!coordsByCamp[campId]) coordsByCamp[campId] = [];
                coordsByCamp[campId].push(c);
            });
        });

        return camps.map(camp => {
            const cId = (camp.id || camp._id)?.toString();
            return {
                site: camp,
                zones: zonesByCamp[cId] || [],
                coordinators: coordsByCamp[cId] || []
            };
        });
    }, [camps, zones, coordinators]);

    // ── Handlers ──────────────────────────────────────────────────────────────
    // onAdd(site, zone) — zone may be null for site-level
    const handleAdd = (site, zone = null) => {
        dispatch(clearActionStatus());
        setForm({
            ...COORDINATOR_EMPTY_FORM,
            camp_id: site ? (site.id || site._id)?.toString() : '',
            zone_id: zone ? (zone.id || zone._id)?.toString() : '',
            siteLabel: site?.camp_name || site?.name || '',
            zoneLabel: zone?.zone_name || zone?.name || '',
            role_id: 'ROLE_COORDINATOR'
        });
        setAddModalOpen(true);
    };

    const handleEdit = (coordinator) => {
        dispatch(clearActionStatus());
        setTargetCoordinator(coordinator);

        const currentRole = coordinator.role_id || coordinator.roles?.[0]?.slug || 'ROLE_COORDINATOR';
        const roleSlug = typeof currentRole === 'object'
            ? currentRole.slug || currentRole.role_slug || 'ROLE_COORDINATOR'
            : currentRole;

        const campId = coordinator.camp_id?.toString() || coordinator.assigned_site?.id?.toString() || '';
        const zoneId = coordinator.zone_id?.toString() || coordinator.assigned_zone?.id?.toString() || '';
        const campEntry = camps.find(c => (c.id || c._id)?.toString() === campId);
        const zoneEntry = zones.find(z => (z.id || z._id)?.toString() === zoneId);

        setForm({
            full_name: coordinator.full_name,
            email: coordinator.email,
            phone: coordinator.phone,
            status: coordinator.status,
            profile_picture: coordinator.profile_picture || '',
            roles: coordinator.roles?.map(r => typeof r === 'object' ? r._id : r) || [],
            role_id: roleSlug,
            camp_id: campId,
            zone_id: zoneId,
            siteLabel: campEntry?.camp_name || campEntry?.name || coordinator.site_name || '',
            zoneLabel: zoneEntry?.zone_name || zoneEntry?.name || coordinator.zone_name || ''
        });
        setEditModalOpen(true);
    };

    const handleDelete = (c) => { setTargetCoordinator(c); setDeleteModalOpen(true); };
    const handleDetail = (c) => { setTargetCoordinator(c); setDetailModalOpen(true); };
    const handleAssignSite = (c) => { setTargetCoordinator(c); setAssignSiteModalOpen(true); };

    const handleAddSubmit = (values) => {
        const { isEdit, siteLabel, zoneLabel, role_id, ...data } = values;
        dispatch(createCoordinator(data));
    };

    const handleEditSubmit = (values) => {
        const { isEdit, siteLabel, zoneLabel, ...data } = values;
        if (data.status !== undefined) data.status = Number(data.status);
        dispatch(updateCoordinator({ id: targetCoordinator.id || targetCoordinator._id, data }));
    };

    const confirmDelete = () => dispatch(deleteCoordinator(targetCoordinator.id || targetCoordinator._id));

    const handleRefresh = () => {
        setSearchQuery('');
        dispatch(fetchZones());
        dispatch(fetchCamps()).unwrap().then(() => {
            dispatch(fetchCoordinators({ page: 1, limit: 9999 }));
        }).catch(() => {
            dispatch(fetchCoordinators({ page: 1, limit: 9999 }));
        });
    };

    const actionError = actionStatus === 'failed'
        ? (typeof error === 'object' ? error?.message || error?.error : error)
        : null;

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 font-sans">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">

                {/* ── Header ── */}
                <div className="mb-6 flex items-center justify-between gap-4">
                    <div className="hidden sm:block">
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">Coordinators</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
                            Grouped by site and zone.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={handleRefresh} className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group active:scale-95" title="Refresh">
                            <RotateCcw size={18} className={`text-gray-500 dark:text-gray-400 group-hover:text-violet-600 transition-colors ${status === 'loading' ? 'animate-spin' : ''}`} />
                        </button>
                    
                    </div>
                </div>

                {/* ── Search ── */}
                <div className="sticky top-0 z-20 backdrop-blur-md -mx-6 md:-mx-8 px-6 md:px-8 py-2 mb-6 border-b border-gray-200/60 dark:border-gray-700/40">
                    <div className="relative w-full xl:w-96">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-gray-50 dark:bg-gray-700/40 rounded-lg">
                            <Search className="text-gray-400" size={16} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by name, email or phone..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-14 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 transition-all font-medium shadow-sm hover:shadow-md focus:ring-4 focus:ring-gray-900/5 dark:focus:ring-white/5"
                        />
                    </div>
                </div>

                {/* ── Site group cards ── */}
                {status === 'loading' && camps.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 gap-3 text-gray-400">
                        <RotateCcw size={32} className="animate-spin opacity-40" />
                        <p className="text-sm font-medium">Loading sites, zones and coordinators...</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {siteGroups.map(({ site, zones: siteZones, coordinators: siteCoords }) => (
                            <SiteGroup
                                key={(site.id || site._id)?.toString()}
                                site={site}
                                zones={siteZones}
                                coordinators={siteCoords}
                                searchQuery={searchQuery}
                                onAdd={handleAdd}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                onDetail={handleDetail}
                                onAssignSite={handleAssignSite}
                            />
                        ))}

                        {siteGroups.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-32 gap-3 text-gray-400 dark:text-gray-500">
                                <Inbox size={48} className="opacity-30" />
                                <p className="text-base font-semibold">No sites found</p>
                                <p className="text-sm">Add a site first, then create coordinators under it.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ── ADD MODAL ── */}
            <ModalBasic id="add-coordinator-modal" modalOpen={addModalOpen} setModalOpen={setAddModalOpen} title="Add New Coordinator">
                <CoordinatorForm key="coordinator-add" form={form} setForm={setForm} onSubmit={handleAddSubmit} onCancel={() => setAddModalOpen(false)} isEdit={false} error={actionError} />
            </ModalBasic>

            {/* ── EDIT MODAL ── */}
            <ModalBasic id="edit-coordinator-modal" modalOpen={editModalOpen} setModalOpen={setEditModalOpen} title="Edit Coordinator">
                <CoordinatorForm key={targetCoordinator?.id || targetCoordinator?._id || 'coordinator-edit'} form={form} setForm={setForm} onSubmit={handleEditSubmit} onCancel={() => setEditModalOpen(false)} isEdit={true} error={actionError} />
            </ModalBasic>

            {/* ── DELETE MODAL ── */}
            <ModalBasic id="delete-coordinator-modal" modalOpen={deleteModalOpen} setModalOpen={setDeleteModalOpen} title="Confirm Deletion">
                <div className="px-5 py-4">
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                        Are you sure you want to delete{' '}
                        <span className="font-bold text-gray-800 dark:text-white underline decoration-red-500/30">{targetCoordinator?.full_name}</span>?
                        This will remove all system access.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setDeleteModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">Cancel</button>
                    <button onClick={confirmDelete} className="btn bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20">Yes, Delete</button>
                </div>
            </ModalBasic>

            {/* ── DETAIL MODAL ── */}
            <ModalBasic id="detail-coordinator-modal" modalOpen={detailModalOpen} setModalOpen={setDetailModalOpen} title="Coordinator Details">
                <CoordinatorDetail 
                    coordinatorId={targetCoordinator?.id || targetCoordinator?._id} 
                    onAssignSite={(c) => { setDetailModalOpen(false); handleAssignSite(c); }}
                />
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button onClick={() => setDetailModalOpen(false)} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">Close</button>
                    <button onClick={() => { setDetailModalOpen(false); handleEdit(targetCoordinator); }} className="btn bg-violet-500 hover:bg-violet-600 text-white">Edit</button>
                </div>
            </ModalBasic>

            {/* ── ASSIGN SITE MODAL ── */}
            <ModalBasic id="assign-site-coordinator-modal" modalOpen={assignSiteModalOpen} setModalOpen={setAssignSiteModalOpen} title="Assign Site to Coordinator">
                {assignSiteModalOpen && (
                    <AssignSiteModal
                        type="coordinator"
                        targetId={targetCoordinator?.id || targetCoordinator?._id}
                        targetName={targetCoordinator?.full_name}
                        onClose={() => setAssignSiteModalOpen(false)}
                        onSuccess={handleRefresh}
                    />
                )}
            </ModalBasic>
        </div>
    );
}

export default Coordinators;