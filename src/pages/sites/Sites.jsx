import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SiteHeader from './components/SiteHeader';
import SiteGrid from './components/SiteGrid';
import SitesSkeleton from './components/SitesSkeleton';
import PaginationClassic from '../../components/PaginationClassic';
import { fetchCampsOccupancy } from '../../features/camps/campThunk';

const STATUS_MAPPING = { 1: 'active', 2: 'pending', 3: 'blocked', 0: 'deleted' };

const Sites = () => {
  const dispatch = useDispatch();
  const { 
    occupancy, 
    occupancyStatus, 
    occupancyTotal, 
    occupancyPage 
  } = useSelector((state) => state.camps);

  useEffect(() => {
    dispatch(fetchCampsOccupancy({ page: 1 }));
  }, [dispatch]);

  const handlePageChange = (page) => {
    dispatch(fetchCampsOccupancy({ page }));
  };

  const isLoading = occupancyStatus === 'loading' || occupancyStatus === 'idle';

  return (
    <div className="min-h-screen w-full font-sans transition-colors duration-200">
      <div className="max-w-[1920px] mx-auto p-6 md:p-8">
        <main className="grow">
          <div className="px-4 sm:px-6 lg:px-8 py-8 w-full">

            <SiteHeader
              title="Site Management"
              subtitle="Client Admin — Facility Management"
            />

            {isLoading ? (
              <SitesSkeleton />
            ) : (
              <SiteGrid camps={occupancy || []} />
            )}

            <div className="mt-10">
              <PaginationClassic 
                totalItems={occupancyTotal}
                currentPage={occupancyPage}
                onPageChange={handlePageChange}
                itemsPerPage={10} // Assuming 10 items per page from backend
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Sites;