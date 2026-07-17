import React from 'react';
import ModalBasic from '../../../components/ModalBasic';
import { useThemeProvider } from '../../../utils/ThemeContext';

const ZoneModal = ({ open, onClose, zone }) => {
  const { currentTheme } = useThemeProvider();

  // Keep zone details as a single object with sensible fallbacks
  const details = {
    zone_name: zone?.zone_name || 'Central Zone',
    client_name: zone?.client_name || 'ACME Corporation',
    buildingCount: zone?.buildingCount ?? 12,
    status: zone?.status || 'Active',
    image: zone?.image || '/placeholder-modal.jpg',
    description: zone?.description || 'This modal shows a quick snapshot of the selected zone with basic details and a representative image.',
  };

  return (
    <ModalBasic
      id="zone-modal"
      modalOpen={open}
      setModalOpen={(state) => { if (!state) onClose(); }}
      title="Zone Overview"
    >
      <div className="relative h-44 sm:h-56 mb-4">
        <div className={`absolute inset-0 bg-gradient-to-r ${currentTheme === 'dark' ? 'from-slate-700 to-slate-800' : 'from-slate-300 to-slate-400'}`} />
        <img
          alt={`Image of ${details.zone_name}`}
          src={details.image}
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
          className="w-full h-full object-cover"
        />
      </div>

      <div className={`px-5 pb-5 ${currentTheme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
        <div className="flex items-start justify-between">
          <div className="w-full">


            <h3 className={`text-lg font-semibold mb-4 ${currentTheme === 'dark' ? 'text-gray-100' : 'text-slate-900'}`}>{details.zone_name}</h3>

            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-md p-3 flex flex-col ${currentTheme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'}`}>
                <div className="text-xs text-slate-400">Client</div>
                <div className="mt-1 font-medium">{details.client_name}</div>
              </div>

              <div className={`rounded-md p-3 flex flex-col ${currentTheme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'}`}>
                <div className="text-xs text-slate-400">Buildings</div>
                <div className="mt-1 font-medium">{details.buildingCount}</div>
              </div>

              <div className={`rounded-md p-3 flex flex-col ${currentTheme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'}`}>
                <div className="text-xs text-slate-400">Zone Name</div>
                <div className="mt-1 font-medium">{details.zone_name}</div>
              </div>

              <div className={`rounded-md p-3 flex items-center justify-between ${currentTheme === 'dark' ? 'bg-slate-700' : 'bg-gray-50'}`}>
                <div>
                  <div className="text-xs text-slate-400">Status</div>
                  <div className="inline-flex font-medium rounded-full px-2.5 py-1 text-xs">{details.status}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className={`mt-4 text-sm leading-relaxed ${currentTheme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
          {details.description}
        </p>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-md shadow-sm transition-colors ${currentTheme === 'dark' ? 'bg-slate-600 text-white hover:bg-slate-700' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
          >
            Close
          </button>
        </div>
      </div>
    </ModalBasic>
  );
};

export default ZoneModal;
