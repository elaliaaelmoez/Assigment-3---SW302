import React from 'react'; import { createRoot } from 'react-dom/client'; import App from './App.jsx'; import { TripProvider } from './context/TripProvider.jsx'; import './index.css';
async function enableMocks(){ if(import.meta.env.DEV){ const {worker}=await import('./mocks/browser.js'); await worker.start({onUnhandledRequest:'bypass'}); } }
enableMocks().then(()=>createRoot(document.getElementById('root')).render(<React.StrictMode><TripProvider><App /></TripProvider></React.StrictMode>));
