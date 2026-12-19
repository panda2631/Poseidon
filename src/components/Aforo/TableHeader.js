"use client";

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
      id: 'operacion',
      label: 'OperaciÃ³n',
    },
    {
      id: 'cliente',
      label: 'Cliente',
    },
    {
      id: 'aduana',
      label: 'Aduana',
    },
    {
      id: 'nave-manifiesto',
      label: 'Nave/MFTO',
    },
    {
      id: 'tipo-aforo',
      label: 'Tipo Aforo',
    },
    // {
    //   id: 'eta',
    //   label: 'ETA / Efectiva',
    //   key: 'sort_eta'
    // },
    // {
    //   id: 'fecha-din',
    //   label: 'Fecha AcepaciÃ³n DIN',
    //   key: "sort_fecha_aceptacion_din"
    // },
    {
      id: 'fecha',
      label: 'Fecha',
      key: "sort_fecha"
    },
    {
      id: 'documento',
      label: 'Documento'
    },
    {
      id: 'estado',
      label: 'Estado',
      key: "sort_status"
    },
  ];
  
  export const TableHeader = ({ ordenarPor, orden, setSorted }) => {
  
  
    return (
      <TableHead>
        <TableRow>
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
  
