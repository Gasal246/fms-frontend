import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadImportFile, fetchImportJobs, downloadImportErrorsUrl } from '../../features/tenantImport/tenantImportAPI';
import { FileUploadArea, TemplateDownloadCard, ImportStatusBadge } from '../../components/ImportComponents';
import { useToast } from '../../context/ToastContext';
import {
    FileSpreadsheet, ArrowRight, Settings, UploadCloud,
    Download, RefreshCw, Eye, AlertCircle, Loader2, Calendar
} from 'lucide-react';

const IMPORT_MODES = [
    { value: 'CREATE_ONLY', label: 'Create Only', desc: 'Only create new tenant profiles. Fails if employee already exists.' },
    { value: 'UPSERT', label: 'Upsert (Create & Update)', desc: 'Create new records and update existing records matching Employee ID.' },
    { value: 'UPDATE_ONLY', label: 'Update Only', desc: 'Only update details for existing records matching Employee ID.' }
];

const DUPLICATE_STRATEGIES = [
    { value: 'SKIP_DUPLICATES', label: 'Skip Duplicates', desc: 'Skip rows if duplicate employee identifiers are detected.' },
    { value: 'UPDATE_DUPLICATES', label: 'Update Duplicates', desc: 'Overwrites existing details with the uploaded file values.' },
    { value: 'FAIL_ON_DUPLICATES', label: 'Fail on Duplicates', desc: 'Fails validation if duplicate employee records are found.' }
];



