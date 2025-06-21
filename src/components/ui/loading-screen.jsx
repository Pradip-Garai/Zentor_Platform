import React from 'react';
import { motion } from 'framer-motion';
import { DotBackground } from './DotBackground';
import Image from 'next/image';
import { createPortal } from 'react-dom';

// Global function to reset portal state
// This can be called from anywhere in the application
export function resetLoadingPortal() {
  if (typeof document !== 'undefined') {
    const portal = document.getElementById('zentor-loading-portal');
    if (portal) {
      // First completely disable pointer events
      portal.style.pointerEvents = 'none';
      portal.style.display = 'none';
      portal.style.visibility = 'hidden';
      portal.style.opacity = '0';
      
      // Re-enable display after a delay to ensure all state updates are processed
      // but keep pointer events disabled
      setTimeout(() => {
        portal.style.display = '';
        portal.style.visibility = '';
        // Ensure pointer events stay disabled
        portal.style.pointerEvents = 'none';
      }, 500);
    }
    
    // Enable body scrolling
    document.body.style.overflow = '';
    document.body.classList.remove('loading-portal-active');
    
    console.log('Loading portal reset completely');
  }
}

// Set up a global escape key listener for emergency portal reset
// This should only run once across the app
if (typeof window !== 'undefined') {
  const setupGlobalEscapeListener = () => {
    // Check if we already have a listener
    if (!window.__zentorLoadingResetListenerActive) {
      window.__zentorLoadingResetListenerActive = true;
      
      window.addEventListener('keydown', (e) => {
        // Escape key as emergency reset
        if (e.key === 'Escape') {
          resetLoadingPortal();
          
          // Also clear any body classes that might be affecting interaction
          document.body.style.overflow = '';
          document.body.classList.remove('loading-portal-active');
          
          console.log('Emergency loading portal reset via Escape key');
        }
      });
      
      // Double click on page also can reset (for mobile)
      let lastClick = 0;
      window.addEventListener('click', () => {
        const now = Date.now();
        if (now - lastClick < 300) { // Double click within 300ms
          resetLoadingPortal();
          document.body.style.overflow = '';
          console.log('Emergency loading portal reset via double click');
        }
        lastClick = now;
      });
      
      console.log('Global loading portal emergency reset listeners initialized');
    }
  };
  
  setupGlobalEscapeListener();
}

export function LoadingScreen({ message = 'Loading...' }) {
  const [portalElement, setPortalElement] = React.useState(null);
    // Create or find portal container and handle mounting/unmounting
  React.useEffect(() => {    // Disable scrolling and add marker class
    document.body.style.overflow = 'hidden';
    document.body.classList.add('loading-portal-active');
    
    // Get or create portal container
    let container = document.getElementById('zentor-loading-portal');
    if (!container) {
      container = document.createElement('div');
      container.id = 'zentor-loading-portal';
      document.body.appendChild(container);
      
      Object.assign(container.style, {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 999999, // Very high z-index to ensure it's on top
        pointerEvents: 'auto',
      });
    } else {
      // If container exists, enable it
      container.style.pointerEvents = 'auto';
      container.style.display = '';
      container.style.visibility = '';
    }
    
    console.log('Loading screen mounted, portal activated');
    
    // Store reference to portal element
    setPortalElement(container);
      // Clean up function
    return () => {
      console.log('Loading screen unmounting, cleaning up portal');
      document.body.style.overflow = '';
      document.body.classList.remove('loading-portal-active');
      
      if (container) {
        container.style.pointerEvents = 'none';
        container.style.display = 'none';
        container.style.visibility = 'hidden';
        container.style.opacity = '0';
      }
      
      // Additional safety: set multiple timeouts to ensure pointerEvents are reset 
      // This creates a cascade of resets to catch any race conditions
      [0, 100, 500, 1000, 2000].forEach(delay => {
        setTimeout(() => {
          const portal = document.getElementById('zentor-loading-portal');
          if (portal) {
            portal.style.pointerEvents = 'none';
            portal.style.display = 'none';
            portal.style.visibility = 'hidden';
            
            // Re-enable display after a delay but keep pointer events off
            if (delay > 500) {
              setTimeout(() => {
                if (portal) {
                  portal.style.display = '';
                  portal.style.visibility = '';
                  // CRITICAL: Ensure pointer events stay disabled
                  portal.style.pointerEvents = 'none';
                }
              }, 500);
            }
          }
        }, delay);
      });
      
      // Force reset using the global reset function too
      resetLoadingPortal();
    };
  }, []);
  
  // The loading UI component
  const loadingComponent = (
    <div 
      className="fixed inset-0 z-[99999] bg-black bg-opacity-95 backdrop-blur-sm flex items-center justify-center overflow-hidden"
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99999,
      }}
    >
      <DotBackground className="opacity-10" />
      
      <div className="relative z-10 flex flex-col items-center justify-center">
        {/* Clean and minimal logo animation */}
        <div className="mb-8 relative">
          <div className="w-20 h-20 relative">
            <Image
              src="/zentor2.svg"
              alt="Zentor Logo"
              fill
              className="object-contain"
              priority
            />
            {/* Subtle pulse effect around the logo */}
            <motion.div
              animate={{
                opacity: [0.2, 0.5, 0.2],
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inset-0 rounded-full bg-blue-500/10 -z-10"
            />
          </div>
          {/* Simple loading spinner */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute w-24 h-24 border-t-2 border-gray-200/60 rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          />
        </div>
        
        {/* Simple message text */}        <div className="text-gray-300 text-sm font-medium tracking-wider">
          {message}
        </div>
      </div>
    </div>
  );  // Only render in browser environment and when portal element is available
  if (typeof document !== 'undefined' && portalElement) {
    return createPortal(loadingComponent, portalElement);
  }
  
  // Fallback for SSR
  return null;
}
