import { createRoot } from 'react-dom/client';
import { i18nReady } from './i18n';
import App from './ui/App';
import './ui/styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Application mount point is missing.');
await i18nReady;
createRoot(root).render(<App />);
