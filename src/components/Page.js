'use client';

import PropTypes from 'prop-types';
import React, { forwardRef, useEffect } from 'react';

// ----------------------------------------------------------------------

const Page = forwardRef(({ children, title = '', ...other }, ref) => {
  useEffect(() => {
    if (typeof document !== 'undefined' && title) {
      document.title = title;
    }
  }, [title]);

  return (
    <div ref={ref} {...other}>
      {children}
    </div>
  );
});

Page.propTypes = {
  children: PropTypes.node.isRequired,
  title: PropTypes.string
};

Page.displayName = 'Page';

export default Page;
