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
    id: 'eta',
    label: 'ETA',
    key: 'sort_eta'
  },
  {
    id: 'estado',
    label: 'Estado',
  },
  {
    id: 'estado_carpeta',
    label: 'Estado Carpeta',
  },
  {
    id: 'accion',
    label: '',
  },
];

export const TableHeaderRecepcion = ({ onSelectAllClick, rowCount, numSelected, ordenarPor, orden, setSorted }) => {


  return (
    <TableHead>
      <TableRow>
        <TableCell padding='checkbox' sx={{ paddingY: '6px' }}>
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAllClick}
          />
        </TableCell>
        {headCells.map((headCell) => (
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
        ))}
      </TableRow>
    </TableHead>
  )
}


