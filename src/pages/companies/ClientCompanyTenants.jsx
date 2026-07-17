import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCompanies } from '../../features/companies/companyThunk';
import CompanyTenantsView from './components/CompanyTenantsView';
import DropdownClassic from '../../components/DropdownClassic';
import { Users } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

function ClientCompanyTenants() {
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();
    const { companies, status } = useSelector(s => s.companies);
    
    const selectedCompanyId = searchParams.get('company_id') || '';

    const setSelectedCompanyId = (id) => {
        if (id) {
            setSearchParams({ company_id: id });
        } else {
            setSearchParams({});
        }
    };

    useEffect(() => {
        dispatch(getCompanies({ limit: 1000 }));
    }, [dispatch]);

    const selectedCompany = companies.find(c => (c.id || c._id) === selectedCompanyId);

    return (
        <div className="h-full flex flex-col min-h-0 dark:bg-gray-900 text-black dark:text-white transition-colors duration-200">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8 flex flex-col flex-1 w-full min-h-0">
                <div className="mb-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                            <Users size={20} className="text-violet-500" />
                        </div>
                        Company Tenants
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-13"></p>
                </div>

                <div className="mb-6 bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50">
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

                {selectedCompany ? (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 overflow-hidden flex flex-col flex-1 min-h-0">
                        <CompanyTenantsView company={selectedCompany} onClose={() => setSelectedCompanyId('')} />
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-24 text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50">
                        <Users size={40} className="mb-3 opacity-40" />
                        <p className="text-base font-medium">No company selected</p>
                        <p className="text-sm mt-1">Select a company to manage its tenants</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ClientCompanyTenants;
