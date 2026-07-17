import React, { useState, useEffect } from 'react';

function SidebarLinkGroup({
  children,
  activecondition,
  pathname,
}) {

  const [open, setOpen] = useState(activecondition);

  const handleClick = () => {
    setOpen(!open);
  }

  // Close the group when the path changes and it's not active
  useEffect(() => {
    if (!activecondition) {
      setOpen(false);
    }
  }, [pathname]);

  return (
    <li className={`rounded-lg mb-0.5 last:mb-0`}>
      {children(handleClick, open)}
    </li>
  );
}

export default SidebarLinkGroup;