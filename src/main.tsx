import { createRoot } from 'react-dom/client';
import { startI18n } from './i18n/startI18n.ts';
import { App } from './ui/app/App.tsx';
import './styles/index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Application mount point is missing.');
await startI18n();
createRoot(root).render(<App />);
