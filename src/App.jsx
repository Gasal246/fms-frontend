import { lazy, Suspense, useEffect } from 'react';
import {
  useLocation
} from 'react-router-dom';
import { PuffLoader } from 'react-spinners'
import './css/style.css';
import { ToastProvider } from './context/ToastContext';
const AppRouter = lazy(() => import('./routes/AppRouter'));

function App() {

  const location = useLocation();

  useEffect(() => {
    document.querySelector('html').style.scrollBehavior = 'auto'
    window.scroll({ top: 0 })
    document.querySelector('html').style.scrollBehavior = ''
  }, [location.pathname]); // triggered on route change

  return (
    <ToastProvider>
      <Suspense fallback={<div className='app-loader'>  <PuffLoader
        color="#8470ff"
        speedMultiplier={2}
      /></div>}>
        <AppRouter />
      </Suspense>
    </ToastProvider>
  );
}

export default App
