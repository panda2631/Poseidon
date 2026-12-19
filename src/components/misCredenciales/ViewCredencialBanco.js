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

import { NO_REFRESH, getCredencialesBanco } from '@/api';
import { RowCredencialesBanco } from '@/components/misCredenciales/RowCredencialesBanco';
import { misCredencialesDin } from '@/utils/headers';

export const ViewCredencialBanco = () => {
  const { data, isFetching } = useQuery(
    'CredencialesBanco',
    getCredencialesBanco,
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
                  <RowCredencialesBanco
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
