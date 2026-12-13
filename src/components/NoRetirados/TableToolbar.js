import {
  IconButton,
  Toolbar,
  Typography,
} from '@mui/material';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import { alpha } from '@mui/material/styles';
import { LightTooltip } from '@/components/Tooltip/LightTooltip';
import multiDataSet from './tableDataSource';
import ExportExcel from './ExcelExport'


export const TableToolbar = ({ numSelected, selected, setSelected, fetchData, limit }) => {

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
            variant="subtitle1"
            component="div"
          >
            {numSelected}
            {numSelected === 1 ? ' Seleccionado' : ' Seleccionados'}
          </Typography>

            <ExportExcel
              data={selected}
              dataSet={multiDataSet}
              nameSheet={'exportaciÃ³n-no-retirados'}
            />

          <LightTooltip title="Borrar selecciÃ³n">
            <IconButton onClick={() => setSelected([])}>
              <HighlightOffIcon />
            </IconButton>
          </LightTooltip>

        </Toolbar>
      }
    </>
  );
};



