// Header width fix script
// This ensures the header always spans the full width of the viewport

(function() {
  function fixHeaderWidth() {
    const header = document.querySelector('header');
    if (header) {
      // Ensure header spans full viewport width
      header.style.width = '100vw';
      header.style.maxWidth = '100vw';
      header.style.left = '0';
      header.style.right = '0';
      header.style.boxSizing = 'border-box';
      header.style.position = 'fixed';
      
      // Fix any nested containers in the header
      const headerContainers = header.querySelectorAll('.container, [class*="container-"], [class*="-container"]');
      headerContainers.forEach(container => {
        container.style.width = '100%';
        container.style.maxWidth = '100%';
        container.style.paddingLeft = '1rem';
        container.style.paddingRight = '1rem';
        container.style.boxSizing = 'border-box';
      });
      
      // Ensure content below header isn't hidden
      const headerHeight = header.offsetHeight;
      const mainContent = document.querySelector('main');
      if (mainContent) {
        mainContent.style.paddingTop = `${headerHeight}px`;
      }
      
      // Adjust for any potential scrollbars
      const windowWidth = window.innerWidth;
      const bodyWidth = document.body.clientWidth;
      const scrollBarWidth = windowWidth - bodyWidth;
      
      if (scrollBarWidth > 0) {
        header.style.width = `calc(100vw - ${scrollBarWidth}px)`;
      }
    }
  }
  
  // Run on load
  window.addEventListener('load', fixHeaderWidth);
  
  // Run on resize
  window.addEventListener('resize', fixHeaderWidth);
  
  // Try to run immediately if DOM is already loaded
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(fixHeaderWidth, 100);
  }
})();
