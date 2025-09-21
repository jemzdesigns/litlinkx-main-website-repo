/**
 * Asset path helper for Vite/React projects
 * Ensures proper base path handling for deployments
 */

// For Vite, we use import.meta.env.BASE_URL instead of NEXT_PUBLIC_BASE_PATH
export const assetPath = (path: string): string => {
  const baseUrl = import.meta.env.BASE_URL || '/';
  
  // Remove leading slash from path if present to avoid double slashes
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  // Combine base URL with the path, ensuring no double slashes
  const fullPath = baseUrl.endsWith('/') 
    ? `${baseUrl}${cleanPath}` 
    : `${baseUrl}/${cleanPath}`;
    
  return fullPath;
};

// Helper for background image CSS
export const backgroundImageUrl = (imagePath: string): string => {
  return `url("${assetPath(imagePath)}")`;
};