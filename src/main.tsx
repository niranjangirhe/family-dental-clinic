import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import '@fontsource-variable/baloo-2';
import '@fontsource/mukta/400.css';
import '@fontsource/mukta/600.css';
import './styles/global.css';

const root = document.getElementById('root')!;
const app = <StrictMode><BrowserRouter basename={import.meta.env.BASE_URL}><App /></BrowserRouter></StrictMode>;
// Built pages arrive prerendered; the dev server sends an empty root.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
