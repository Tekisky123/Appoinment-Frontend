import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { QueueProvider } from './context/QueueContext';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <QueueProvider>
          <AppRoutes />
        </QueueProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
