import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // Performance optimizations
  optimizeDeps: {
    exclude: ['lucide-react'],
    include: ['react', 'react-dom']
  },
  
  // Enhanced build optimizations
  build: {
    target: 'es2015',
    cssCodeSplit: true,
    assetsInlineLimit: 4096,
    
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          icons: ['lucide-react'],
          // Separate heavy components
          sections: [
            './src/components/QRSection.tsx',
            './src/components/LitPointsSection.tsx',
            './src/components/NFCSection.tsx'
          ]
        },
        // Optimize chunk names
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    },
    
    // Production optimizations
    sourcemap: false,
    minify: 'esbuild', // Faster than terser
    
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        passes: 2
      }
    }
  },
  
  // Development server optimizations
  server: {
    hmr: {
      overlay: false
    },
    host: true,
    port: 5173
  }
});
