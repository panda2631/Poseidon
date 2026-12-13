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
    id: 'despacho',
    label: 'Despacho',
    key: "sort_despacho"
  },
  {
    id: 'operacion',
    label: 'OperaciÃ³n',
    key: "sort_operacion"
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
    id: 'fecha_recepcion',
    label: 'CreaciÃ³n',
  },
  {
    id: 'eta',
    label: 'ETA',
    key: 'sort_eta'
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
    id: 'fecha_solicitud',
    label: 'Fecha de solicitud',
    key: 'sort_fecha_solicitud'
  },
  {
    id: 'eta',
    label: 'ETA',
    key: 'sort_eta'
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

        {!modulo &&
          <TableCell padding='checkbox' sx={{ paddingY: '6px' }}>
            <Checkbox
              color="primary"
              indeterminate={numSelected > 0 && numSelected < rowCount}
              checked={rowCount > 0 && numSelected === rowCount}
              onChange={onSelectAllClick}
            />
          </TableCell>
        }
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


