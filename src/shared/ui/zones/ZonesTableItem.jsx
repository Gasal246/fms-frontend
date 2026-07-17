import React from "react";

function ZonesTableItem(props) {

  // 0=delete,1=active,2=pending,3=block
  const statusColor = (status) => {
    switch (status) {
      case 1:
        return "bg-green-500/20 text-green-700";
      case 2:
        return "bg-yellow-500/20 text-yellow-700";
      case 3:
        return "bg-red-500/20 text-red-700";
      default:
        return "bg-gray-400/20 text-gray-500";
    }
  };

  const statusText = (status) => {
    switch (status) {
      case 1:
        return "Active";
      case 2:
        return "Pending";
      case 3:
        return "Blocked";
      default:
        return "Deleted";
    }
  };

  return (
    <tr className="align-middle hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors border-b border-gray-200 dark:border-slate-700">
      {/* Checkbox */}
      <td className="px-2 first:pl-5 last:pr-5 py-4 whitespace-nowrap w-px">
        <div className="flex items-center justify-center">
          <input
            id={props.id}
            type="checkbox"
            className="form-checkbox"
            onChange={props.handleClick}
            checked={props.isChecked}
          />
        </div>
      </td>

      {/* Zone Name */}
      <td className="px-2 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div className="font-semibold text-black-600 dark:text-white-500">
            {props.zone_name}
          </div>
        </div>
      </td>

      {/* Client Name */}
      <td className="px-2 py-4 whitespace-nowrap">
        <div className="flex items-center text-gray-800 dark:text-gray-200">
          {props.client_name}
        </div>
      </td>

      {/* Building Count */}
      <td className="px-2 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 text-sm font-semibold">
            {props.buildingCount}
          </span>
        </div>
      </td>

      {/* Status */}
      <td className="px-2 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div
            className={`inline-flex font-medium rounded-full px-2.5 py-1 text-xs ${statusColor(
              props.status
            )}`}
          >
            {statusText(props.status)}
          </div>
        </div>
      </td>

      {/* Actions */}
      <td className="px-2 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <button onClick={(e) => { e.stopPropagation(); props.onView && props.onView(); }} className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
}

export default ZonesTableItem;
