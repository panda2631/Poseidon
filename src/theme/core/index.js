'use client';

import React, { useMemo } from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import useSettings from '@/hooks/useSettings';
import palette from './palette';
import shadows from './shadows';
import typography from './typography';
import breakpoints from './breakpoints';
import borderRadius from './borderRadius';
import GlobalStyles from './globalStyles';
import componentsOverride from './overrides';

// ----------------------------------------------------------------------

function ThemeConfig({ children }) {
  const { themeMode, themeDirection } = useSettings();
  const isLight = themeMode === 'light';

  const themeOptions = useMemo(() => {
    const base = {
      palette: palette[isLight ? 'light' : 'dark'],
      shadows: shadows[isLight ? 'light' : 'dark'],
      typography,
      shape: borderRadius,
      breakpoints,
      direction: themeDirection
    };

    return {
      ...base,
      components: componentsOverride({ theme: base })
    };
  }, [isLight, themeDirection]);

  const theme = createTheme(themeOptions);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles />
      {children}
    </ThemeProvider>
  );
}

export default ThemeConfig;