function TenantImportWizard() {
    const navigate = useNavigate();
    const toast = useToast();

    // Configuration States
    const [importMode, setImportMode] = useState('CREATE_ONLY');
    const [duplicateStrategy, setDuplicateStrategy] = useState('SKIP_DUPLICATES');

    // File Upload States
    const [file, setFile] = useState(null);
    const [validationError, setValidationError] = useState('');
    const [validating, setValidating] = useState(false);

    // History States
    const [jobs, setJobs] = useState([]);
    const [jobsLoading, setJobsLoading] = useState(true);

    const loadJobsHistory = async () => {
        setJobsLoading(true);
        try {
            const data = await fetchImportJobs({ page: 1, limit: 10 });
            setJobs(data?.jobs || data?.items || data?.data || []);
        } catch (e) {
            console.error('Failed to load history:', e);
        } finally {
            setJobsLoading(false);
        }
    };

    useEffect(() => {
        loadJobsHistory();
    }, []);

    const handleUploadAndValidate = async (e) => {
        e.preventDefault();
        if (!file) {
            setValidationError('Please select a file first.');
            return;
        }
        setValidationError('');
        setValidating(true);

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('importMode', importMode);
            formData.append('duplicateStrategy', duplicateStrategy);

            const job = await uploadImportFile(formData);
            toast.success('File uploaded and validation started successfully');
            
            // Redirect to preview page
            const jobId = job.id || job._id;
            navigate(`/client/tenants/import/${jobId}/preview`);
        } catch (err) {
            const msg = err.response?.data?.message || err.message || 'File upload failed. Ensure the format matches.';
            setValidationError(msg);
            toast.error(msg);
        } finally {
            setValidating(false);
        }
    };

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white p-6 md:p-8">
            <div className="max-w-5xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-500">
                        <FileSpreadsheet size={20} />
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">Tenant Bulk Import</h1>
                        <p className="text-sm text-gray-500 mt-0.5">Upload Excel sheet to onboard or update hundreds of tenants in bulk.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Setup Configurations Panel */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Mode Selectors */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-sm space-y-5">
                            <div>
                                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                                    <Settings size={15} className="text-violet-500" />
                                    1. Configuration Setup
                                </h3>
                                <div className="space-y-4">
                                    {/* Import Mode */}
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Import Mode</label>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1.5">
                                            {IMPORT_MODES.map(mode => (
                                                <button
                                                    key={mode.value}
                                                    type="button"
                                                    onClick={() => setImportMode(mode.value)}
                                                    className={`p-3 text-left rounded-xl border text-xs font-semibold transition-all ${importMode === mode.value
                                                        ? 'border-violet-500 bg-violet-50/50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400'
                                                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                                    }`}
                                                >
                                                    {mode.label}
                                                    <span className="block font-normal text-[10px] text-gray-400 mt-1">{mode.desc}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Duplicate Strategy */}
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Duplicate Handling Strategy</label>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1.5">
                                            {DUPLICATE_STRATEGIES.map(mode => (
                                                <button
                                                    key={mode.value}
                                                    type="button"
                                                    onClick={() => setDuplicateStrategy(mode.value)}
                                                    className={`p-3 text-left rounded-xl border text-xs font-semibold transition-all ${duplicateStrategy === mode.value
                                                        ? 'border-violet-500 bg-violet-50/50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400'
                                                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                                    }`}
                                                >
                                                    {mode.label}
                                                    <span className="block font-normal text-[10px] text-gray-400 mt-1">{mode.desc}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Excel Template Card */}
                        <TemplateDownloadCard />
                    </div>

                    {/* File Upload Panel */}
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 p-6 shadow-sm flex flex-col gap-4">
                            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                                <UploadCloud size={15} className="text-violet-500" />
                                2. Upload Excel / CSV
                            </h3>
                            <FileUploadArea file={file} setFile={setFile} error={validationError} />
                            <button
                                onClick={handleUploadAndValidate}
                                disabled={validating || !file}
                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01]"
                            >
                                {validating ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" /> Validating File…
                                    </>
                                ) : (
                                    <>
                                        Upload & Validate <ArrowRight size={15} />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* History list */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm overflow-hidden mt-8">
                    <div className="p-5 border-b border-gray-100 dark:border-gray-700/60 flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-800 dark:text-gray-100">Import History</span>
                        <button onClick={loadJobsHistory} className="text-gray-400 hover:text-violet-500">
                            <RefreshCw size={14} className={jobsLoading ? 'animate-spin' : ''} />
                        </button>
                    </div>

                    {jobsLoading && jobs.length === 0 ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 size={24} className="animate-spin text-violet-500" />
                        </div>
                    ) : jobs.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-12">No previous bulk import jobs run.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-700/40">
                                    <tr>
                                        <th className="px-5 py-3 text-gray-500 uppercase">File Name</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Uploaded At</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Status</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Total Rows</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Success / Failures</th>
                                        <th className="px-5 py-3 text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {jobs.map(job => (
                                        <tr key={job._id || job.id} className="border-b border-gray-50 dark:border-gray-700/20">
                                            <td className="px-5 py-3 font-semibold text-gray-800 dark:text-gray-200 max-w-xs truncate">{job.file_name}</td>
                                            <td className="px-5 py-3 text-gray-600 dark:text-gray-400">
                                                {new Date(job.createdAt).toLocaleString()}
                                            </td>
                                            <td className="px-5 py-3">
                                                <ImportStatusBadge status={job.status} />
                                            </td>
                                            <td className="px-5 py-3 text-gray-650 dark:text-gray-350">{job.total_rows}</td>
                                            <td className="px-5 py-3 text-gray-650 dark:text-gray-350">
                                                <span className="text-emerald-600 dark:text-emerald-400 font-bold">{job.imported_rows ?? 0}</span> / <span className="text-rose-500 font-bold">{job.failed_rows ?? 0}</span>
                                            </td>
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => navigate(`/client/tenants/import/${job.id || job._id}/preview`)}
                                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                                                    >
                                                        <Eye size={12} /> View
                                                    </button>
                                                    {job.failed_rows > 0 && (
                                                        <a
                                                            href={downloadImportErrorsUrl(job.id || job._id)}
                                                            download
                                                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500 hover:underline"
                                                        >
                                                            <Download size={12} /> Errors
                                                        </a>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default TenantImportWizard;
