import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { makeStyles } from '@/utils/makeStylesCompat';
import NavBar from '../DashboardLayout/NavBar';
import TopBar from '../DashboardLayout/TopBar';


// ----------------------------------------------------------------------

const APP_BAR_MOBILE = 64;
const APP_BAR_DESKTOP = 46;

const useStyles = makeStyles((theme) => ({
  root: {
    display: 'flex',
    minHeight: '100%',
    overflow: 'hidden'
  },
  main: {
    flexGrow: 1,
    backgroundColor: "#E5E8EB",
    overflow: 'auto',
    minHeight: '100%',
    paddingTop: APP_BAR_MOBILE + 30,
    paddingBottom: theme.spacing(10),
    [theme.breakpoints.up('lg')]: {
      paddingTop: APP_BAR_DESKTOP + 40,
    }
  }
}));

NoRetiradosLayout.propTypes = {
  children: PropTypes.node
};

function NoRetiradosLayout({ children }) {
  const classes = useStyles();
  const [openNav, setOpenNav] = useState(false);

  return (
    <div className={classes.root}>
       <TopBar onOpenNav={() => setOpenNav(!openNav)} />
       <NavBar onCloseNav={() => setOpenNav(false)} isOpenNav={openNav} />
      <div className={classes.main}>{children}</div>
    </div>
  );
}

export default NoRetiradosLayout;
