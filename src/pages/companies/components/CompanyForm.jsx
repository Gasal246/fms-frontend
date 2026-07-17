import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import DropdownClassic from '../../../components/DropdownClassic';

const FIELDS = [
    { key: 'company_name', label: 'Company Name', type: 'text', required: true, placeholder: 'Acme Corp' },
    { key: 'alias', label: 'Alias', type: 'text', required: false, placeholder: 'Short name (optional)' },
    { key: 'company_code', label: 'Company Code', type: 'text', required: false, placeholder: 'e.g. ACME-001' },
    { key: 'email', label: 'Email', type: 'email', required: true, placeholder: 'admin@acme.com' },
    { key: 'phone', label: 'Phone', type: 'text', required: false, placeholder: '+971 50 123 4567' },
    { key: 'contact_person', label: 'Contact Person', type: 'text', required: false, placeholder: 'John Smith' },
    { key: 'address', label: 'Address', type: 'text', required: false, placeholder: 'Street address' },
    { key: 'city', label: 'City', type: 'text', required: false, placeholder: 'Dubai' },
    { key: 'employee_count', label: 'Employee Count', type: 'number', required: false, placeholder: '50' },
];

function FormField({ field, value, onChange }) {
    return (
        <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                {field.label} {field.required && <span className="text-red-400">*</span>}
            </label>
            <input
                id={`company-field-${field.key}`}
                type={field.type}
                value={value}
                onChange={e => onChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400 transition"
            />
        </div>
    );
}

function CompanyForm({ form, setForm, roles, error, isEdit, onSubmit, onCancel, submitting }) {
    const [showPassword, setShowPassword] = useState(false);
    const handleChange = (key, val) => setForm(f => ({ ...f, [key]: val }));

    return (
        <div className="px-5 py-5 space-y-4 max-h-[80vh] overflow-y-auto">
            {error && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-sm">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {FIELDS.map(field => (
                    <FormField
                        key={field.key}
                        field={field}
                        value={form[field.key] || ''}
                        onChange={handleChange}
                    />
                ))}

                {/* Password field */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                        Password {!isEdit && <span className="text-red-400">*</span>}
                        {isEdit && <span className="text-gray-400 font-normal ml-1">(leave blank to keep current)</span>}
                    </label>
                    <div className="relative">
                        <input
                            id="company-field-password"
                            type={showPassword ? 'text' : 'password'}
                            value={form.password || ''}
                            onChange={e => handleChange('password', e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-3.5 py-2.5 pr-10 rounded-xl text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400 transition"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(v => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                        >
                            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                    </div>
                </div>

                {/* Role dropdown */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                        Role
                    </label>
                    <DropdownClassic
                        options={[
                            { id: '', value: '— Select a role —' },
                            ...roles.map(r => ({
                                id: r._id || r.id,
                                value: r.name || r.role_name
                            }))
                        ]}
                        selected={form.role_id || ''}
                        setSelected={val => handleChange('role_id', val)}
                    />
                </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={submitting}
                    className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm font-medium"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={onSubmit}
                    disabled={submitting}
                    className="btn bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 disabled:opacity-60"
                >
                    {submitting ? 'Saving…' : (isEdit ? 'Save Changes' : 'Create Company')}
                </button>
            </div>
        </div>
    );
}

export default CompanyForm;
