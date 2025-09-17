/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
  build: {
    // Enable source maps for production debugging
    sourcemap: true,
    
    // Optimize chunk splitting
    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-mui': ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
          'vendor-charts': ['recharts'],
          'vendor-utils': ['axios'],
          
          // Feature chunks
          'auth': [
            './src/contexts/AuthContext.tsx',
            './src/components/auth/LoginPage.tsx',
            './src/components/auth/ProtectedRoute.tsx',
            './src/services/authService.ts'
          ],
          'dashboard': [
            './src/components/dashboards/DashboardManager.tsx',
            './src/components/dashboards/DashboardEmbed.tsx',
            './src/components/dashboards/DashboardSelector.tsx'
          ],
          'devices': [
            './src/components/devices/DeviceList.tsx',
            './src/components/devices/DeviceForm.tsx',
            './src/components/devices/DeviceManagement.tsx'
          ],
          'shared': [
            './src/components/shared/DataTable.tsx',
            './src/components/shared/VirtualizedList.tsx',
            './src/components/shared/VirtualizedDataTable.tsx'
          ]
        },
        
        // Optimize chunk file names for caching
        chunkFileNames: () => {
          return `js/[name]-[hash].js`;
        },
        entryFileNames: 'js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name?.split('.') || [];
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext || '')) {
            return `img/[name]-[hash][extname]`;
          }
          if (/css/i.test(ext || '')) {
            return `css/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        }
      }
    },
    
    // Optimize build performance
    target: 'esnext',
    minify: 'esbuild', // Use esbuild for faster builds
    
    // Chunk size warnings
    chunkSizeWarningLimit: 1000,
  },
  
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@mui/material',
      '@mui/icons-material',
      'axios',
      'recharts'
    ],
  },
  
  // Development server configuration
  server: {
    host: '0.0.0.0', // Bind to all network interfaces
    port: 5173,
    // Optimize HMR
    hmr: {
      overlay: true,
    },
  },
  
  // Preview server configuration
  preview: {
    port: 4173,
    strictPort: true,
  },
})
