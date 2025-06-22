// Emergency reset script for the loading portal
// This script will be executed as part of the main bundle
// and provide an emergency escape hatch for any loading portal issues

(function() {
  // Set up a global function to reset the loading portal
  window.resetZentorLoadingPortal = function(force = false) {
    console.log('Emergency loading portal reset triggered from global script');
    
    // Reset the portal element
    const portal = document.getElementById('zentor-loading-portal');
    if (portal) {
      // Clean up any loading state tracking
      portal.removeAttribute('data-loading-start');
      
      // Force hide the portal completely
      portal.style.pointerEvents = 'none';
      portal.style.display = 'none';
      portal.style.visibility = 'hidden';
      portal.style.opacity = '0';
      portal.style.zIndex = '-1';
      
      // Mark as reset
      portal.setAttribute('data-reset', 'true');
      
      // Handle any React-specific properties
      if (portal.__reactProps$ || portal._reactRootContainer) {
        try {
          // Try to remove React-specific properties
          portal.__reactProps$ = null;
          portal._reactRootContainer = null;
        } catch (e) {
          console.log('Failed to clear React properties:', e);
        }
      }
      
      // Re-enable display after a delay, but keep it hidden
      setTimeout(() => {
        portal.style.display = '';
        portal.style.visibility = '';
        // CRITICAL: Keep pointer events disabled and keep it behind content
        portal.style.pointerEvents = 'none';
        portal.style.zIndex = '-1';
      }, 300);
    }
    
    // Comprehensive approach to restoring body scroll
    const restoreBodyScroll = () => {
      // Remove any scroll locks
      document.body.classList.remove('loading-portal-active', 'no-scroll', 'overflow-hidden');
      document.documentElement.classList.remove('loading-portal-active', 'no-scroll', 'overflow-hidden');
      
      // Reset scroll properties but maintain horizontal overflow control
      document.body.style.overflow = '';
      document.body.style.overflowY = '';
      document.body.style.overflowX = 'hidden';
      document.documentElement.style.overflow = '';
      document.documentElement.style.overflowY = '';
      document.documentElement.style.overflowX = 'hidden';
      
      // Reset any position locking that might have been applied
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.height = '';
      document.body.style.touchAction = '';
    };
    
    // Check for horizontal overflow
    const checkForHorizontalOverflow = () => {
      if (document.body.scrollWidth > window.innerWidth) {
        console.log('Horizontal overflow detected, applying fixes');
        // Apply fix to any direct children of the main content area
        const mainContent = document.querySelector('main');
        if (mainContent) {
          mainContent.style.maxWidth = '100vw';
          mainContent.style.overflowX = 'hidden';
          Array.from(mainContent.children).forEach(child => {
            child.style.maxWidth = '100%';
          });
        }
        
        // Apply fixes to common container elements
        document.querySelectorAll('.container, [class*="container-"], [class*="-container"]').forEach(container => {
          container.style.maxWidth = '100%';
          container.style.overflowX = 'hidden';
        });
      }
    };
    
    // Run layout fixes
    restoreBodyScroll();
    checkForHorizontalOverflow();
    
    // Apply fixes again after a delay to handle any dynamic content changes
    setTimeout(() => {
      restoreBodyScroll();
      checkForHorizontalOverflow();
    }, 500);
  };
  
  // Set up emergency escape handlers
  document.addEventListener('keydown', function(e) {
    // Escape key as emergency reset
    if (e.key === 'Escape') {
      window.resetZentorLoadingPortal();
    }
  });
  
  // Double tap for mobile
  let lastTapTime = 0;
  document.addEventListener('touchend', function() {
    const currentTime = new Date().getTime();
    const tapLength = currentTime - lastTapTime;
    if (tapLength < 300 && tapLength > 0) {
      window.resetZentorLoadingPortal();
    }
    lastTapTime = currentTime;
  });
  
  // Safety timeout - automatically clear any loading state after 20 seconds
  // This prevents permanent blocking of the UI
  document.addEventListener('DOMContentLoaded', function() {
    setInterval(function() {
      const portal = document.getElementById('zentor-loading-portal');
      if (!portal) return;
      
      // More robust detection of active loading state
      const isVisible = window.getComputedStyle(portal).display !== 'none' && 
                        window.getComputedStyle(portal).visibility !== 'hidden' &&
                        parseFloat(window.getComputedStyle(portal).opacity) > 0;
                        
      const hasPointerEvents = portal.style.pointerEvents === 'auto' || 
                               portal.style.pointerEvents === 'all' ||
                               window.getComputedStyle(portal).pointerEvents === 'auto' ||
                               window.getComputedStyle(portal).pointerEvents === 'all';
      
      // Check if portal appears to be in loading state
      if (isVisible || hasPointerEvents) {
        const loadingStartTime = parseInt(portal.getAttribute('data-loading-start') || '0');
        const currentTime = new Date().getTime();
        
        // If no start time is set, set it now
        if (!loadingStartTime) {
          portal.setAttribute('data-loading-start', currentTime.toString());
          return;
        }
        
        // If the loading state has been active for more than 20 seconds, reset it
        if (currentTime - loadingStartTime > 20000) { // Reduced from 30s to 20s
          console.log('Loading portal auto-reset after timeout (visible:', isVisible, ', pointer events:', hasPointerEvents, ')');
          window.resetZentorLoadingPortal();
        }
      } else {
        // Reset the timer if the portal is not in loading state
        portal.removeAttribute('data-loading-start');
      }
    }, 2000); // Check every 2 seconds (more frequent checks)
  });
  
  // Additional page load check
  window.addEventListener('load', function() {
    setTimeout(() => {
      const portal = document.getElementById('zentor-loading-portal');
      if (portal && (
          window.getComputedStyle(portal).display !== 'none' || 
          window.getComputedStyle(portal).pointerEvents === 'auto' ||
          window.getComputedStyle(portal).pointerEvents === 'all'
      )) {
        console.log('Loading portal still active after page load, resetting');
        window.resetZentorLoadingPortal();
      }
    }, 5000); // Check 5 seconds after load completes
  });
})();
