import { Outlet, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { updateBed } from "../features/beds/bedThunk";
import { bulkAllocateBeds } from "../features/beds/bedAPI";
import { updateTenantApi } from "../features/tenants/tenantAPI";
import { useToast } from "../context/ToastContext";
import { Users, Loader2, CheckCircle2 } from "lucide-react";
import Header from "../partials/Header";
import Sidebar from "../partials/Sidebar";
import BulkAllocationProgressModal from "../pages/bulkAllocation/components/BulkAllocationProgressModal";

function MainLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();
    const mainRef = useRef(null);
    const dispatch = useDispatch();
    const toast = useToast();

    const [activeJob, setActiveJob] = useState(null);
    const [progressModalOpen, setProgressModalOpen] = useState(false);
    const executingJobIdRef = useRef(null);

    useEffect(() => {
        if (mainRef.current) {
            mainRef.current.scrollTop = 0;
        }
    }, [location.pathname]);

    // Check localStorage for active allocation job and listen to changes
    useEffect(() => {
        const checkJob = () => {
            const stored = localStorage.getItem('active_allocation_job');
            if (stored) {
                try {
                    const parsed = JSON.parse(stored);
                    if (parsed && (parsed.status === 'Processing' || parsed.status === 'Pending' || parsed.status === 'Failed' || parsed.status === 'Completed')) {
                        setActiveJob(parsed);
                    }
                } catch (e) {
                    console.error("Failed to parse stored active allocation job:", e);
                }
            } else {
                setActiveJob(null);
            }
        };

        window.addEventListener('active_allocation_job_changed', checkJob);
        checkJob(); // Initial check on mount
        
        return () => {
            window.removeEventListener('active_allocation_job_changed', checkJob);
        };
    }, []);

    // Background allocation processing loop (replaces client-side queue with transactional backend call)
    useEffect(() => {
        if (!activeJob || activeJob.status !== 'Processing') return;
        if (executingJobIdRef.current === activeJob.id) return;
        executingJobIdRef.current = activeJob.id;

        const runAllocation = async () => {
            const { assignments, assignmentDate } = activeJob;
            const targetCompanyId = activeJob.selectedCompany?.id || activeJob.selectedCompany?._id;

            try {
                // Call backend API transactionally
                await bulkAllocateBeds({
                    assignments: assignments.map(a => ({
                        tenantId: a.tenantId,
                        bedId: a.bedId,
                        roomId: a.roomId,
                        bedNumber: a.bedNumber
                    })),
                    assignmentDate,
                    targetCompanyId
                });

                // Update job status to completed
                const completedJob = {
                    ...activeJob,
                    processed: assignments.length,
                    status: 'Completed'
                };
                localStorage.setItem('active_allocation_job', JSON.stringify(completedJob));
                setActiveJob(completedJob);
                window.dispatchEvent(new Event('active_allocation_job_changed'));
                toast.success('Bulk room allocation completed successfully!');
                window.dispatchEvent(new Event('bulk_allocation_completed'));

                setTimeout(() => {
                    localStorage.removeItem('active_allocation_job');
                    window.dispatchEvent(new Event('active_allocation_job_changed'));
                    setProgressModalOpen(false);
                    setActiveJob(null);
                    executingJobIdRef.current = null;
                }, 2000);
            } catch (err) {
                console.error("Bulk allocation transaction failed:", err);
                const failedJob = {
                    ...activeJob,
                    status: 'Failed',
                    processed: 0,
                    errorMessage: err?.response?.data?.message || err?.message || 'Failed to complete bulk allocation'
                };
                localStorage.setItem('active_allocation_job', JSON.stringify(failedJob));
                setActiveJob(failedJob);
                window.dispatchEvent(new Event('active_allocation_job_changed'));
                toast.error(`Allocation failed: ${failedJob.errorMessage}`);
                executingJobIdRef.current = null;
            }
        };

        runAllocation();
    }, [activeJob, dispatch, toast]);

    return (
        <div className="flex h-screen w-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
            {/* Sidebar */}
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            {/* Main content */}
            <div className="flex flex-col flex-1 w-full lg:w-auto min-w-0">
                {/* Header */}
                <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

                {/* Main content area */}
                <main ref={mainRef} className="flex-1 overflow-y-auto overflow-x-hidden w-full min-w-0">
                    <Outlet />
                </main>
            </div>

            {/* Global Bulk Allocation Progress Modal */}
            <BulkAllocationProgressModal
                isOpen={progressModalOpen}
                onClose={() => setProgressModalOpen(false)}
                activeJob={activeJob}
                setActiveJob={setActiveJob}
            />

            {/* Floating Background Progress Widget */}
            {activeJob && !progressModalOpen && (
                <div 
                    onClick={() => setProgressModalOpen(true)}
                    className="fixed bottom-6 right-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md border border-violet-150/40 dark:border-violet-700/40 rounded-2xl p-4.5 shadow-2xl flex items-center gap-4.5 z-50 animate-fade-in-up border-l-4 border-l-violet-600 max-w-sm cursor-pointer hover:shadow-violet-500/10 hover:-translate-y-0.5 transition-all duration-300"
                >
                    <div className="flex flex-col min-w-0 flex-1">
                        <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Allocation Status</span>
                        <strong className="text-sm text-gray-800 dark:text-gray-200 truncate block mt-0.5 font-bold">
                            {activeJob.selectedCompany?.company_name || activeJob.selectedCompany?.name || 'Owner Rooms'}
                        </strong>
                        <div className="flex items-center justify-between gap-6 mt-2">
                            <span className="text-xs text-violet-600 dark:text-violet-400 font-bold flex items-center gap-1.5">
                                {activeJob.status === 'Processing' ? (
                                    <>
                                        <Loader2 size={12} className="animate-spin" />
                                        Allocating...
                                    </>
                                ) : activeJob.status === 'Completed' ? (
                                    <>
                                        <CheckCircle2 size={12} className="text-emerald-500 animate-bounce" />
                                        Completed
                                    </>
                                ) : (
                                    activeJob.status
                                )}
                            </span>
                            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                                {Math.round((activeJob.processed / activeJob.total) * 100)}% ({activeJob.processed}/{activeJob.total})
                            </span>
                        </div>
                        {/* Miniature progress bar in widget */}
                        <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mt-2">
                            <div 
                                className={`h-full rounded-full ${
                                    activeJob.status === 'Failed' 
                                        ? 'bg-rose-500' 
                                        : activeJob.status === 'Completed' 
                                        ? 'bg-emerald-500' 
                                        : 'bg-violet-500 animate-pulse'
                                }`} 
                                style={{ width: `${Math.min(Math.round((activeJob.processed / activeJob.total) * 100), 100)}%` }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MainLayout;
