import React, { useState, useMemo } from 'react';
import ModalBasic from '../../components/ModalBasic';
import { Plus, Shield, Key } from 'lucide-react';

// Data
import { INITIAL_ROLES, INITIAL_PERMISSIONS } from './data/mockData';

// Components
import RoleTable from './components/RoleTable';
import PermissionBoard from './components/PermissionBoard';
import RoleDetailModal from './components/RoleDetailModal';
import PermissionDetailModal from './components/PermissionDetailModal';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRoles, addRole, editRole, updateRolePermissions } from '../../features/roles/roleThunk';
import { fetchPermissions, addPermission, editPermission } from '../../features/permissions/permissionThunk';
import { usePermissions } from '../../hooks/usePermissions';
import { useToast } from '../../context/ToastContext';

function RolesAndPermissions() {
    const dispatch = useDispatch();
    const toast = useToast();
    const { roles, status: rolesStatus } = useSelector((state) => state.roles);
    const { permissions, status: permsStatus } = useSelector((state) => state.permissions);

    const [activeTab, setActiveTab] = useState('roles'); // 'roles' or 'permissions'


    // Modal state
    const [roleModalOpen, setRoleModalOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState(null);

    const [permissionModalOpen, setPermissionModalOpen] = useState(false);
    const [selectedPermission, setSelectedPermission] = useState(null);



    React.useEffect(() => {
        dispatch(fetchRoles());
        dispatch(fetchPermissions());
    }, [dispatch]);



    // Handlers for Roles


    const handleViewRoleClick = (role) => {
        setSelectedRole(role);
        setRoleModalOpen(true);
    };



    const handleRoleSubmit = async (formData) => {
        try {
            if (!selectedRole) return;
            
            const roleId = selectedRole.id || selectedRole._id;

            // Handle permission updates
            if (roleId && formData.permissions) {
                const permResult = await dispatch(updateRolePermissions({ 
                    roleId, 
                    permissionIds: formData.permissions 
                }));
                
                if (permResult.error) {
                    toast.error(permResult.payload || "Failed to update permissions.");
                    return;
                } else {
                    toast.success("Permissions updated successfully!");
                }
            }

            setRoleModalOpen(false);
            dispatch(fetchRoles()); 
        } catch (error) {
            console.error("Error submitting permissions:", error);
            toast.error("An unexpected error occurred.");
        }
    };

    // Handlers for Permissions








    const handlePermissionSubmit = async (formData) => {
        try {
            let result;
            if (selectedPermission) {
                result = await dispatch(editPermission(formData));
            } else {
                result = await dispatch(addPermission(formData));
            }

            if (result.error) {
                toast.error(result.payload || `Failed to ${selectedPermission ? 'update' : 'create'} permission.`);
                return;
            }

            toast.success(`Permission ${selectedPermission ? 'updated' : 'created'} successfully!`);
            setPermissionModalOpen(false);
            dispatch(fetchPermissions());
        } catch (error) {
            console.error("Error submitting permission:", error);
            toast.error("An unexpected error occurred.");
        }
    };

    const { canEditRoles } = usePermissions();

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 font-sans">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                <main className="grow">
                    <div className="w-full">
                        {/* Page Header */}
                        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Roles & Permissions</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Manage system roles and feature access</p>
                            </div>
                            {activeTab === 'permissions' && canEditRoles && (
                                <button 
                                    onClick={() => {
                                        setSelectedPermission(null);
                                        setPermissionModalOpen(true);
                                    }}
                                    className="btn bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all duration-200"
                                >
                                    <Plus size={16} />
                                    <span>Create Permission</span>
                                </button>
                            )}
                        </div>

                        {/* Top Controls: Tabs and Search */}
                        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-6">

                            {/* Tabs */}
                            <div className="flex bg-gray-100 dark:bg-gray-800/50 p-1 rounded-lg">
                                <button
                                    onClick={() => setActiveTab('roles')}
                                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'roles'
                                            ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-white shadow-xs'
                                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-200/50 dark:hover:bg-gray-800'
                                        }`}
                                >
                                    <Shield size={16} />
                                    Roles
                                </button>
                                <button
                                    onClick={() => setActiveTab('permissions')}
                                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'permissions'
                                            ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-white shadow-xs'
                                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-200/50 dark:hover:bg-gray-800'
                                        }`}
                                >
                                    <Key size={16} />
                                    Permissions
                                </button>
                            </div>


                        </div>

                        {/* Content Area */}
                        <div>
                            {activeTab === 'roles' ? (
                                <RoleTable
                                    roles={roles}
                                    totalCount={roles.length}
                                    onView={handleViewRoleClick}
                                    canEdit={canEditRoles}
                                />
                            ) : (
                                <PermissionBoard
                                    permissions={permissions}
                                />
                            )}
                        </div>
                    </div>
                </main>


                {/* Modals */}
                <ModalBasic 
                    id="role-detail-modal" 
                    modalOpen={roleModalOpen} 
                    setModalOpen={setRoleModalOpen} 
                    title={selectedRole ? "Edit Role Details" : "Create New Role"}
                >
                    <RoleDetailModal
                        selectedRole={selectedRole}
                        permissionsList={permissions}
                        onSubmit={handleRoleSubmit}
                        onCancel={() => setRoleModalOpen(false)}
                        canEdit={canEditRoles}
                    />
                </ModalBasic>

                <ModalBasic
                    id="permission-detail-modal"
                    modalOpen={permissionModalOpen}
                    setModalOpen={setPermissionModalOpen}
                    title={selectedPermission ? "Edit Permission" : "Create Permission"}
                >
                    <PermissionDetailModal
                        selectedPermission={selectedPermission}
                        onSubmit={handlePermissionSubmit}
                        onCancel={() => setPermissionModalOpen(false)}
                    />
                </ModalBasic>




            </div>
        </div>
    );
}

export default RolesAndPermissions;
