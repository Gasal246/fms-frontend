import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCompanies, getCompanyRooms } from '../../features/companies/companyThunk';
import { getContracts } from '../../features/contracts/contractThunk';
import CompanyRoomsView from './components/CompanyRoomsView';
import CompanyRoomsAssignView from './components/CompanyRoomsAssignView';
import DropdownClassic from '../../components/DropdownClassic';
import { Building2, RefreshCw } from 'lucide-react';

import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';

function ClientCompanyRooms() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { companies, companyRoomsStatus } = useSelector(s => s.companies);
    const { contracts, status: contractsStatus } = useSelector(s => s.contracts);

    const location = useLocation();
    const routerState = location.state || {};

    const selectedCompanyId = routerState.company_id || searchParams.get('company_id') || '';
    const selectedContractId = routerState.contract_id || searchParams.get('contract_id') || '';
    const assignMode = routerState.assign_mode || searchParams.get('assign_mode') === 'true';
    const unassignMode = routerState.unassign_mode || searchParams.get('unassign_mode') === 'true';
    const roomCount = routerState.room_count || searchParams.get('room_count') || '0';

    const setSelectedCompanyId = (id) => {
        if (id) {
            setSearchParams({ company_id: id, contract_id: '' });
        } else {
            setSearchParams({});
        }
    };

    const setSelectedContractId = (id) => {
        const current = Object.fromEntries(searchParams.entries());
        if (id) {
            setSearchParams({ ...current, contract_id: id });
        } else {
            const newParams = { ...current };
            delete newParams.contract_id;
            setSearchParams(newParams);
        }
    };

    useEffect(() => {
        dispatch(getCompanies({ limit: 1000 }));

        // Disable scrolling on the main page wrapper
        const mainEl = document.querySelector('main');
        if (mainEl) {
            mainEl.style.overflowY = 'hidden';
        }
        return () => {
            if (mainEl) {
                mainEl.style.overflowY = 'auto';
            }
        };
    }, [dispatch]);

    useEffect(() => {
        if (selectedCompanyId) {
            dispatch(getContracts({ company_id: selectedCompanyId, limit: 1000 }));
        }
    }, [dispatch, selectedCompanyId]);

    const handleRefresh = () => {
        navigate('/client/companies/rooms', { replace: true, state: {} });
        dispatch(getCompanies({ limit: 1000 }));
    };

    const isRefreshing = companyRoomsStatus === 'loading' || contractsStatus === 'loading';

    const selectedCompany = companies.find(c => (c.id || c._id) === selectedCompanyId);

    return (
        <div className="h-[calc(100vh-80px)] flex flex-col dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 overflow-hidden">
            <div className="flex-1 flex flex-col min-h-0 max-w-[1920px] w-full mx-auto p-6 md:p-8">
                <div className="mb-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                            <Building2 size={20} className="text-violet-500" />
                        </div>
                        Company Rooms
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-13">View allocated rooms grouped by contracts</p>
                </div>

                {!assignMode && (
                    <div className="mb-6 bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 flex flex-col md:flex-row gap-5 items-end">
                        <div className="flex-1 w-full">
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Select Company</label>
                            <DropdownClassic
                                options={[
                                    { id: '', value: '-- Select a company --' },
                                    ...companies.map(c => ({ id: c.id || c._id, value: c.name }))
                                ]}
                                selected={selectedCompanyId}
                                setSelected={setSelectedCompanyId}
                                hasSearch={true}
                            />
                        </div>
                        {selectedCompanyId && (
                            <div className="flex-1 w-full">
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Select Contract</label>
                                <DropdownClassic
                                    options={[
                                        { id: '', value: 'All Contracts' },
                                        ...contracts.map(c => ({ id: c.id || c._id, value: c.contract_name || c.name }))
                                    ]}
                                    selected={selectedContractId}
                                    setSelected={setSelectedContractId}
                                    hasSearch={true}
                                />
                            </div>
                        )}
                        <button
                            onClick={handleRefresh}
                            className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors shrink-0 self-stretch md:self-end h-[38px] md:h-auto"
                        >
                            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                            Refresh
                        </button>
                    </div>
                )}

                {selectedCompany ? (
                    <div className="flex-1 min-h-0 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden flex flex-col">
                        {assignMode ? (
                            <CompanyRoomsAssignView
                                company={selectedCompany}
                                contractId={selectedContractId}
                                roomCount={roomCount}
                                unassignMode={unassignMode}
                            />
                        ) : (
                            <CompanyRoomsView company={selectedCompany} contractId={selectedContractId} />
                        )}
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center py-24 text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50">
                        <Building2 size={40} className="mb-3 opacity-40" />
                        <p className="text-base font-medium">No company selected</p>
                        <p className="text-sm mt-1">Select a company to manage its rooms</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ClientCompanyRooms;
