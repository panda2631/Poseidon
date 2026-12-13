import {
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';

import { alpha } from '@mui/material/styles';

import multiDataSet from '../../utils/tableDataSource';
import ExportExcel from '../../utils/ExcelExport'
import EditarDespachos from './EditarDespachos';


export const TableToolbar = ({ numSelected, selected, setSelected, fetchData }) => {
  const usuarioLogueado = JSON.parse(localStorage.UserLogged)
  const perfilUsuarioLogueado = usuarioLogueado.perfil.nombre

  const [noPuedeEditarNave, setNoPuedeEditarNave] = useState(true)

  useEffect(() => {
    if (perfilUsuarioLogueado === 'Controller' ||
      perfilUsuarioLogueado === 'Gerencia' ||
      perfilUsuarioLogueado === 'Sistemas') {
      setNoPuedeEditarNave(false)
    }
  }, [])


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

          {!noPuedeEditarNave && < EditarDespachos data={selected} fetchData={fetchData} />}

          <ExportExcel
            data={selected}
            dataSet={multiDataSet}
            nameSheet={'exportacion-despachos'}
          />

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


