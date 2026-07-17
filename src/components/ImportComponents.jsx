import { UploadCloud, CheckCircle2, AlertTriangle, XCircle, FileSpreadsheet, Play, Download } from 'lucide-react';
import { downloadImportTemplateUrl } from '../features/tenantImport/tenantImportAPI';

export function ImportStatusBadge({ status }) {
    const configs = {
        'Uploaded': { bg: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400' },
        'Validating': { bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400 animate-pulse' },
        'Validation Failed': { bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400' },
        'Ready For Import': { bg: 'bg-indigo-50 dark:bg-indigo-500/10', text: 'text-indigo-600 dark:text-indigo-400' },
        'Importing': { bg: 'bg-purple-50 dark:bg-purple-500/10', text: 'text-purple-600 dark:text-purple-400 animate-pulse' },
        'Completed': { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400' },
        'Partially Completed': { bg: 'bg-teal-50 dark:bg-teal-500/10', text: 'text-teal-600 dark:text-teal-400' },
        'Failed': { bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400' },
        'Cancelled': { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-500 dark:text-gray-400' },
    };

    const c = configs[status] || { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-500' };

    return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
            {status}
        </span>
    );
}

export function SummaryStatCards({ summary }) {
    const stats = [
        { label: 'Total Rows', value: summary.total_rows ?? 0, color: 'text-gray-800 dark:text-white', bg: 'bg-gray-50 dark:bg-gray-700/50' },
        { label: 'Valid Rows', value: summary.valid_rows ?? 0, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50/50 dark:bg-emerald-500/5' },
        { label: 'Warning Rows', value: summary.warning_rows ?? 0, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50/50 dark:bg-amber-500/5' },
        { label: 'Error Rows', value: summary.invalid_rows ?? summary.failed_rows ?? 0, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50/50 dark:bg-rose-500/5' },
        { label: 'Duplicate Rows', value: summary.duplicate_rows ?? 0, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50/50 dark:bg-violet-500/5' },
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {stats.map((s, idx) => (
                <div key={idx} className={`${s.bg} border border-gray-100 dark:border-gray-700/40 rounded-2xl p-4 shadow-xs`}>
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">{s.label}</div>
                    <div className={`text-2xl font-black mt-1 ${s.color}`}>{s.value}</div>
                </div>
            ))}
        </div>
    );
}

export function FileUploadArea({ file, setFile, error, acceptedTypes = '.xlsx,.csv' }) {
    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile) {
            setFile(droppedFile);
        }
    };

    const handleFileChange = (e) => {
        const selected = e.target.files?.[0];
        if (selected) {
            setFile(selected);
        }
    };

    return (
        <div className="flex flex-col gap-3">
            <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-violet-400 dark:hover:border-violet-500/60 rounded-2xl p-8 bg-white dark:bg-gray-800 transition-all flex flex-col items-center justify-center text-center cursor-pointer group relative"
            >
                <input
                    type="file"
                    accept={acceptedTypes}
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-500 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <UploadCloud size={24} />
                </div>
                {file ? (
                    <div>
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-1.5 justify-center">
                            <FileSpreadsheet size={15} className="text-emerald-500" />
                            {file.name}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">{(file.size / 1024).toFixed(1)} KB — Click or drag to replace</p>
                    </div>
                ) : (
                    <div>
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">Click to upload or drag & drop</p>
                        <p className="text-xs text-gray-400 mt-1">Excel (.xlsx) or CSV files up to 10MB</p>
                    </div>
                )}
            </div>
            {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-xs font-semibold">
                    <XCircle size={14} className="shrink-0" />
                    {error}
                </div>
            )}
        </div>
    );
}

export function RowErrorRenderer({ errors, warnings }) {
    if ((!errors || errors.length === 0) && (!warnings || warnings.length === 0)) {
        return (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-md">
                <CheckCircle2 size={11} /> Ready
            </span>
        );
    }

    return (
        <div className="flex flex-col gap-1 max-w-xs">
            {errors && errors.map((err, idx) => (
                <span key={`err-${idx}`} className="inline-flex items-center gap-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium bg-rose-50 dark:bg-rose-500/5 px-2 py-0.5 rounded border border-rose-200/30">
                    <XCircle size={10} className="shrink-0" /> {err}
                </span>
            ))}
            {warnings && warnings.map((warn, idx) => (
                <span key={`warn-${idx}`} className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium bg-amber-50 dark:bg-amber-500/5 px-2 py-0.5 rounded border border-amber-200/30">
                    <AlertTriangle size={10} className="shrink-0" /> {warn}
                </span>
            ))}
        </div>
    );
}

export function TemplateDownloadCard() {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                    <FileSpreadsheet size={20} />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">Download Data Schema Template</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Use our pre-configured Excel template containing employee headers for validation accuracy.</p>
                </div>
            </div>
            <a
                href={downloadImportTemplateUrl()}
                download
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow-md shadow-emerald-500/10 shrink-0 self-start md:self-auto"
            >
                <Download size={14} /> Download Excel Template
            </a>
        </div>
    );
}
