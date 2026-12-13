'use client';

import { TableContainer, Table, TableRow, TableCell, TableHead, TableBody, Chip } from '@mui/material';
import { formatearFechaHoraMinuto } from '@/components/GenericActions';
import { dashboardDespachos } from '@/utils/headers';
import { shadowContainer } from '@/components/containerStyle';

export default function TablaDespachos({ data }) {
  return (
    <TableContainer sx={{ ...shadowContainer, maxHeight: '70vh' }}>
      <Table stickyHeader>
        <TableHead sx={{ backgroundColor: '#efefef' }}>
          <TableRow>
            {dashboardDespachos.map((header) => (
              <TableCell {...header.props} key={header.title}>
                {header.title}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data?.map((item, idx) => (
            <TableRow hover sx={{ boxShadow: '0 2px 1px #e3e3e3' }} key={item.numero_despacho || idx}>
              <TableCell>{item.numero_despacho}</TableCell>
              <TableCell>{item.cliente ?? <Chip label="No Disponible" />}</TableCell>
              <TableCell>{item.Aduana ?? <Chip label="No Disponible" />}</TableCell>
              <TableCell>{item.nave ?? <Chip label="No Disponible" />}</TableCell>
              <TableCell>
                {formatearFechaHoraMinuto(item.fecha_pago) ?? <Chip label="No Disponible" />}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
