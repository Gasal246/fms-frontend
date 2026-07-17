import { useState, useEffect } from 'react';
import { fetchCustomFieldsDefinition, saveCustomFieldsDefinition } from '../../features/customFields/customFieldAPI';
import { useToast } from '../../context/ToastContext';
import {
    Settings, Plus, Edit, Trash2, ArrowUp, ArrowDown,
    Check, X, FileText, Info, Loader2, Save, Eye,
    ChevronDown, EyeOff
} from 'lucide-react';

const FIELD_TYPES = [
    { value: 'text', label: 'Text' },
    { value: 'textarea', label: 'Long Text (Textarea)' },
    { value: 'number', label: 'Number' },
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
    { value: 'date', label: 'Date' },
    { value: 'select', label: 'Dropdown Select' },
    { value: 'multi_select', label: 'Multi-Select' },
    { value: 'radio', label: 'Radio Buttons' },
    { value: 'checkbox', label: 'Checkbox List' },
    { value: 'boolean', label: 'Yes/No Toggle (Boolean)' },
    { value: 'file', label: 'File Upload' },
];

const INITIAL_FIELD = {
    key: '',
    label: '',
    type: 'text',
    required: false,
    placeholder: '',
    default_value: '',
    options: [],
    section: '',
    order: 0,
    help_text: '',
    is_active: true,
    width: 'full',
    validation: {
        regex: '',
        min_length: '',
        max_length: '',
        min_value: '',
        max_value: '',
        allowed_file_types: [],
        max_file_size_bytes: ''
    },
    show_when: {
        field_key: '',
        operator: 'equals',
        value: ''
    }
};

