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

import { NO_REFRESH, getCredencialesDin } from '@/api';
import { RowCredencialesDin } from '@/components/misCredenciales/RowCredencialesDin';
import { misCredencialesDin } from '@/utils/headers';

export const ViewCrendencialDin = () => {
  const { data, isFetching } = useQuery(
    'CredencialesDin',
    getCredencialesDin,
    NO_REFRESH
  );
  const credenciales = Array.isArray(data) ? data : data?.data || [];

  return (
    <Grid item xs={12}>
      {isFetching === false && (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {credenciales.length > 0 &&
                  misCredencialesDin.map((header) => (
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
                  <RowCredencialesDin
                    key={credencial._id || index}
                    credencial={credencial}
                  />
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={misCredencialesDin.length} align="center">
                    <Typography>No hay información para mostrar.</Typography>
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
