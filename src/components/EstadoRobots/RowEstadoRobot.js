'use client';

import { Fragment } from 'react';

import { Chip, TableCell, TableRow } from '@mui/material';

import { formatearFechaRestarHora } from '@/components/GenericActions';

const sx = { fontSize: { xs: 12, lg: 14 } };

const correctChip = {
  backgroundColor: 'rgba(0, 171, 85, 0.2)',
  color: '#00AB55',
  width: '95px',
  fontSize: '11px'
};
const failedChip = {
  backgroundColor: 'rgba(255,0,0,0.2)',
  color: '#FF0000',
  width: '95px',
  fontSize: '11px'
};
const runingChip = {
  backgroundColor: 'rgba(255,127,80,0.2)',
  color: '#FF8A13',
  width: '95px',
  fontSize: '11px'
};
const noStatusChip = {
  backgroundColor: 'rgba(33, 43, 54, 0.2)',
  color: '#637381',
  width: '95px',
  fontSize: '11px'
};
const stoppedChip = {
  backgroundColor: 'rgba(139,0,0, 0.2)',
  color: '#8B0000',
  width: '95px',
  fontSize: '11px'
};

const estadoRobotLabel = (state) => {
  if (state === 'Successful') return 'Terminado';
  if (state === 'Faulted') return 'Falló';
  if (state === 'Running') return 'Procesando';
  if (state === 'Stopped') return 'Detenido';
  return 'En Espera';
};

const estadoRobotSx = (state) => {
  if (state === 'Successful') return correctChip;
  if (state === 'Faulted') return failedChip;
  if (state === 'Running') return runingChip;
  if (state === 'Stopped') return stoppedChip;
  return noStatusChip;
};

const RowEstadoRobot = ({ robot }) => {
  const { ReleaseName, StartTime, EndTime, State } = robot || {};

  return (
    <Fragment>
      <TableRow hover sx={{ align: 'left', cursor: 'pointer' }}>
        <TableCell sx={{ fontWeight: 'bold', ...sx }}>{ReleaseName}</TableCell>

        <TableCell sx={{ width: { xs: '120px', lg: 'auto' }, ...sx }}>
          Numero Despacho
        </TableCell>

        <TableCell sx={{ width: { xs: '120px', lg: 'auto' }, ...sx }}>
          Mensaje Inscripción
        </TableCell>

        <TableCell sx={{ width: { xs: '120px', lg: 'auto' }, ...sx }}>
          {StartTime === '1970-01-01T00:00:00.000Z'
            ? 'Por procesar'
            : formatearFechaRestarHora(StartTime, 3)}
        </TableCell>

        <TableCell sx={{ width: { xs: '120px', lg: 'auto' }, ...sx }}>
          {EndTime === '1970-01-01T00:00:00.000Z'
            ? 'Por procesar'
            : formatearFechaRestarHora(EndTime, 3)}
        </TableCell>

        <TableCell sx={{ width: { xs: '120px', lg: 'auto' }, ...sx }}>
          <Chip
            style={{ marginBottom: '5px' }}
            sx={estadoRobotSx(State)}
            label={estadoRobotLabel(State)}
          />
        </TableCell>
      </TableRow>
    </Fragment>
  );
};

export default RowEstadoRobot;
