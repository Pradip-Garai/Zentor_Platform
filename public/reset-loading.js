// Emergency reset script for the loading portal
// This script will be executed as part of the main bundle
// and provide an emergency escape hatch for any loading portal issues

(function() {
  // Set up a global function to reset the loading portal
  window.resetZentorLoadingPortal = function() {
    console.log('Emergency loading portal reset triggered from global script');
    
    // Reset the portal element
    const portal = document.getElementById('zentor-loading-portal');
    if (portal) {
      portal.style.pointerEvents = 'none';
      portal.style.display = 'none';
      portal.style.visibility = 'hidden';
      portal.style.opacity = '0';
      
      // Re-enable display after a delay
      setTimeout(() => {
        portal.style.display = '';
        portal.style.visibility = '';
        // CRITICAL: Keep pointer events disabled
        portal.style.pointerEvents = 'none';
      }, 500);
    }
    
    // Remove the class from the body
    document.body.classList.remove('loading-portal-active');
    document.body.style.overflow = '';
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
  
  // Safety timeout - automatically clear any loading state after 30 seconds
  // This prevents permanent blocking of the UI
  document.addEventListener('DOMContentLoaded', function() {
    setInterval(function() {
      const portal = document.getElementById('zentor-loading-portal');
      if (portal && portal.style.pointerEvents === 'auto') {
        const loadingStartTime = parseInt(portal.getAttribute('data-loading-start') || '0');
        const currentTime = new Date().getTime();
        
        // If the loading state has been active for more than 30 seconds, reset it
        if (currentTime - loadingStartTime > 30000) {
          console.log('Loading portal auto-reset after timeout');
          window.resetZentorLoadingPortal();
        }
      }
    }, 5000); // Check every 5 seconds
  });
})();
