import {
  Checkbox,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
} from '@mui/material';

const headCells = [
  {
    id: 'despacho',
    label: 'Despacho',
    key: "sort_despacho"
  },
  {
    id: 'cliente',
    label: 'Cliente',
  },
  {
    id: 'nave-manifiesto',
    label: 'Nave/MFTO',
  },
  {
    id: 'aduana',
    label: 'Aduana',
  },
  {
    id: 'tipo-operacion',
    label: 'Tipo Operacion',
  },
  {
    id: 'eta',
    label: 'ETA / Efectiva',
    key: 'sort_eta'
  },
  {
    id: 'fecha-din',
    label: 'Fecha AcepaciÃ³n DIN',
    key: "sort_fecha_aceptacion_din"
  },
  {
    id: 'fecha-pago',
    label: 'Fecha Pago',
    key: "sort_fecha_pago"
  },
  {
    id: 'dias-retraso',
    label: 'Dias de Retraso',
    key: "sort_retraso"
  },
  {
    id: 'accion',
    label: '',
  },
];

export const TableHeader = ({ onSelectAllClick, rowCount, numSelected, ordenarPor, orden, setSorted }) => {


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
        {headCells.map((headCell, index) => (
          <TableCell
            key={index}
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

