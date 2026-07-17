import React, { useState, useEffect, useMemo } from 'react';

const RoleDetailModal = ({ selectedRole, permissionsList, onSubmit, onCancel, canEdit = true }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        permissions: []
    });

    useEffect(() => {
        if (selectedRole) {
            setFormData({
                name: selectedRole.name || '',
                description: selectedRole.description || '',
                permissions: (selectedRole.permissions || []).map(p => p.id || p._id || p)
            });
        } else {
            setFormData({
                name: '',
                description: '',
                permissions: []
            });
        }
    }, [selectedRole]);

    const handleInputChange = (e) => {
        if (!canEdit) return;
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePermissionToggle = (permId) => {
        if (!canEdit) return;
        setFormData(prev => ({
            ...prev,
            permissions: prev.permissions.includes(permId)
                ? prev.permissions.filter(p => p !== permId)
                : [...prev.permissions, permId]
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (canEdit) onSubmit(formData);
    };
    
    // Group permissions by module
    const permissionsByModule = useMemo(() => {
        return (permissionsList || [])?.reduce((acc, perm) => {
            if (!acc[perm.module]) {
                acc[perm.module] = [];
            }
            acc[perm.module].push(perm);
            return acc;
        }, {});
    }, [permissionsList]);

    return (
        <form onSubmit={handleSubmit} className="flex flex-col">
            <div className="px-5 py-4 space-y-5 max-h-[60vh] overflow-y-auto no-scrollbar">

                {/* Basic Details */}
                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 uppercase tracking-wide border-b border-gray-200 dark:border-gray-700 pb-2">
                        Role Details
                    </h3>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="roleName">
                            Role Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="roleName"
                            name="name"
                            required
                            type="text"
                            className={`w-full px-3 py-2 border rounded-lg text-sm transition-colors ${
                                !canEdit || selectedRole 
                                    ? 'bg-gray-100 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed' 
                                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500'
                            }`}
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="e.g. Supervisor"
                            disabled={!canEdit || !!selectedRole}
                        />
                    </div>
                </div>

                {/* Permissions Selection */}
                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 uppercase tracking-wide border-b border-gray-200 dark:border-gray-700 pb-2">
                        Permissions
                    </h3>

                    <div className="space-y-6">
                        {Object.entries(permissionsByModule).map(([module, perms]) => (
                            <div key={module}>
                                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3">{module}</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {perms.map(perm => (
                                        <label key={perm.id || perm._id} className={`flex items-start gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${!canEdit ? 'cursor-default' : 'cursor-pointer'}`}>
                                            <input
                                                type="checkbox"
                                                className="form-checkbox mt-0.5 h-4 w-4 text-violet-500 rounded border-gray-300 dark:border-gray-600 focus:ring-violet-500 dark:bg-gray-800"
                                                checked={formData.permissions.includes(perm.id || perm._id)}
                                                onChange={() => handlePermissionToggle(perm.id || perm._id)}
                                                disabled={!canEdit}
                                            />
                                            <div>
                                                <span className="block text-sm font-medium text-gray-800 dark:text-gray-200 leading-none mb-1">
                                                    {perm.name}
                                                </span>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800">
                <div className="flex justify-end gap-2 text-sm font-bold">
                    <button type="button" onClick={onCancel} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">
                        {canEdit ? 'Cancel' : 'Close'}
                    </button>
                    {canEdit && (
                        <button type="submit" className="btn bg-violet-500 hover:bg-violet-600 text-white shadow-lg shadow-violet-500/20">
                            Save Role
                        </button>
                    )}
                </div>
            </div>

        </form>
    );
};

export default RoleDetailModal;
