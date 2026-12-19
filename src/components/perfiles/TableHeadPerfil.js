'use client';

import { TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';

export const TableHeadPerfil = ({ headers, noFilter }) => (
  <TableHead>
    <TableRow>
      {headers &&
        headers.map((header) => (
          <TableCell key={header.title} {...header.props}>
            {header.key && !noFilter ? (
              <TableSortLabel>{header.title}</TableSortLabel>
            ) : (
              header.title
            )}
          </TableCell>
        ))}
    </TableRow>
  </TableHead>
);
