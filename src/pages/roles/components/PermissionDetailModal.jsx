import React, { useState, useEffect } from 'react';

const PermissionDetailModal = ({ selectedPermission, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        id: '',
        name: '',
        module: '',
        description: ''
    });

    useEffect(() => {
        if (selectedPermission) {
            setFormData({
                id: selectedPermission.id || selectedPermission._id || '',
                name: selectedPermission.name || '',
                module: selectedPermission.module || '',
            });
        } else {
            setFormData({
                id: '',
                name: '',
                module: '',
            });
        }
    }, [selectedPermission]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col">
            <div className="px-5 py-4 space-y-4 max-h-[60vh] overflow-y-auto no-scrollbar">

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="permName">
                        Permission Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="permName"
                        name="name"
                        required
                        type="text"
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-lg text-sm text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="e.g. View Staffs"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="permModule">
                        Module <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="permModule"
                        name="module"
                        required
                        type="text"
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-lg text-sm text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                        value={formData.module}
                        onChange={handleInputChange}
                        placeholder="e.g. Staff Management"
                    />
                </div>

                {!selectedPermission && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="permId">
                            Internal ID <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="permId"
                            name="id"
                            required
                            type="text"
                            className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700/60 rounded-lg text-sm text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors font-mono"
                            value={formData.id}
                            onChange={handleInputChange}
                            placeholder="e.g. view_staffs"
                        />
                        <p className="text-xs text-gray-500 mt-1">Unique identifier used in code. Cannot be changed later.</p>
                    </div>
                )}

            </div>

            <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800">
                <div className="flex justify-end gap-2 text-sm font-bold">
                    <button type="button" onClick={onCancel} className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300">
                        Cancel
                    </button>
                    <button type="submit" className="btn bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20">
                        Save Permission
                    </button>
                </div>
            </div>
        </form>
    );
};

export default PermissionDetailModal;
