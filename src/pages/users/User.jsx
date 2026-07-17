import SearchForm from '../../partials/actions/SearchForm';
import UsersTilesCard from '../../partials/community/UsersTilesCard';
import PaginationNumeric from '../../components/PaginationNumeric';
import { useState } from 'react';

import Image01 from '../../images/user-64-01.jpg';
import Image02 from '../../images/user-64-02.jpg';
import Image03 from '../../images/user-64-03.jpg';
import Image04 from '../../images/user-64-04.jpg';
import Image05 from '../../images/user-64-05.jpg';
import Image06 from '../../images/user-64-06.jpg';
import Image07 from '../../images/user-64-07.jpg';
import Image08 from '../../images/user-64-08.jpg';
import Image09 from '../../images/user-64-09.jpg';
import Image10 from '../../images/user-64-10.jpg';
import Image11 from '../../images/user-64-11.jpg';
import Image12 from '../../images/user-64-12.jpg';


import ModalBasic from '../../components/ModalBasic';

function UsersTiles() {

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const handleViewMore = (user) => {
        setSelectedUser(user);
        setModalOpen(true);
    };

    const items = [
        { id: 0, full_name: 'Aisha Khan', email: 'aisha.khan@demo.com', business_name: 'Khan Textiles', city: 'Riyadh, Saudi Arabia', status: 1, image: Image01, link: '#0' },
        { id: 1, full_name: 'Mohammad Al-Fahad', email: 'm.alfahad@demo.com', business_name: 'Al-Fahad Logistics', city: 'Jeddah, Saudi Arabia', status: 1, image: Image02, link: '#0' },
        { id: 2, full_name: 'Fatimah Noor', email: 'fatimah.noor@demo.com', business_name: 'Noor Events', city: 'Dubai, UAE', status: 2, image: Image03, link: '#0' },
        { id: 3, full_name: 'Hussain Al-Mansoori', email: 'h.mansoori@demo.com', business_name: 'Mansoori Trading', city: 'Dubai, UAE', status: 1, image: Image04, link: '#0' },
        { id: 4, full_name: 'Saeed Al-Harbi', email: 'saeed.harbi@demo.com', business_name: 'Al-Harbi Contracting', city: 'Riyadh, Saudi Arabia', status: 1, image: Image05, link: '#0' },
        { id: 5, full_name: 'Lina Abdullah', email: 'lina.abdullah@demo.com', business_name: 'Abdullah Interiors', city: 'Kuwait City, Kuwait', status: 1, image: Image06, link: '#0' },
        { id: 6, full_name: 'Arif Siddiqui', email: 'arif.siddiqui@demo.com', business_name: 'Siddiqui Imports', city: 'Dammam, Saudi Arabia', status: 1, image: Image07, link: '#0' },
        { id: 7, full_name: 'Leila Rahman', email: 'leila.rahman@demo.com', business_name: 'Rahman Media', city: 'Dubai, UAE', status: 2, image: Image08, link: '#0' },
        { id: 8, full_name: 'Min-Jae Park', email: 'minjae.park@demo.com', business_name: 'Park Technologies', city: 'Kuwait City, Kuwait', status: 1, image: Image09, link: '#0' },
        { id: 9, full_name: 'Zainab Al-Rashid', email: 'zainab.rashid@demo.com', business_name: 'Al-Rashid Textiles', city: 'Jeddah, Saudi Arabia', status: 3, image: Image10, link: '#0' },
        { id: 10, full_name: 'Sora Kim', email: 'sora.kim@demo.com', business_name: 'Kim Trading', city: 'Dubai, UAE', status: 1, image: Image11, link: '#0' },
        { id: 11, full_name: 'Omar Al-Kuwaiti', email: 'omar.alkuwaiti@demo.com', business_name: 'Al-Kuwaiti Holdings', city: 'Kuwait City, Kuwait', status: 1, image: Image12, link: '#0' },
    ];


    return (
        <div className="min-h-screen w-full font-sans transition-colors duration-200">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">

                <main className="grow">

                    <div className="w-full mx-auto">

                        {/* Page header */}
                        <div className="sm:flex sm:justify-between sm:items-center mb-8">

                            {/* Left: Title */}
                            <div className="mb-4 sm:mb-0">
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Clients</h1>
                            </div>

                            {/* Right: Actions */}
                            <div className="grid grid-flow-col sm:auto-cols-max justify-start sm:justify-end gap-2">
                                {/* Search form */}
                                <SearchForm />
                                {/* Add member button */}
                                <button className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white">
                                    <svg className="fill-current shrink-0 xs:hidden" width="16" height="16" viewBox="0 0 16 16">
                                        <path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z" />
                                    </svg>
                                    <span className="max-xs:sr-only">Add Client</span>
                                </button>
                            </div>

                        </div>

                        {/* Cards */}
                        <div className="grid grid-cols-12 gap-6">
                            {
                                items.map(item => {
                                    return (
                                        <UsersTilesCard
                                            key={item.id}
                                            id={item.id}
                                            full_name={item.full_name}
                                            image={item.image}
                                            link={item.link}
                                            email={item.email}
                                            business_name={item.business_name}
                                            city={item.city}
                                            status={item.status}
                                        />
                                    )
                                })
                            }
                        </div>

                        {/* Pagination */}
                        <div className="mt-8">
                            <PaginationNumeric />
                        </div>

                    </div>
                </main>

                {/* User Details Modal */}
                <ModalBasic id="user-modal" modalOpen={modalOpen} setModalOpen={setModalOpen} title="Client Details">
                    {selectedUser && (
                        <div className="px-5 py-4">
                            <div className="space-y-3">
                                <div>
                                    <div className="text-sm text-gray-500 font-medium">Full Name</div>
                                    <div className="text-gray-800 dark:text-gray-100">{selectedUser.full_name}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500 font-medium">Business Name</div>
                                    <div className="text-gray-800 dark:text-gray-100">{selectedUser.business_name}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500 font-medium">Email</div>
                                    <div className="text-gray-800 dark:text-gray-100">{selectedUser.email}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500 font-medium">Phone</div>
                                    <div className="text-gray-800 dark:text-gray-100">{selectedUser.phone}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500 font-medium">Address</div>
                                    <div className="text-gray-800 dark:text-gray-100">{selectedUser.business_address}, {selectedUser.city}, {selectedUser.country}</div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <div className="text-sm text-gray-500 font-medium">Status</div>
                                        <div className="text-gray-800 dark:text-gray-100">
                                            {selectedUser.status === 1 ? 'Active' :
                                                selectedUser.status === 2 ? 'Pending' :
                                                    selectedUser.status === 3 ? 'Blocked' : 'Deleted'}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500 font-medium">Role ID</div>
                                        <div className="text-gray-800 dark:text-gray-100">{selectedUser.role_id}</div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <div className="text-sm text-gray-500 font-medium">Subscription</div>
                                        <div className="text-gray-800 dark:text-gray-100">{selectedUser.subscription_start} - {selectedUser.subscription_end}</div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500 font-medium">Package Rate</div>
                                        <div className="text-gray-800 dark:text-gray-100">{selectedUser.package_rate} {selectedUser.currency_code}</div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-xs">
                                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">Users: {selectedUser.no_user}</div>
                                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">Camps: {selectedUser.no_camp}</div>
                                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">Coord: {selectedUser.no_cordinator}</div>
                                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">POS: {selectedUser.no_pos}</div>
                                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">Kiosk: {selectedUser.no_kiosk}</div>
                                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">Acc: {selectedUser.no_accountant}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500 font-medium">Management Features</div>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {selectedUser.is_mess_management === 1 && <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-xs">Mess</span>}
                                        {selectedUser.is_water_management === 1 && <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-xs">Water</span>}
                                        {selectedUser.is_internet_management === 1 && <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-xs">Internet</span>}
                                        {selectedUser.is_investor_management === 1 && <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-xs">Investor</span>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    {/* Modal footer */}
                    <div className="px-5 py-4 border-t border-gray-200 dark:border-gray-700/60">
                        <div className="flex flex-wrap justify-end space-x-2">
                            <button className="btn-sm border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 text-gray-800 dark:text-gray-300" onClick={() => setModalOpen(false)}>Close</button>
                        </div>
                    </div>
                </ModalBasic>

            </div>
        </div>
    );
}

export default UsersTiles;
