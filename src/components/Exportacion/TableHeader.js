"use client";

import {
  Checkbox,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
} from '@mui/material';
import useSort from '@/hooks/useSort';

const headCells = [
  {
    id: 'numero_despacho',
    label: 'Despacho',
    key: "sort_numero_despacho"
  },
  {
    id: 'operacion',
    label: 'OperaciÃ³n'
  },
  {
    id: 'cliente',
    label: 'Cliente',
    key: "sort_nombre_cliente"
  },
  {
    id: 'aduana',
    label: 'Aduana',
    key: "sort_nombre_aduana"
  },
  {
    id: 'nave',
    label: 'Nave',
    key: "sort_nave"
  },
  {
    id: 'num_acepta',
    label: 'Nro. DUS',
    key: 'sort_num_acepta'
  },
  {
    id: 'fecha_recepcion',
    label: 'Fecha Recepcion',
    key: 'sort_fecha_recepcion'
  },
  {
    id: 'fecha_dus_tipo1',
    label: 'Fecha Dus 1',
    key: 'sort_fecha_dus_tipo1'
  },
  {
    id: 'fecha_dus_tipo2',
    label: 'Fecha Dus 2',
    key: 'sort_fecha_dus_tipo2'
  },
  {
    id: 'Doc',
    label: 'DUS',
  },
  {
    id: 'accion',
    label: '',
  },
];

const headCellsModulo = [
  {
    id: 'despacho',
    label: 'Despacho',
    key: "sort_despacho"
  },
  {
    id: 'cliente',
    label: 'Cliente',
    key: "sort_cliente"
  },
  {
    id: 'aduana',
    label: 'Aduana',
    key: "sort_aduana"
  },
  {
    id: 'nave-manifiesto',
    label: 'Nave/MFTO',
    key: "sort_nave"
  },
  {
    id: 'encargados',
    label: 'Encargados',
  },
  {
    id: 'eta',
    label: 'ETA',
    key: 'sort_eta'
  },
  {
    id: 'fecha_recepcion',
    label: 'Fecha de solicitud',
  },
  {
    id: 'solicitado_por',
    label: 'Solicitado por',
  },
  {
    id: 'enviado_a',
    label: 'Enviado a',
  },
  {
    id: 'estado',
    label: 'Estado',
  },
  {
    id: 'accion',
    label: '',
  },
];

export const TableHeader = ({ onSelectAllClick, rowCount, numSelected, ordenarPor, orden, setSorted, modulo }) => {


  return (
    <TableHead>
      <TableRow>

        {/* {!modulo &&
          <TableCell padding='checkbox' sx={{ paddingY: '6px' }}>
            <Checkbox
              color="primary"
              indeterminate={numSelected > 0 && numSelected < rowCount}
              checked={rowCount > 0 && numSelected === rowCount}
              onChange={onSelectAllClick}
            />
          </TableCell>
        } */}
        {!modulo ?
          headCells.map((headCell) => (
            <TableCell
              key={headCell.id}
              sx={theme => ({
                paddingY: '6px',
                [theme.breakpoints.down('md')]: {
                  display: headCell.id === 'aduana' || headCell.id === 'nave' || headCell.id === 'manifiesto' ? 'none' : 'table-cell',
                }
              })
              }
            >
              {headCell.key
                ?
                <TableSortLabel
                  active={ordenarPor === headCell.key}
                  direction={orden}
                  onClick={() => setSorted(headCell.key)}
                >
                  {headCell.label}
                </TableSortLabel>
                :
                headCell.label
              }
            </TableCell>
          ))
          :
          headCellsModulo.map((headCell) => (
            <TableCell
              key={headCell.id}
              sx={theme => ({
                paddingY: '6px',
                [theme.breakpoints.down('md')]: {
                  display: headCell.id === 'aduana' || headCell.id === 'nave' || headCell.id === 'manifiesto' ? 'none' : 'table-cell',
                }
              })
              }
            >
              {headCell.key
                ?
                <TableSortLabel
                  active={ordenarPor === headCell.key}
                  direction={orden}
                  onClick={() => setSorted(headCell.key)}
                >
                  {headCell.label}
                </TableSortLabel>
                :
                headCell.label
              }
            </TableCell>
          ))
        }
      </TableRow>
    </TableHead>
  )
}


