import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from './context/ThemeContext';

console.log('App starting...');

try {
  const rootElement = document.getElementById('root');
  if (!rootElement) throw new Error('Root element not found');

  createRoot(rootElement).render(
    <StrictMode>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </StrictMode>,
  )
  console.log('App mounted successfully');
} catch (e) {
  console.error('Failed to mount app:', e);
  document.body.innerHTML = `<div style="color: red; padding: 20px;"><h1>Application Error</h1><pre>${e}</pre></div>`;
}
