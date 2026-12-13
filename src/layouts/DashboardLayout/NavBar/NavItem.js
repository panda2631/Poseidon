'use client';

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { alpha } from '@mui/material/styles';
import { Box, Collapse, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

NavItem.propTypes = {
  level: PropTypes.number.isRequired,
  title: PropTypes.string.isRequired,
  href: PropTypes.string,
  info: PropTypes.node,
  icon: PropTypes.node,
  open: PropTypes.bool,
  children: PropTypes.node
};

export default function NavItem({ level, title, href, info, icon, open = false, children }) {
  const [show, setShow] = useState(open);
  const pathname = usePathname();
  const isSubItem = level > 0;
  const active = href ? (pathname === href || (!isSubItem && pathname.startsWith(href))) : open;

  const baseSx = {
    ...((theme) => theme.typography.body2),
    height: 48,
    textTransform: 'capitalize',
    pl: 5,
    pr: 2.5,
    color: 'text.secondary'
  };

  if (children) {
    return (
      <>
        <ListItemButton
          disableGutters
          onClick={() => setShow((s) => !s)}
          sx={{
            ...baseSx,
            ...(open && {
              color: 'primary.main',
              fontWeight: 'fontWeightMedium',
              bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
              borderRight: (theme) => `3px solid ${theme.palette.primary.main}`
            })
          }}
        >
          <ListItemIcon sx={{ minWidth: 40 }}>{icon}</ListItemIcon>
          <ListItemText disableTypography primary={title} />
          {info}
          {show ? <ExpandLessIcon sx={{ width: 16, height: 16, ml: 1 }} /> : <ExpandMoreIcon sx={{ width: 16, height: 16, ml: 1 }} />}
        </ListItemButton>
        <Collapse in={show}>{children}</Collapse>
      </>
    );
  }

  return (
    <ListItemButton
      component={href ? Link : 'div'}
      href={href || undefined}
      disableGutters
      sx={{
        ...baseSx,
        ...(active && !isSubItem && {
          color: 'primary.main',
          fontWeight: 'fontWeightMedium',
          bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
          borderRight: (theme) => `3px solid ${theme.palette.primary.main}`
        }),
        ...(active && isSubItem && {
          color: 'text.primary',
          fontWeight: 'fontWeightMedium'
        })
      }}
    >
      <ListItemIcon sx={{ minWidth: 40 }}>
        {isSubItem ? (
          <Box
            component="span"
            sx={{
              width: 4,
              height: 4,
              display: 'block',
              borderRadius: '50%',
              bgcolor: active ? 'primary.main' : 'text.disabled',
              transform: active ? 'scale(2)' : 'scale(1)'
            }}
          />
        ) : (
          icon
        )}
      </ListItemIcon>
      <ListItemText disableTypography primary={title} />
      {info}
    </ListItemButton>
  );
}
