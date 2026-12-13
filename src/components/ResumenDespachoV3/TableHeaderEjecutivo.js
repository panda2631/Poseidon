import {
  Checkbox,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
} from '@mui/material';


const headCells = [
  { id: 'despacho', label: 'Despacho', props: {}, key: 'sort_despacho' },
  { id: 'operacion', label: 'Operacion', props: {}, key: 'sort_operacion' },
  { id: 'cliente', label: 'Cliente', props: {}, key: 'sort_cliente' },
  { id: 'pedidor', label: 'Pedidor', props: {}, key: 'sort_pedidor' },
  { id: 'aduana', label: 'Aduana', props: {}, key: 'sort_aduana' },
  { id: 'fecha_recepcion', label: 'CreaciÃ³n', key: 'sort_creacion' },
  { id: 'ETA', label: 'ETA', props: {}, key: 'sort_eta' },
  { id: 'estado', label: 'Estado', props: {}, key: 'sort_estado' },
  { id: 'documentos', label: 'Documentos', props: {} },
  { id: "accion", props: {}, key: "" }
]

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

