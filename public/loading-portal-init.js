// Loading Portal Manager
// This script ensures proper initialization and management of the loading portal

(function() {
  console.log('Loading portal manager initialized');
  
  // Check if the loading portal exists and initialize it if needed
  function initializeLoadingPortal() {
    let portal = document.getElementById('zentor-loading-portal');
    
    // If portal doesn't exist, create it
    if (!portal) {
      console.log('Creating loading portal element');
      portal = document.createElement('div');
      portal.id = 'zentor-loading-portal';
      portal.style.display = 'none';
      portal.style.visibility = 'hidden';
      portal.style.opacity = '0';
      portal.style.pointerEvents = 'none';
      portal.style.position = 'fixed';
      portal.style.top = '0';
      portal.style.left = '0';
      portal.style.width = '100%';
      portal.style.height = '100%';
      portal.style.zIndex = '9999';
      document.body.appendChild(portal);
    }
    
    // Reset any potentially stuck loading state
    if (
      portal.style.pointerEvents === 'auto' || 
      portal.style.pointerEvents === 'all' ||
      window.getComputedStyle(portal).pointerEvents === 'auto' ||
      window.getComputedStyle(portal).pointerEvents === 'all'
    ) {
      console.log('Resetting stuck loading state on portal initialization');
      if (typeof window.resetZentorLoadingPortal === 'function') {
        window.resetZentorLoadingPortal();
      }
    }
    
    // Make sure the portal is correctly initialized on the window object
    if (!window.zentorLoadingPortal) {
      window.zentorLoadingPortal = portal;
    }
    
    return portal;
  }
  
  // Initialize when DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeLoadingPortal);
  } else {
    initializeLoadingPortal();
  }
  
  // Check after window load as well for React apps that might mount later
  window.addEventListener('load', () => {
    setTimeout(initializeLoadingPortal, 1000);
  });
})();
