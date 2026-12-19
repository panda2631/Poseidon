'use client';

import { useState } from 'react';

import {
  Box,
  Button,
  Grid,
  Modal,
  Table,
  TableBody,
  TableContainer,
  Typography
} from '@mui/material';

import TableHeader from '@/components/HeaderTable';
import { registro_procesos } from '@/utils/headers';

import RowProceso from './RowProceso';

const getFakeData = () => {
  const cant = Math.floor(Math.random() * 9) + 1;
  const fakeArray = [];

  for (let index = 0; index < cant; index += 1) {
    fakeArray.push({
      id: index,
      fecha: new Date(),
      numero_despacho: '06-29-2021 23.00ManifiestosModificados.xlsx',
      accion: 'Cambio de ETA'
    });
  }

  return fakeArray;
};

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '92%', md: '850px' },
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 3
};

const ModalBot = () => {
  const [open, setOpen] = useState(false);
  const [procesos] = useState(getFakeData);

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="contained">
        Ver Procesos
      </Button>
      <Modal open={open} onClose={() => setOpen(false)}>
        <Box sx={style}>
          <Grid container>
            <Grid item xs={12}>
              <Typography
                color="#00AB55"
                variant="h4"
                sx={{ fontWeight: 'bold' }}
              >
                Registro de procesos
              </Typography>
            </Grid>
            <Grid mt={3} item xs={12}>
              <TableContainer>
                <Table>
                  <TableHeader headers={registro_procesos} noFilter />
                  <TableBody>
                    {procesos.map((proceso) => (
                      <RowProceso key={proceso.id} proceso={proceso} />
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </Box>
      </Modal>
    </>
  );
};

export default ModalBot;
