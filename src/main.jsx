// src/main.jsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// ⬅️ Pastikan ini diimpor
import { ChakraProvider } from '@chakra-ui/react'; 
import { AuthProvider } from './context/AuthContext.jsx'; 
// import theme from './theme/customTheme'; // Jika Anda punya custom theme

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* ⬅️ HARUS MEMBUNGKUS SEMUA KOMPONEN */}
    <ChakraProvider> 
      <AuthProvider> 
        <App />
      </AuthProvider>
    </ChakraProvider>
  </React.StrictMode>,
);