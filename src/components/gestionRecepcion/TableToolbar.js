"use client";

import {
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import { Print } from '@mui/icons-material';

import { alpha } from '@mui/material/styles';

import { withStyles } from '@/utils/makeStylesCompat';


export const TableToolbar = ({ numSelected, selected, setSelected, fetchData }) => {
  const usuarioLogueado = JSON.parse(localStorage.UserLogged)
  const perfilUsuarioLogueado = usuarioLogueado.perfil.nombre

    const LightTooltip = withStyles((theme) => ({
      tooltip: {
        backgroundColor: '#FFFFFF!important',
        color: 'black',
        boxShadow: theme.shadows[1],
        fontSize: 11,
      },
    }))(Tooltip);


  return (
    <>
      {numSelected > 0 &&
        <Toolbar
          sx={{
            marginBottom: '4px',
            pl: { sm: 2 },
            pr: { xs: 2, sm: 2 },
            ...(numSelected > 0 && {
              bgcolor: (theme) =>
                alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity),
            }),
          }}
        >
          <Typography
            sx={{ flex: '1 1 100%' }}
            color="inherit"
            variant="subtitle1"
            component="div"
          >
            {numSelected}
            {numSelected === 1 ? ' Seleccionado' : ' Seleccionados'}
          </Typography>

          <LightTooltip title="Marcar impreso todos">
            <IconButton onClick={() => setSelected([])}>
              <Print />
            </IconButton>
          </LightTooltip>

          <Tooltip title="Borrar selecciÃ³n">
            <IconButton onClick={() => setSelected([])}>
              <HighlightOffIcon />
            </IconButton>
          </Tooltip>

        </Toolbar>
      }
    </>
  );
};


