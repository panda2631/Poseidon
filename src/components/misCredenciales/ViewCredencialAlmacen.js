'use client';

import { useQuery } from 'react-query';

import {
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography
} from '@mui/material';

import { NO_REFRESH, getCredenciales } from '@/api';
import RowCredenciales from '@/components/misCredenciales/RowCredenciales';
import { misCredenciales } from '@/utils/headers';

export const ViewCredencialAlmacen = () => {
  const { data, isFetching } = useQuery('Credenciales', getCredenciales, NO_REFRESH);
  const credenciales = Array.isArray(data) ? data : data?.data || [];

  return (
    <Grid item xs={12}>
      {isFetching === false && (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {credenciales.length > 0 &&
                  misCredenciales.map((header) => (
                    <TableCell key={header.title} {...header.props}>
                      {header.key ? (
                        <TableSortLabel>{header.title}</TableSortLabel>
                      ) : (
                        header.title
                      )}
                    </TableCell>
                  ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {credenciales.length > 0 ? (
                credenciales.map((credencial, index) => (
                  <RowCredenciales
                    key={credencial._id || index}
                    credencial={credencial}
                  />
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={misCredenciales.length} align="center">
                    <Typography>
                      No hay información para mostrar, seleccione otra Aduana.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Grid>
  );
};
