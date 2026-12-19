"use client";

import { TableHead, TableRow, TableCell, Checkbox, TableSortLabel, IconButton } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import LightTooltipComponent from '../Tooltip/LightTooltip';

const headCells = [
  { id: "", label: "", key: "" },
  { id: "despacho", label: "Despacho", key: "sort_despacho" },
  { id: "cliente", label: "Cliente", key: "sort_cliente" },
  { id: "aduana", label: "Aduana", key: "sort_aduana" },
  { id: "nave-manifiesto", label: "Nave/MFTO", key: "sort_nave" },
  { id: "fecha_solicitud", label: "Fecha de solicitud", key: "sort_fecha_solicitud" },
  { id: "eta", label: "ETA", key: "sort_eta" },
  { id: "solicitado_por", label: "Solicitado por" },
  { id: "enviado_a", label: "Enviado a" },
  { id: "estado", label: "Estado" },
  { id: "accion", label: "Refrescar" },
];

export const TableHeader = ({ onSelectAllClick, rowCount, numSelected, ordenarPor, orden, setSorted, refreshTable }) => {
  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox" sx={{ paddingY: "6px" }}>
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
            sx={(theme) => ({
              paddingY: "6px",
              [theme.breakpoints.down("md")]: {
                display: ["aduana", "nave", "manifiesto"].includes(headCell.id) ? "none" : "table-cell",
              },
            })}
          >
            {headCell.key ? (
              <TableSortLabel
                active={ordenarPor === headCell.key}
                direction={orden}
                onClick={() => setSorted(headCell.key)}
              >
                {headCell.label}
              </TableSortLabel>
            ) : (
              headCell.label
            )}
          </TableCell>
        ))}
        {refreshTable && (
          <TableCell>
            <LightTooltipComponent title="Actualizar tabla" placement="top">
              <IconButton onClick={refreshTable}>
                <RefreshIcon />
              </IconButton>
            </LightTooltipComponent>
          </TableCell>
        )}
      </TableRow>
    </TableHead>
  );
};
