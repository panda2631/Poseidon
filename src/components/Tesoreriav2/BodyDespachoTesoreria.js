import { TableBody, TableCell, TableRow, Typography } from '@mui/material'
import RowTesoreria from './RowTesoreria'

import SearchIcon from '@mui/icons-material/Search';


export const BodyDespachoTesoreria = ({ despachosPagados, isFetching, setIsFetching }) => {

  return (
    <TableBody>
      {
        Array.isArray(despachosPagados) &&
        despachosPagados.map((despacho) =>
          <RowTesoreria
            despacho={despacho}
            key={despacho._id}
            setIsFetching={setIsFetching}
          />
        )
      }

      {
        isFetching &&
        <TableRow>
          <TableCell colSpan={12} align={'center'}>
            <SearchIcon />
            <Typography>
              Buscando despachos...
            </Typography>
          </TableCell>
        </TableRow>
      }
    </TableBody>
  )
}
