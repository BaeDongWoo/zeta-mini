import { createRoot } from 'react-dom/client';
import { PopupPage } from '../../components/pages/popup/PopupPage';
import './style.css';

createRoot(document.getElementById('app')!).render(<PopupPage />);
