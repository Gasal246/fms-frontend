import { useSelector } from 'react-redux';
import { ROLES } from '../utils/constants';


/**
 * Custom hook to manage and check user permissions.
 * Permissions are expected to be an array of strings in the auth state.
 */
export const usePermissions = () => {
    const { permissions, selectedRole } = useSelector(state => state.auth);
    const roleSlug = selectedRole?.role_slug;


    /**
     * Checks if the user has a specific permission.
     * @param {string} permissionName - The permission to check for.
     * @returns {boolean}
     */
    const hasPermission = (permissionName) => {
        if (roleSlug === ROLES.ROLE_CLIENT_ADMIN) return true;
        if (!permissions || !Array.isArray(permissions)) return false;
        return permissions.includes(permissionName);
    };

    /**
     * Checks if the user has any of the provided permissions.
     * @param {string[]} permissionNames - Array of permissions to check.
     * @returns {boolean}
     */
    const hasAnyPermission = (permissionNames) => {
        if (roleSlug === ROLES.ROLE_CLIENT_ADMIN) return true;
        if (!permissions || !Array.isArray(permissions)) return false;
        return permissionNames.some(p => permissions.includes(p));
    };

    return {
        permissions,
        role: selectedRole,
        roleSlug,
        hasPermission,
        hasAnyPermission,
        
        // Modules View Access
        canViewRooms: hasPermission('view_room'),
        canViewTenants: hasPermission('view_tenant'),
        canViewStaff: hasPermission('view_staff'),
        canViewRoles: hasPermission('view_role'),
        canViewBuildings: hasPermission('view_room'),
        canViewSites: hasPermission('view_room'),
        canViewBeds: hasPermission('view_bed'),
        canViewContracts: hasPermission('view_contract'),
        canViewContractTenants: hasPermission('view_contract_tenants'),
        
        // Modules Edit/Action Access
        canEditRooms: hasPermission('edit_room'),
        canEditTenants: hasPermission('edit_tenant'),
        canEditStaff: hasPermission('edit_staff'),
        canEditRoles: hasPermission('edit_role'),
        canEditBeds: hasPermission('edit_bed'),
        canCreateContracts: hasPermission('create_contract'),
        canEditContracts: hasPermission('edit_contract'),
        canDeleteContracts: hasPermission('delete_contract'),
        canManageContractAllocations: hasPermission('manage_contract_allocations'),
        canManageContractDocuments: hasPermission('manage_contract_documents'),
        canLinkTenantsToContracts: hasPermission('link_tenant_contract'),
    };
};

