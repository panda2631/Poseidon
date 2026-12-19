'use client';

import { TableCell, TableRow, Typography } from '@mui/material';

const RowProceso = ({ proceso }) => (
  <TableRow>
    <TableCell>{proceso.fecha.toLocaleDateString()}</TableCell>
    <TableCell>{proceso.numero_despacho}</TableCell>
    <TableCell>
      <Typography
        color="#00AB55"
        sx={{ textDecoration: 'underline', cursor: 'pointer' }}
      >
        Descargar
      </Typography>
    </TableCell>
  </TableRow>
);

export default RowProceso;
