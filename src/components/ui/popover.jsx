// Minimal Popover implementation for development/demo only
import React, { useState } from 'react';

export function Popover({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: 'inline-block', position: 'relative' }}>
      {React.Children.map(children, child =>
        child.type.displayName === 'PopoverTrigger'
          ? React.cloneElement(child, { onClick: () => setOpen(!open) })
          : child.type.displayName === 'PopoverContent' && open
          ? React.cloneElement(child, { open, setOpen })
          : child
      )}
    </div>
  );
}
Popover.displayName = 'Popover';

export function PopoverTrigger({ children, onClick }) {
  return <span onClick={onClick} style={{ cursor: 'pointer' }}>{children}</span>;
}
PopoverTrigger.displayName = 'PopoverTrigger';

export function PopoverContent({ children, open, setOpen }) {
  return open ? (
    <div style={{ position: 'absolute', zIndex: 10, background: '#fff', border: '1px solid #ccc', borderRadius: 4, padding: 8, minWidth: 120 }}>
      <span style={{ position: 'absolute', top: 2, right: 6, cursor: 'pointer' }} onClick={() => setOpen(false)}>&times;</span>
      {children}
    </div>
  ) : null;
}
PopoverContent.displayName = 'PopoverContent';
