"use client";
import { IconButton, TableCell, TableHead, TableRow, TableSortLabel, Checkbox } from '@mui/material';
import PropTypes from 'prop-types'
import LightTooltipComponent from './Tooltip/LightTooltip';

//icons
import RefreshIcon from '@mui/icons-material/Refresh';


const TableHeader = ({ onSelectAllClick = null, rowCount, numSelected, headers, ordenarPor, orden, setSorted, noFilter, refreshTable }) => {

  function actualizarTabla() {
    if (refreshTable)
      refreshTable()
  }


  return (
    <TableHead >
      <TableRow>
        {onSelectAllClick !== null &&
          <TableCell padding='checkbox' sx={{ paddingY: '6px' }}>
            <Checkbox
              color="primary"
              indeterminate={numSelected > 0 && numSelected < rowCount}
              checked={rowCount > 0 && numSelected === rowCount}
              onChange={onSelectAllClick}
            />
          </TableCell>
        }
        {
          headers &&
          headers.map(header =>
            <TableCell key={header.title} {...header.props}>
              {header.key && !noFilter ?
                <TableSortLabel
                  active={ordenarPor === header.key}
                  direction={orden}
                  onClick={setSorted(header?.key)}
                >
                  {header.title}
                </TableSortLabel>
                :
                header.title
              }
            </TableCell>
          )
        }
        {
          refreshTable &&
          <TableCell>
            <LightTooltipComponent
              title={'Actualizar tabla'}
              placement={'top'}
              children={<IconButton onClick={actualizarTabla} children={<RefreshIcon />} />}
            />
          </TableCell>
        }
      </TableRow>
    </TableHead>
  );
}

TableHeader.propTypes = {
  headers: PropTypes.array.isRequired,
  ordenarPor: PropTypes.string,
  orden: PropTypes.string,
  setSorted: PropTypes.func,
  noFilter: PropTypes.bool,
}

export default TableHeader;

