import { Building2, Pencil, Trash2, CheckCircle2, XCircle, Eye, Users, BedDouble } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function CompanyTable({ companies, loading, onEdit, onDelete }) {
    const navigate = useNavigate();
    if (loading && companies.length === 0) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!loading && companies.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-24 text-gray-400 dark:text-gray-500">
                <Building2 size={40} className="mb-3 opacity-40" />
                <p className="text-base font-medium">No companies found</p>
                <p className="text-sm mt-1">Add a company to get started</p>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-100 dark:border-gray-700/50">
                            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Company</th>
                            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Contact</th>
                            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Code</th>
                            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">City</th>
                            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Employees</th>
                            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {companies.map((company, i) => (
                            <tr
                                key={company.id}
                                className={`border-b border-gray-50 dark:border-gray-700/30 transition-colors hover:bg-gray-50/50 dark:hover:bg-gray-700/20 ${i === companies.length - 1 ? 'border-b-0' : ''}`}
                            >
                                {/* Company Name + Alias */}
                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-violet-500/10 flex items-center justify-center shrink-0">
                                            <Building2 size={15} className="text-violet-500" />
                                        </div>
                                        <div>
                                            <button
                                                onClick={() => navigate(`/client/companies/${company.id}`)}
                                                className="font-semibold text-gray-800 dark:text-gray-100 text-sm hover:text-violet-600 dark:hover:text-violet-400 transition-colors text-left"
                                            >
                                                {company.name}
                                            </button>
                                            {company.alias && (
                                                <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{company.alias}</div>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                {/* Contact */}
                                <td className="px-5 py-4">
                                    <div className="text-gray-700 dark:text-gray-300 text-sm">{company.contactPerson || '—'}</div>
                                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{company.email}</div>
                                    {company.phone && <div className="text-xs text-gray-400 dark:text-gray-500">{company.phone}</div>}
                                </td>
                                {/* Code */}
                                <td className="px-5 py-4">
                                    {company.code ? (
                                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-mono font-medium">
                                            {company.code}
                                        </span>
                                    ) : '—'}
                                </td>
                                {/* City */}
                                <td className="px-5 py-4 text-gray-600 dark:text-gray-300 text-sm">{company.city || '—'}</td>
                                {/* Employees */}
                                <td className="px-5 py-4 text-gray-600 dark:text-gray-300 text-sm">{company.employeeCount || '—'}</td>
                                {/* Status */}
                                <td className="px-5 py-4">
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                        company.status === 'Active' || company.status === 1 || company.status === '1' || company.status === true
                                            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                                    }`}>
                                        {company.status}
                                    </span>
                                </td>
                                {/* Actions */}
                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            id={`view-company-${company.id}`}
                                            onClick={() => navigate(`/client/companies/${company.id}`)}
                                            title="View Details"
                                            className="p-1.5 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-500/10 text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                                        >
                                            <Eye size={14} />
                                        </button>
                                        <button
                                            id={`manage-tenants-${company.id}`}
                                            onClick={() => navigate(`/client/companies/tenants?company_id=${company.id}`)}
                                            title="Manage Tenants"
                                            className="p-1.5 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-500/10 text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                                        >
                                            <Users size={14} />
                                        </button>
                                        <button
                                            id={`manage-rooms-${company.id}`}
                                            onClick={() => navigate(`/client/companies/rooms?company_id=${company.id}`)}
                                            title="Manage Rooms"
                                            className="p-1.5 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-500/10 text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                                        >
                                            <BedDouble size={14} />
                                        </button>
                                        <button
                                            id={`edit-company-${company.id}`}
                                            onClick={() => onEdit(company)}
                                            title="Edit Company"
                                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                        <button
                                            id={`delete-company-${company.id}`}
                                            onClick={() => onDelete(company)}
                                            title="Delete Company"
                                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default CompanyTable;
