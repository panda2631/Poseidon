import { TableRow, TableCell, Typography } from '@mui/material';
import { fechaSeparadorGuionDDMMYYYY } from '../GenericActions';

function RowCuadraturaListadoFacturaPendiente({ cuadreContable }) {
  return (
    <TableRow hover sx={{ align: 'left', borderBottom: '1px solid #f4f6f8', transition: 'ease-out 0.6s' }} >
      <TableCell sx={{ paddingY: '8px' }}>
        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
          {cuadreContable.num_cuenta}
        </Typography>
      </TableCell>
      <TableCell sx={{ paddingY: '8px' }}>
        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
          {cuadreContable.cuenta}
        </Typography>
      </TableCell>
      <TableCell sx={{ paddingY: '8px' }}>
        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
          {cuadreContable.valor}
        </Typography>
      </TableCell>
      {/* <TableCell sx={{ paddingY: '8px' }}>
        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
          {cuadreContable.tipo_monto.toUpperCase()}
        </Typography>
      </TableCell>
      <TableCell sx={{ paddingY: '8px' }}>
        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
          {fechaSeparadorGuionDDMMYYYY(cuadreContable.fecha)}
        </Typography>
      </TableCell> */}
    </TableRow>
  );
}

export default RowCuadraturaListadoFacturaPendiente;
