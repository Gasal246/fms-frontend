import React, { useState, useEffect } from 'react';
import Zones from './ZonesTableItem';

function ZonesTable({
    selectedItems,
    zones = [],
    onView // function(zone) called when view action clicked
}) {

    // Client mapping
    const clientNames = {
        "65f1client001": "Client A",
        "65f1client002": "Client B",
        "65f1client003": "Client C",
    };

    const [selectAll, setSelectAll] = useState(false);
    const [isCheck, setIsCheck] = useState([]);

    const handleSelectAll = () => {
        setSelectAll(!selectAll);
        setIsCheck(zones.map(li => li.id));
        if (selectAll) {
            setIsCheck([]);
        }
    };

    const handleClick = e => {
        const { id, checked } = e.target;
        setSelectAll(false);
        setIsCheck([...isCheck, id]);
        if (!checked) {
            setIsCheck(isCheck.filter(item => item !== id));
        }
    };

    useEffect(() => {
        selectedItems(isCheck);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCheck]);

    return (
        <div className="bg-white dark:bg-slate-800 shadow-sm rounded-xl relative">
            <header className="px-5 py-4 border-b border-gray-200 dark:border-slate-700">
                <h2 className="font-semibold text-gray-900 dark:text-gray-50">Zones <span className="text-gray-500 dark:text-gray-400 font-medium">{zones.length}</span></h2>
            </header>
            <div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="table-auto w-full text-gray-900 dark:text-gray-200">
                        <thead className="text-xs font-semibold uppercase text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-slate-700/50 border-y border-gray-200 dark:border-slate-600">
                            <tr className="align-middle">
                                <th className="px-2 first:pl-5 last:pr-5 py-4 whitespace-nowrap w-px">
                                    <div className="flex items-center justify-center">
                                        <label className="inline-flex">
                                            <span className="sr-only">Select all</span>
                                            <input
                                                className="form-checkbox"
                                                type="checkbox"
                                                checked={selectAll}
                                                onChange={handleSelectAll}
                                            />
                                        </label>
                                    </div>
                                </th>
                                <th className="px-2 first:pl-5 last:pr-5 py-3 whitespace-nowrap">
                                    <div className="font-semibold text-left">Zone Name</div>
                                </th>
                                <th className="px-2 first:pl-5 last:pr-5 py-3 whitespace-nowrap">
                                    <div className="font-semibold text-left">Client Name</div>
                                </th>
                                <th className="px-2 first:pl-5 last:pr-5 py-3 whitespace-nowrap">
                                    <div className="font-semibold text-left">Buildings</div>
                                </th>
                                <th className="px-2 first:pl-5 last:pr-5 py-3 whitespace-nowrap">
                                    <div className="font-semibold text-left">Status</div>
                                </th>
                                <th className="px-2 first:pl-5 last:pr-5 py-3 whitespace-nowrap">
                                    <div className="font-semibold text-left">Actions</div>
                                </th>
                            </tr>
                        </thead>

                        <tbody className="text-sm divide-y divide-gray-200 dark:divide-slate-700 bg-white dark:bg-slate-800">
                            {zones.map((zone, index) => (
                                <Zones
                                    key={zone.id}
                                    id={zone.id}
                                    zone_name={zone.zone_name}
                                    client_id={zone.client_id}
                                    client_name={clientNames[zone.client_id] || "Unknown"}
                                    buildingCount={zone.buildingCount}
                                    status={zone.status}
                                    handleClick={handleClick}
                                    isChecked={isCheck.includes(zone.id)}
                                    onView={() => onView && onView({ ...zone, client_name: clientNames[zone.client_id] || "Unknown" })}
                                />
                            ))}
                        </tbody>
                    </table>


                </div>
            </div>
        </div>
    );
}

export default ZonesTable;
