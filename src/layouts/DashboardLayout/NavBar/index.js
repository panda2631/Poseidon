'use client';

import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Box, List, ListSubheader, Drawer } from '@mui/material';
import { usePathname } from 'next/navigation';
import NavItem from './NavItem';
import { buildMenuLinks } from './config';
import Scrollbars from '@/components/Scrollbars';

const DRAWER_WIDTH = 270;

function matchPathname(href, pathname) {
  if (!href) return false;
  if (href === pathname) return true;
  return pathname.startsWith(href);
}

function renderNavItems({ items, pathname, level = 0 }) {
  return (
    <List disablePadding>
      {items?.map((item) => {
        const key = `${item.href || item.title}-${level}`;
        if (item.items) {
          const open = matchPathname(item.href, pathname);
          return (
            <NavItem key={key} level={level} icon={item.icon} info={item.info} href={item.href} title={item.title} open={open}>
              {renderNavItems({ items: item.items, pathname, level: level + 1 })}
            </NavItem>
          );
        }
        return <NavItem key={key} level={level} href={item.href} icon={item.icon} info={item.info} title={item.title} />;
      })}
    </List>
  );
}

NavBar.propTypes = {
  onCloseNav: PropTypes.func,
  isOpenNav: PropTypes.bool
};

export default function NavBar({ isOpenNav, onCloseNav }) {
  const pathname = usePathname();
  const [menuLinks, setMenuLinks] = useState([]);

  useEffect(() => {
    setMenuLinks(buildMenuLinks());
  }, []);

  useEffect(() => {
    if (isOpenNav && onCloseNav) onCloseNav();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const renderContent = (
    <Scrollbars>
      <Box sx={{ px: 2.5, py: 6, marginLeft: '10px' }} />
      {menuLinks.map((list) => (
        <List
          disablePadding
          key={list.subheader || 'menu'}
          subheader={
            <ListSubheader
              disableSticky
              disableGutters
              sx={{
                typography: 'overline',
                mt: 3,
                mb: 2,
                pl: '10px',
                color: 'text.primary'
              }}
            >
              {list.subheader}
            </ListSubheader>
          }
        >
          {renderNavItems({ items: list.items, pathname })}
        </List>
      ))}
    </Scrollbars>
  );

  return (
    <Drawer
      anchor="left"
      open={!!isOpenNav}
      variant="temporary"
      onClose={onCloseNav}
      sx={{ zIndex: 1100 }}
      PaperProps={{ sx: { width: DRAWER_WIDTH, background: (theme) => theme.palette.background.default } }}
    >
      {renderContent}
    </Drawer>
  );
}
