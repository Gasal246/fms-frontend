import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useGetCateringBootstrapQuery } from './cateringApi';
import { hydrateCatering, setCateringError } from './cateringSlice';

export default function CateringBootstrap({ children }) {
  const dispatch = useDispatch();
  const { data, error, isLoading } = useGetCateringBootstrapQuery();
  useEffect(() => { if (data) dispatch(hydrateCatering(data)); }, [data, dispatch]);
  useEffect(() => { if (error) dispatch(setCateringError(error.data?.message || error.message || 'Unable to load Catering data')); }, [error, dispatch]);
  if (isLoading && !data) return <div className="flex min-h-64 items-center justify-center text-sm font-semibold text-gray-400">Loading Catering workspace…</div>;
  return children;
}
