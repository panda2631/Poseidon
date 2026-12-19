//React
import { useState } from 'react';

//Material-ui
import {
  Box, Button, Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import BlockRounded from '@mui/icons-material/BlockRounded';
import PlaylistAddCheckIcon from '@mui/icons-material/PlaylistAddCheck';
import LinearProgress from '@mui/material/LinearProgress';

//Complementos
import { formateoFecha } from '../../utils/formateoFecha';

//Custom hooks
import useUpdateClientState from '../../hooks/api/agenda-bancaria/useUpdateClientState';

export default function PendingClientsTable({ reload, loading, data, length }) {
  const [page, setPage] = useState(1);
  const { updateStatus, updateError, updateLoading } = useUpdateClientState(() => reload({
    limit: 25,
    skip: 0,
    buscar: '',
    status: false,
    habilitado: true
  }))

  const user = JSON.parse(localStorage.getItem('UserLogged'));
  const username = `${user.nombres} ${user.apellidos}`
  const perfil = user.perfil.nombre

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    reload({ limit: 25 * newPage, skip: 25 * (newPage - 1), buscar: '', status: false, habilitado: true })
  };

  return (
    <Box sx={{ width: '100%' }}>
      {(loading || updateLoading) && <LinearProgress />}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Cliente</TableCell>
              <TableCell>COD. Analisis</TableCell>
              <TableCell>RUT</TableCell>
              <TableCell>Alias</TableCell>
              <TableCell>Banco</TableCell>
              <TableCell>Cuenta</TableCell>
              <TableCell>Fecha Creacion</TableCell>
              <TableCell>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data && data.length > 0 && data.map((row) => (
              <TableRow
                key={row._id}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <TableCell>{row.nombre}</TableCell>

                <TableCell>{row.nombre}</TableCell>

                <TableCell>{row.rut}</TableCell>
                <TableCell>{row.alias}</TableCell>
                <TableCell>{row.banco}</TableCell>
                <TableCell>{row.num_cuenta}</TableCell>
                <TableCell>{formateoFecha(row.fecha_creacion)}</TableCell>
                <TableCell>
                  <Button
                    variant='contained'
                    onClick={() => updateStatus({
                      _id: row._id,
                      status: true,
                      usuario_ultima_modificacion: username
                    })}
                    disabled={perfil !== 'Gerencia'}
                  >
                    <PlaylistAddCheckIcon />
                    Aprobar
                  </Button>

                  <Button
                    variant='outlined'
                    sx={{ ml: 1 }}
                    color='error'
                    disabled={perfil !== 'Gerencia'}
                    onClick={() => updateStatus({
                      _id: row._id,
                      habilitado: false,
                      status: true,
                      usuario_ultima_modificacion: username
                    })}
                  >
                    <BlockRounded />
                    Rechazar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {
        updateLoading &&
        <Typography>Cargando clientes...</Typography>
      }

      {
        data?.length < 1 &&
        <Box sx={{ height: '50vh', display: 'flex', justifyContent: 'center', width: '100%', alignItems: 'center' }}>
          <Typography>No se encontraron clientes pendientes.</Typography>
        </Box>
      }
      <Box sx={{ display: 'flex', justifyContent: 'end', pt: 5 }}>
        <Pagination
          boundaryCount={1}
          count={Math.round(length / 25)}
          defaultPage={1}
          onChange={handleChangePage}
          page={page}
          showFirstButton
          showLastButton
        />
      </Box>
    </Box>
  )
}