function CustomFields() {
    const toast = useToast();
    const [module, setModule] = useState('company_onboarding');
    const [fields, setFields] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Modal or edit form state
    const [editorOpen, setEditorOpen] = useState(false);
    const [editingIndex, setEditingIndex] = useState(-1); // -1 = creating
    const [form, setForm] = useState({ ...INITIAL_FIELD });

    // Option array temporary inputs
    const [optLabel, setOptLabel] = useState('');
    const [optValue, setOptValue] = useState('');

    useEffect(() => {
        loadDefinition();
    }, [module]);

    const loadDefinition = async () => {
        setLoading(true);
        try {
            const data = await fetchCustomFieldsDefinition(module);
            if (data?.fields) {
                const sorted = [...data.fields].sort((a, b) => (a.order || 0) - (b.order || 0));
                setFields(sorted);
            } else {
                setFields([]);
            }
        } catch (e) {
            console.error(e);
            toast.error('Failed to load custom fields definition');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveDefinition = async () => {
        setSaving(true);
        try {
            await saveCustomFieldsDefinition({
                module,
                fields: fields.map((f, idx) => ({ ...f, order: idx }))
            });
            toast.success('Custom fields saved successfully');
            loadDefinition();
        } catch (e) {
            toast.error(e?.message || 'Failed to save configuration');
        } finally {
            setSaving(false);
        }
    };

    const openCreate = () => {
        setForm({ ...INITIAL_FIELD, order: fields.length });
        setEditingIndex(-1);
        setEditorOpen(true);
    };

    const openEdit = (index) => {
        const item = fields[index];
        setForm({
            ...INITIAL_FIELD,
            ...item,
            validation: { ...INITIAL_FIELD.validation, ...item.validation },
            show_when: { ...INITIAL_FIELD.show_when, ...item.show_when }
        });
        setEditingIndex(index);
        setEditorOpen(true);
    };

    const handleDelete = (index) => {
        const next = fields.filter((_, idx) => idx !== index);
        setFields(next);
        toast.info('Field removed. Remember to save changes.');
    };

    const handleMove = (index, direction) => {
        const next = [...fields];
        const target = index + direction;
        if (target < 0 || target >= next.length) return;
        const temp = next[index];
        next[index] = next[target];
        next[target] = temp;
        setFields(next);
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (!form.label || !form.key) {
            toast.error('Field Label and Key are required');
            return;
        }

        if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(form.key)) {
            toast.error('Key must start with a letter and contain only alphanumeric characters or underscores');
            return;
        }

        // Check duplicate keys
        const isDuplicate = fields.some((f, idx) => f.key === form.key && idx !== editingIndex);
        if (isDuplicate) {
            toast.error(`A field with key "${form.key}" already exists`);
            return;
        }

        // Clean validation details
        const cleanValidation = {};
        if (form.validation.regex) cleanValidation.regex = form.validation.regex;
        if (form.validation.min_length !== '') cleanValidation.min_length = Number(form.validation.min_length);
        if (form.validation.max_length !== '') cleanValidation.max_length = Number(form.validation.max_length);
        if (form.validation.min_value !== '') cleanValidation.min_value = Number(form.validation.min_value);
        if (form.validation.max_value !== '') cleanValidation.max_value = Number(form.validation.max_value);
        if (form.validation.allowed_file_types?.length > 0) cleanValidation.allowed_file_types = form.validation.allowed_file_types;
        if (form.validation.max_file_size_bytes !== '') cleanValidation.max_file_size_bytes = Number(form.validation.max_file_size_bytes);

        const cleanShowWhen = form.show_when?.field_key ? form.show_when : undefined;

        const preparedField = {
            ...form,
            validation: Object.keys(cleanValidation).length > 0 ? cleanValidation : undefined,
            show_when: cleanShowWhen
        };

        const nextFields = [...fields];
        if (editingIndex === -1) {
            nextFields.push(preparedField);
        } else {
            nextFields[editingIndex] = preparedField;
        }

        setFields(nextFields);
        setEditorOpen(false);
        toast.info(editingIndex === -1 ? 'Field added. Remember to save changes.' : 'Field updated. Remember to save changes.');
    };

    const addOption = () => {
        if (!optLabel || !optValue) {
            toast.error('Enter both label and value');
            return;
        }
        setForm({
            ...form,
            options: [...form.options, { label: optLabel, value: optValue }]
        });
        setOptLabel('');
        setOptValue('');
    };

    const removeOption = (idx) => {
        setForm({
            ...form,
            options: form.options.filter((_, i) => i !== idx)
        });
    };

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white p-6 md:p-8">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                            <Settings size={20} className="text-violet-500" />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-850 dark:text-gray-100">Custom Onboarding Fields</h1>
                            <p className="text-sm text-gray-500 mt-0.5">Define custom dynamic fields and validation schema rules for onboarding.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <select
                            value={module}
                            onChange={(e) => setModule(e.target.value)}
                            className="px-3.5 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                        >
                            <option value="company_onboarding">Company Onboarding</option>
                            <option value="tenant_onboarding">Tenant Onboarding</option>
                        </select>
                        <button
                            onClick={handleSaveDefinition}
                            disabled={saving}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 transition-all hover:scale-[1.02]"
                        >
                            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                            Save Layout
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-24">
                        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm overflow-hidden">
                        <div className="p-5 border-b border-gray-100 dark:border-gray-700/60 flex items-center justify-between">
                            <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                                Fields Configuration ({fields.length} field{fields.length !== 1 ? 's' : ''})
                            </span>
                            <button
                                onClick={openCreate}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold hover:bg-violet-100 dark:hover:bg-violet-500/20 transition-all"
                            >
                                <Plus size={13} /> Add Field
                            </button>
                        </div>

                        {fields.length === 0 ? (
                            <div className="p-12 text-center text-gray-400 dark:text-gray-500">
                                <Info size={36} className="mx-auto mb-2 opacity-35" />
                                <p className="text-sm font-medium">No custom fields defined for this module</p>
                                <p className="text-xs mt-0.5">Click "Add Field" to start customizing onboarding data.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50 dark:divide-gray-700/40">
                                {fields.map((f, idx) => (
                                    <div key={f.key} className="p-4 flex items-center justify-between gap-4 hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition-colors">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="flex flex-col gap-1 shrink-0">
                                                <button
                                                    onClick={() => handleMove(idx, -1)}
                                                    disabled={idx === 0}
                                                    className="p-0.5 text-gray-400 hover:text-violet-500 disabled:opacity-30"
                                                >
                                                    <ArrowUp size={12} />
                                                </button>
                                                <button
                                                    onClick={() => handleMove(idx, 1)}
                                                    disabled={idx === fields.length - 1}
                                                    className="p-0.5 text-gray-400 hover:text-violet-500 disabled:opacity-30"
                                                >
                                                    <ArrowDown size={12} />
                                                </button>
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{f.label}</p>
                                                    <span className="inline-flex px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 font-mono text-[9px] uppercase tracking-wide">
                                                        {f.key}
                                                    </span>
                                                    {f.required && (
                                                        <span className="text-[10px] text-rose-500 font-bold bg-rose-50 dark:bg-rose-500/10 px-1.5 py-0.2 rounded">
                                                            Required
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                                                    <span>Type: {f.type}</span>
                                                    <span>Width: {f.width || 'full'}</span>
                                                    {f.section && <span>Section: {f.section}</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                onClick={() => openEdit(idx)}
                                                className="p-2 text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl"
                                                title="Edit Field"
                                            >
                                                <Edit size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(idx)}
                                                className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl"
                                                title="Delete Field"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Field Editor Dialog Modal */}
            {editorOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/40 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 max-w-lg w-full overflow-hidden shadow-2xl animate-fade-in">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700/60 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/30">
                            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">
                                {editingIndex === -1 ? 'Add Custom Field' : 'Edit Custom Field'}
                            </h3>
                            <button onClick={() => setEditorOpen(false)} className="p-1.5 text-gray-400 hover:text-gray-600">
                                <X size={15} />
                            </button>
                        </div>
                        <form onSubmit={handleFormSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="text-xs font-semibold text-gray-400 uppercase">Field Label *</label>
                                    <input
                                        type="text"
                                        value={form.label}
                                        onChange={e => setForm({ ...form, label: e.target.value })}
                                        placeholder="e.g. Passport Number"
                                        required
                                        className="w-full mt-1 px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                                    />
                                </div>
                                <div className="col-span-1">
                                    <label className="text-xs font-semibold text-gray-400 uppercase">Field Key *</label>
                                    <input
                                        type="text"
                                        value={form.key}
                                        onChange={e => setForm({ ...form, key: e.target.value })}
                                        placeholder="e.g. passport_number"
                                        required
                                        className="w-full mt-1 px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                                    />
                                </div>
                                <div className="col-span-1">
                                    <label className="text-xs font-semibold text-gray-400 uppercase">Type *</label>
                                    <select
                                        value={form.type}
                                        onChange={e => setForm({ ...form, type: e.target.value })}
                                        className="w-full mt-1 px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                                    >
                                        {FIELD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                    </select>
                                </div>

                                <div className="col-span-1">
                                    <label className="text-xs font-semibold text-gray-400 uppercase">Section Group Name</label>
                                    <input
                                        type="text"
                                        value={form.section}
                                        onChange={e => setForm({ ...form, section: e.target.value })}
                                        placeholder="e.g. Legal Documents"
                                        className="w-full mt-1 px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                                    />
                                </div>
                                <div className="col-span-1">
                                    <label className="text-xs font-semibold text-gray-400 uppercase">Width Layout</label>
                                    <select
                                        value={form.width}
                                        onChange={e => setForm({ ...form, width: e.target.value })}
                                        className="w-full mt-1 px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                                    >
                                        <option value="full">Full Width</option>
                                        <option value="half">Half Width</option>
                                        <option value="third">One-Third Width</option>
                                    </select>
                                </div>

                                <div className="col-span-2">
                                    <label className="text-xs font-semibold text-gray-400 uppercase">Placeholder / Help Text</label>
                                    <input
                                        type="text"
                                        value={form.help_text}
                                        onChange={e => setForm({ ...form, help_text: e.target.value })}
                                        placeholder="e.g. Enter details as written on legal copy"
                                        className="w-full mt-1 px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                                    />
                                </div>

                                <div className="col-span-2 flex items-center gap-6 mt-2">
                                    <label className="inline-flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={form.required}
                                            onChange={e => setForm({ ...form, required: e.target.checked })}
                                            className="rounded text-violet-500 w-4 h-4"
                                        />
                                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Mandatory / Required</span>
                                    </label>
                                    <label className="inline-flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={form.is_active}
                                            onChange={e => setForm({ ...form, is_active: e.target.checked })}
                                            className="rounded text-violet-500 w-4 h-4"
                                        />
                                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Is Active</span>
                                    </label>
                                </div>
                            </div>

                            {/* Options Array configurations */}
                            {['select', 'multi_select', 'radio', 'checkbox'].includes(form.type) && (
                                <div className="border-t border-gray-100 dark:border-gray-700/60 pt-4 space-y-3">
                                    <h4 className="text-xs font-bold text-gray-400 uppercase">Configure Select Options</h4>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="Label (e.g. Saudi)"
                                            value={optLabel}
                                            onChange={e => setOptLabel(e.target.value)}
                                            className="px-3 py-1.5 rounded-lg text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex-1"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Value (e.g. SA)"
                                            value={optValue}
                                            onChange={e => setOptValue(e.target.value)}
                                            className="px-3 py-1.5 rounded-lg text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex-1"
                                        />
                                        <button
                                            type="button"
                                            onClick={addOption}
                                            className="px-3 py-1.5 bg-violet-500 text-white rounded-lg text-xs font-bold hover:bg-violet-600 shrink-0"
                                        >
                                            Add Option
                                        </button>
                                    </div>
                                    {form.options.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {form.options.map((o, oidx) => (
                                                <span key={oidx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-400 text-xs font-medium">
                                                    {o.label} ({o.value})
                                                    <button type="button" onClick={() => removeOption(oidx)} className="text-rose-500 hover:text-rose-600">
                                                        <X size={11} />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="border-t border-gray-100 dark:border-gray-700/60 pt-4 flex justify-end gap-2 bg-gray-50/50 dark:bg-gray-800/30 -mx-6 -mb-6 px-6 py-4">
                                <button
                                    type="button"
                                    onClick={() => setEditorOpen(false)}
                                    className="px-4 py-2 border border-gray-200 dark:border-gray-700 text-gray-750 dark:text-gray-300 rounded-xl text-xs font-semibold hover:bg-gray-50 dark:hover:bg-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 bg-violet-500 text-white rounded-xl text-xs font-bold hover:bg-violet-600"
                                >
                                    Apply Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CustomFields;
