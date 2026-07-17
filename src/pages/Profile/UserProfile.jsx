import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Mail, Phone, Calendar, ChevronDown, Building2 } from 'lucide-react';
import { fetchUserProfile } from '../../features/user/userThunk';
import { fetchRoleByEmail } from '../../features/auth/authSlice';
import { fetchPermissions } from '../../features/permissions/permissionThunk';
import DropdownClassic from '../../components/DropdownClassic';
import ModalBasic from '../../components/ModalBasic';
import CompanyContextSwitcher from '../../features/companyContext/CompanyContextSwitcher';
import { useGetCompanyMembershipsQuery, useRespondMembershipMutation } from '../../features/companyContext/companyContextApi';
import { useToast } from '../../context/ToastContext';

const UserProfile = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { profile: user, status, error } = useSelector((state) => state.user);
    const { permissions: reduxPermissions, selectedRole, availableRoles } = useSelector((state) => state.auth);
    const { permissions: systemPermissions } = useSelector((state) => state.permissions || { permissions: [] });
    const toast = useToast();
    const isCompany = selectedRole?.role_slug === 'ROLE_COMPANY';
    const { data: companyMemberships = [] } = useGetCompanyMembershipsQuery(undefined, { skip: !isCompany });
    const [respondMembership] = useRespondMembershipMutation();
    const handleMembership = async (id, action) => { try { await respondMembership({ id, action }).unwrap(); toast.success(`Membership ${action === 'accept' ? 'accepted' : 'rejected'}`); } catch (err) { toast.error(err?.data?.message || 'Unable to update membership'); } };

    // Local dummy state for single-selection toggle behavior
    const [localActiveRole, setLocalActiveRole] = React.useState(null);
    const [isRoleModalOpen, setIsRoleModalOpen] = React.useState(false);

    const handleConfirmSwitch = () => {
        if (!localActiveRole || (selectedRole?.role_slug || selectedRole?.slug) === localActiveRole) {
            setIsRoleModalOpen(false);
            return;
        }

        // Prefer roles from the auth API (availableRoles), fall back to user.roles
        const rolesSource = availableRoles?.length > 0 ? availableRoles : (user?.roles || []);
        const fullRole = rolesSource.find(r => (r.slug || r.role_slug) === localActiveRole);
        if (fullRole) {
            const rolePayload = {
                id: fullRole._id || fullRole.id,
                name: fullRole.name,
                role_slug: fullRole.slug || fullRole.role_slug,
                user_id: user._id || user.id
            };

            // Navigate to password page with target role in state instead of updating Redux immediately
            setIsRoleModalOpen(false);
            navigate('/onboarding-03', { state: { targetRole: rolePayload } });
        }
    };

    const handleOpenRoleModal = () => {
        // Fetch fresh roles from the auth API (same call as after submitting email at login)
        if (user?.email) {
            dispatch(fetchRoleByEmail(user.email));
        }
        setLocalActiveRole(selectedRole?.role_slug || selectedRole?.slug || null);
        setIsRoleModalOpen(true);
    };

    useEffect(() => {
        if (!user) {
            dispatch(fetchUserProfile());
        }
        if (selectedRole?.role_slug === 'ROLE_CLIENT_ADMIN' && (!systemPermissions || systemPermissions.length === 0)) {
            dispatch(fetchPermissions());
        }
    }, [dispatch, user, selectedRole, systemPermissions]);

    // Group all permissions by module (extracting module from strings like 'edit_room' -> 'room')
    // Now using permissions from Redux Auth state as requested
    let groupedPermissions = {};
    let totalPermissions = 0;

    if (selectedRole?.role_slug === 'ROLE_CLIENT_ADMIN' && systemPermissions && systemPermissions.length > 0) {
        totalPermissions = systemPermissions.length;
        groupedPermissions = systemPermissions.reduce((acc, perm) => {
            const mod = perm.module ? perm.module.toUpperCase() : 'GENERAL';
            if (!acc[mod]) acc[mod] = [];
            acc[mod].push({ name: perm.name, raw: perm.name });
            return acc;
        }, {});
    } else {
        totalPermissions = reduxPermissions?.length || 0;
        groupedPermissions = (reduxPermissions || [])
            .reduce((acc, perm) => {
                // Permission format is action_module (e.g., view_room, edit_staff)
                const parts = perm.split('_');
                const mod = parts.length > 1 ? parts[1].toUpperCase() : 'GENERAL';

                if (!acc[mod]) acc[mod] = [];

                // Format name for display (e.g., edit_room -> Edit Room)
                const formattedName = perm
                    .split('_')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');

                if (!acc[mod].find(p => p.name === formattedName)) {
                    acc[mod].push({ name: formattedName, raw: perm });
                }
                return acc;
            }, {});
    }

    const formatDate = (dateString) => {
        if (!dateString) return '—';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    };

    if (status === 'loading') {
        return (
            <div className="w-full flex items-center justify-center h-64">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm text-gray-400">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (status === 'failed') {
        return (
            <div className="w-full flex items-center justify-center h-64">
                <p className="text-sm text-red-400">{error || 'Failed to load profile.'}</p>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="w-full xl:h-[calc(100vh-80px)] flex flex-col overflow-y-auto xl:overflow-hidden no-scrollbar">
            <div className="flex-1 max-w-[1600px] w-full mx-auto p-6 lg:p-10 flex flex-col xl:min-h-0">
                <div className="flex flex-col xl:flex-row gap-8 xl:flex-1 xl:min-h-0">

                    {/* ─── Sidebar (Left) ─── */}
                    <aside className="w-full xl:w-[380px] flex-shrink-0 space-y-6">

                        {/* Profile Info Card */}
                        <div className="db-glass-card p-8 flex flex-col items-center">
                            <div className="relative mb-6">
                                <div className="w-32 h-32 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-white/10 flex items-center justify-center overflow-hidden shadow-inner">
                                    <User size={64} className="text-gray-300 dark:text-gray-600" />
                                </div>
                                {(user.globalAccount?.status === 'Active' || user.status === 1 || user.status === 'Active') && (
                                    <div className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 border-4 border-white dark:border-gray-800 rounded-full shadow-sm"></div>
                                )}
                            </div>

                            <div className="text-center space-y-1 mb-8">
                                <h2 className="text-2xl font-black text-gray-800 dark:text-white tracking-tight">{user.globalAccount?.company_name || user.company_name || user.full_name || user.name}</h2>
                                <p className="text-xs font-black text-violet-500 uppercase tracking-[0.2em] mb-4">{selectedRole?.name}</p>

                                {/* Compact Switch Role Button */}
                                <button
                                    onClick={handleOpenRoleModal}
                                    className="group inline-flex items-center gap-2.5 px-5 py-2 rounded-lg bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-bold hover:bg-violet-600 hover:text-white hover:shadow-lg hover:shadow-violet-600/30 hover:-translate-y-0.5 active:scale-95 transition-all duration-300 cursor-pointer"
                                >
                                    <Shield size={14} className="group-hover:scale-110 transition-transform duration-300" />
                                    <span>Switch role</span>
                                    <ChevronDown size={14} className="opacity-50 group-hover:opacity-100 group-hover:translate-y-0.5 transition-all duration-300" />
                                </button>
                            </div>

                            {/* Contact Info List */}
                            <div className="w-full space-y-4 pt-6 border-t border-gray-100 dark:border-white/5">
                                <StatusBar label="Account Status" value={user.globalAccount?.status || (user.status === 1 || user.status === 'Active' ? "Active" : "Inactive")} valueColor="text-violet-500" isBadge />
                                <ContactInfo icon={Mail} label="Email Address" value={user.globalAccount?.login_email || user.email} />
                                <ContactInfo icon={Phone} label="Phone Number" value={user.phone} />
                                <ContactInfo icon={Calendar} label="Member Since" value={formatDate(user.createdAt)} />
                            </div>
                        </div>

                    </aside>

                    {/* ─── Main Content (Right) ─── */}
                    <main className="flex-1 space-y-10 xl:flex xl:flex-col xl:min-h-0">

                        {isCompany && <section className="db-glass-card p-6 space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><Building2 size={18} className="text-violet-500" /><div><h3 className="font-bold text-gray-800 dark:text-white">Client Admin Context</h3><p className="text-xs text-gray-400">All Company pages use the selected Client Admin.</p></div></div><CompanyContextSwitcher /></div>
                            {companyMemberships.some((item) => item.status === 'PendingCompanyApproval') && <div><h4 className="mb-2 text-xs font-black uppercase tracking-wider text-amber-600">Pending requests</h4><div className="space-y-2">{companyMemberships.filter((item) => item.status === 'PendingCompanyApproval').map((item) => <div key={item.id} className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10 sm:flex-row sm:items-center"><div className="flex-1"><p className="text-sm font-bold text-gray-800 dark:text-white">{item.client.name}</p><p className="text-xs text-gray-500">Requested Company Portal membership</p></div><div className="flex gap-2"><button onClick={() => handleMembership(item.id, 'reject')} className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-600 dark:border-gray-700 dark:text-gray-300">Reject</button><button onClick={() => handleMembership(item.id, 'accept')} className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-bold text-white">Accept</button></div></div>)}</div></div>}
                            {[
                                { label: 'Active memberships', statuses: ['Active'] },
                                { label: 'Incomplete memberships', statuses: ['ApprovedAwaitingClientSetup', 'PendingAccountSetup'] },
                                { label: 'Inactive memberships', statuses: ['Rejected', 'Suspended', 'Revoked'] },
                            ].map(section => {
                                const items = companyMemberships.filter(item => section.statuses.includes(item.status));
                                if (!items.length) return null;
                                return <div key={section.label}><h4 className="mb-2 text-xs font-black uppercase tracking-wider text-gray-500">{section.label}</h4><div className="grid gap-2 sm:grid-cols-2">{items.map(item => <div key={item.id} className="rounded-xl border border-gray-100 p-3 dark:border-gray-700"><div className="flex items-center justify-between gap-2"><p className="text-sm font-bold text-gray-800 dark:text-white">{item.client.name}</p><span className="rounded-full bg-gray-100 px-2 py-1 text-[10px] font-bold text-gray-500 dark:bg-gray-700">{item.status.replace(/([A-Z])/g, ' $1').trim()}</span></div><p className="mt-1 text-xs text-gray-400">{item.client.city || 'Client Admin membership'}</p></div>)}</div></div>;
                            })}
                        </section>}



                        {/* Permissions Overview */}
                        <div className="space-y-4 xl:flex xl:flex-col xl:flex-1 xl:min-h-0">
                            <div className="flex items-center justify-between flex-shrink-0">
                                <div className="flex items-center gap-2">
                                    <Shield size={18} className="text-violet-500" />
                                    <h3 className="text-lg font-bold text-gray-800 dark:text-white">Permission Overview</h3>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-violet-500/10 text-violet-500 text-[10px] font-bold uppercase">
                                    {totalPermissions} Total
                                </span>
                            </div>

                            {/* Module Cards Grid */}
                            <div className="pb-10 xl:flex-1 xl:overflow-y-auto no-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {Object.entries(groupedPermissions).map(([module, perms]) => (
                                        <div key={module} className="db-glass-card p-6 flex flex-col">
                                            <div className="flex items-center justify-between mb-4 flex-shrink-0">
                                                <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{module}</h4>
                                                <span className="text-xs font-semibold text-gray-400">
                                                    {perms.length}
                                                </span>
                                            </div>
                                            <div className="space-y-2 overflow-y-auto no-scrollbar max-h-[210px] pr-1">
                                                {perms.map((perm, idx) => (
                                                    <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/50 dark:bg-white/5 border border-gray-100 dark:border-transparent">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-violet-500"></div>
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{perm.name}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </main>

                </div>
            </div>

            {/* Role Switching Modal */}
            <ModalBasic
                id="role-switch-modal"
                modalOpen={isRoleModalOpen}
                setModalOpen={setIsRoleModalOpen}
                title="Identity Management"
            >
                <div className="p-6">
                    <div className="mb-6">
                        <h4 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-1">Select Active Identity</h4>

                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[...(availableRoles?.length > 0 ? availableRoles : (user?.roles || []))]
                            .sort((a, b) => {
                                const aSlug = a.slug || a.role_slug;
                                const bSlug = b.slug || b.role_slug;
                                const isAActive = (selectedRole?.role_slug || selectedRole?.slug) === aSlug;
                                const isBActive = (selectedRole?.role_slug || selectedRole?.slug) === bSlug;
                                return isAActive ? -1 : isBActive ? 1 : 0;
                            })
                            .map((role) => {
                                const roleSlug = role.slug || role.role_slug;
                                return (
                                    <RoleToggleItem
                                        key={roleSlug}
                                        role={{ ...role, slug: roleSlug }}
                                        isReduxActive={(selectedRole?.role_slug || selectedRole?.slug) === roleSlug}
                                        isLocalActive={localActiveRole === roleSlug}
                                        onToggle={() => setLocalActiveRole(roleSlug)}
                                    />
                                );
                            })}
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/5 flex justify-end gap-3">
                        <button
                            onClick={() => setIsRoleModalOpen(false)}
                            className="px-6 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-bold text-xs hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirmSwitch}
                            disabled={!localActiveRole || (selectedRole?.role_slug || selectedRole?.slug) === localActiveRole}
                            className={`px-6 py-2.5 rounded-xl font-bold text-xs transition-all duration-300 ${!localActiveRole || (selectedRole?.role_slug || selectedRole?.slug) === localActiveRole
                                    ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-60"
                                    : "bg-violet-500 text-white shadow-lg shadow-violet-500/20 hover:bg-violet-600 active:scale-95 cursor-pointer"
                                }`}
                        >
                            Confirm Switch
                        </button>
                    </div>
                </div>
            </ModalBasic>
        </div>
    );
};

const StatusBar = ({ label, value, valueColor = "text-gray-500", isBadge }) => (
    <div className="flex items-center justify-between p-3.5 rounded-xl bg-gray-50/50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{label}</span>
        <div className="flex items-center gap-2">
            {isBadge ? (
                <span className="px-2 py-0.5 rounded bg-violet-500/10 text-violet-500 text-[10px] font-bold">
                    {value}
                </span>
            ) : (
                <span className={`text-xs font-bold ${valueColor}`}>{value}</span>
            )}
        </div>
    </div>
);

const ContactInfo = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-violet-500/5 flex items-center justify-center text-violet-500 flex-shrink-0">
            {React.createElement(Icon, { size: 14 })}
        </div>
        <div className="min-w-0">
            <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{label}</p>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">{value}</p>
        </div>
    </div>
);

const RoleToggleItem = ({ role, isReduxActive, isLocalActive, onToggle }) => {
    return (
        <div
            className={`flex items-center justify-between p-4 rounded-2xl transition-all duration-300 border ${isLocalActive
                ? 'bg-violet-500/5 border-violet-500/20 shadow-sm'
                : 'bg-gray-50/30 dark:bg-white/5 border-transparent'
                }`}
        >
            <div className="flex flex-col">
                <span className={`text-sm font-bold ${isLocalActive ? 'text-violet-500' : 'text-gray-700 dark:text-gray-300'}`}>
                    {role.name}
                </span>
                {isReduxActive && <span className="text-[10px] text-violet-500/60 font-medium">Current Session</span>}
            </div>

            {/* Custom Radio Button UI */}
            <div
                className="relative flex items-center justify-center cursor-pointer"
                onClick={onToggle}
            >
                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-200 flex items-center justify-center ${isLocalActive
                    ? 'border-violet-500 bg-violet-500/10'
                    : 'border-gray-300 dark:border-gray-600'
                    }`}>
                    {isLocalActive && (
                        <div className="w-2 h-2 rounded-full bg-violet-500 shadow-sm shadow-violet-500/40 animate-in zoom-in-50 duration-200"></div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
