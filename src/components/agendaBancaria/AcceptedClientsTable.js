//React
import { useEffect, useState } from 'react';

//Material-ui
import {
  Box,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  IconButton,
} from '@mui/material'

import LinearProgress from '@mui/material/LinearProgress';
import BlockRounded from '@mui/icons-material/BlockRounded';

//Componentes
import { LightTooltip } from '@/views/MiGestionViewV2';
import EditarCliente from './EditarCliente'
import EditarClienteOnlySigad from './EditarClienteOnlySigad'
import AgregarCodigoAnalisis from './AgregarCodigoAnalisis';
import AgregarCodigoAnalisisPago from './AgregarCodigoAnalisisPago';
import AgregarCodigoGA from './AgregarCodigoGiradoA';

//Custom hooks
import useUpdateClientState from '../../hooks/api/agenda-bancaria/useUpdateClientState';

//Complementos
import { formateoFecha } from '../../utils/formateoFecha';
import LightTooltipComponent from '../Tooltip/LightTooltip';


export default function AcceptedClientsTable({ length, data, reload }) {
  const user = JSON.parse(localStorage.getItem('UserLogged'));
  const username = `${user.nombres} ${user.apellidos}`

  const { updateStatus, updateError, updateLoading } = useUpdateClientState(() => reload({
    limit: 25,
    skip: 0,
    buscar: '',
    habilitado: true,
    status: true
  }))


  const [page, setPage] = useState(1);
  const [actualizar, setActualizar] = useState(false)


  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    reload({ limit: 25 * newPage, skip: 25 * (newPage - 1), buscar: '', status: true, habilitado: true })
  };


  useEffect(() => {
    if (actualizar) {
      reload({ limit: 25 * page, skip: 25 * (page - 1), buscar: '', status: true, habilitado: true })
      setActualizar(false)
    }
  }, [actualizar])


  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ width: '100%' }}>
        {updateLoading && <LinearProgress />}
      </Box>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Cliente</TableCell>
              <TableCell>Cod. AnÃ¡lisis (DESEMBOLSOS CTA. CLIENTE)</TableCell>
              <TableCell>Cod. AnÃ¡lisis (DESEMBOLSOS X PAGAR)</TableCell>
              <TableCell>Cod. GA (DESEMBOLSOS CTA. CLIENTE)</TableCell>
              <TableCell>RUT</TableCell>
              {/*<TableCell>Alias</TableCell>*/}
              <TableCell>Banco</TableCell>
              <TableCell>Cuenta</TableCell>
              <TableCell>Fecha AprobaciÃ³n</TableCell>
              <TableCell>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!updateLoading && data && data.length > 0 && data.map((row) => (
              <TableRow
                key={row._id}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <TableCell>{row.nombre}</TableCell>
                <TableCell>
                  <AgregarCodigoAnalisis cliente={row} setActualizar={setActualizar} />
                </TableCell>
                <TableCell>
                  <AgregarCodigoAnalisisPago cliente={row} setActualizar={setActualizar} />
                </TableCell>
                <TableCell>
                  <AgregarCodigoGA cliente={row} setActualizar={setActualizar} />
                </TableCell>
                <TableCell>{row.rut}</TableCell>
                {/*<TableCell>{row.alias}</TableCell>*/}
                <TableCell>{row.banco}</TableCell>
                <TableCell>{row.num_cuenta}</TableCell>
                <TableCell>{formateoFecha(row.fecha_ultima_modificacion)}</TableCell>
                <TableCell>
                  <Box display={'flex'} justifyContent={'center'} alignItems={'center'}>
                    {row.rut == "1-9" ?
                      <EditarClienteOnlySigad actualizar={setActualizar} cliente={row} /> :
                      //SINO
                      <EditarCliente actualizar={setActualizar} cliente={row} />

                    }
                    <LightTooltipComponent
                      title='Deshabilitar cliente'
                      placement={'top'}
                      children={
                        <IconButton
                          sx={{ '& :hover': { transition: 'ease-out 0.3s', color: '#FF4842' } }}
                          children={<BlockRounded fontSize="small" />}
                          onClick={() => updateStatus({
                            _id: row._id,
                            habilitado: false,
                            status: true,
                            usuario_ultima_modificacion: username
                          })}
                        />
                      }
                    />
                  </Box>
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
        !updateLoading && data?.length < 1 &&
        <Box sx={{ height: '50vh', display: 'flex', justifyContent: 'center', width: '100%', alignItems: 'center' }}>
          <Typography>No se encontraron clientes aceptados.</Typography>
        </Box>
      }
      <Box sx={{ display: 'flex', justifyContent: 'end', pt: 5 }}>
        <Pagination
          boundaryCount={1}
          count={length && Math.round(length / 25)}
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

