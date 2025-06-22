// Mobile optimization script
// This script helps ensure proper layout on mobile devices

(function() {
  console.log('Mobile optimization script loaded');
  
  // Function to apply mobile-specific fixes
  function applyMobileFixes() {
    // Force viewport settings to prevent layout issues
    let viewportMeta = document.querySelector('meta[name="viewport"]');
    if (!viewportMeta) {
      viewportMeta = document.createElement('meta');
      viewportMeta.name = 'viewport';
      document.head.appendChild(viewportMeta);
    }
    viewportMeta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0';
    
    // Ensure body has proper overflow settings
    document.body.style.overflowX = 'hidden';
    document.documentElement.style.overflowX = 'hidden';
    document.body.style.maxWidth = '100vw';
    document.documentElement.style.maxWidth = '100vw';

    // Fix any container width issues
    document.querySelectorAll('.container, [class*="container-"], [class*="-container"]').forEach(container => {
      if (container.scrollWidth > window.innerWidth) {
        container.style.maxWidth = '100%';
        container.style.width = '100%';
        container.style.overflowX = 'hidden';
      }
    });
    
    // Ensure zentor loading portal is properly sized
    const portalElement = document.getElementById('zentor-loading-portal');
    if (portalElement) {
      portalElement.style.width = '100vw';
      portalElement.style.height = '100vh';
      portalElement.style.top = '0';
      portalElement.style.left = '0';
      portalElement.style.right = '0';
      portalElement.style.bottom = '0';
    }
    
    // Fix main content area
    const mainElement = document.querySelector('main');
    if (mainElement) {
      mainElement.style.maxWidth = '100vw';
      mainElement.style.overflowX = 'hidden';
      // Fix all direct children 
      Array.from(mainElement.children).forEach(child => {
        if (child.scrollWidth > window.innerWidth) {
          child.style.maxWidth = '100%';
          child.style.overflowX = 'hidden';
        }
      });
    }
    
    // Fix header width on mobile
    const header = document.querySelector('header');
    if (header) {
      header.style.width = '100%';
      header.style.left = '0';
      header.style.right = '0';
    }
  }
  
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
    }
  };
  
  // Apply fixes on load and resize
  window.addEventListener('load', function() {
    applyMobileFixes();
    checkForHorizontalOverflow();
    // Apply again after a short delay to catch any dynamic content
    setTimeout(() => {
      applyMobileFixes();
      checkForHorizontalOverflow();
    }, 1000);
  });
  
  window.addEventListener('resize', function() {
    applyMobileFixes();
    checkForHorizontalOverflow();
  });
  
  // Also run immediately
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    applyMobileFixes();
    checkForHorizontalOverflow();
  } else {
    document.addEventListener('DOMContentLoaded', function() {
      applyMobileFixes();
      checkForHorizontalOverflow();
    });
  }
})();
