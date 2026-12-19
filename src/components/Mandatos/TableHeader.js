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
    id: 'cliente',
    label: 'Cliente',
    key: "sort_cliente"
  },
  {
    id: 'documentoimpo',
    label: 'Documento ImportaciÃ³n',
  },
  {
    id: 'documentoexpo',
    label: 'Documento ExportaciÃ³n',
  },
  {
    id: 'accion',
    label: 'AcciÃ³n',
  },
  ];

export const TableHeader = ({ onSelectAllClick, rowCount, numSelected, ordenarPor, orden, setSorted }) => {


  return (
    <TableHead>
      <TableRow>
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

