import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import DeskApp from './DeskApp';
import { stayFresh } from './stay-fresh';
import './styles/tokens.css';
import './styles/global.css';

const root = document.getElementById('root');
const app = (
    <StrictMode>
        <DeskApp />
    </StrictMode>
);

// Built pages arrive prerendered (scripts/prerender.mjs); the dev server sends an empty root.
if (root.hasChildNodes()) {
    hydrateRoot(root, app);
} else {
    createRoot(root).render(app);
}

stayFresh();
