'use client';

import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  IconButton,
  Tooltip,
  Typography
} from '@mui/material';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RestoreFromTrashIcon from '@mui/icons-material/RestoreFromTrash';

const TableRowHistoriaDocumentos = ({
  documentos,
  documentoSeleccionado,
  onSeleccionarDocumento,
  onEliminarDocumento,
  onHabilitarDocumento
}) => {
  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Documento</TableCell>
          <TableCell>Titulo</TableCell>
          <TableCell>Usuario creación</TableCell>
          <TableCell>Fecha creación</TableCell>
          <TableCell>Usuario eliminación</TableCell>
          <TableCell>Fecha eliminación</TableCell>
          <TableCell>Estado</TableCell>
          <TableCell align="right">Acciones</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {documentos.map((doc, i) => {
          const estaEliminado = doc.enabled === false;
          const estaSeleccionado = documentoSeleccionado?.url === doc.url;

          const nombre = doc.nombre || 'Sin nombre';

          return (
            <TableRow
              key={doc._id || doc.url || i}
              sx={{
                bgcolor: estaEliminado
                  ? 'grey.200'
                  : estaSeleccionado
                  ? 'grey.300'
                  : '#e8f5e9'
              }}
            >
              <TableCell>
                <Typography
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    textDecoration: estaEliminado ? 'line-through' : 'none',
                    color: estaEliminado ? 'text.disabled' : 'text.primary'
                  }}
                >
                  <InsertDriveFileIcon
                    fontSize="small"
                    color={estaEliminado ? 'disabled' : 'primary'}
                  />
                  {nombre}
                </Typography>
              </TableCell>

              <TableCell>
                <Typography
                  variant="body2"
                  color={estaEliminado ? 'text.disabled' : 'text.primary'}
                >
                  {doc.titulo || ''}
                </Typography>
              </TableCell>

              <TableCell>
                <Typography
                  variant="body2"
                  color={estaEliminado ? 'text.disabled' : 'text.primary'}
                >
                  {doc.usuario || ''}
                </Typography>
              </TableCell>

              <TableCell>
                <Typography
                  variant="body2"
                  color={estaEliminado ? 'text.disabled' : 'text.primary'}
                >
                  {doc.fecha_creacion || ''}
                </Typography>
              </TableCell>

              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  {estaEliminado ? doc.usuario_delete || '' : ''}
                </Typography>
              </TableCell>

              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  {estaEliminado ? doc.fecha_delete || '' : ''}
                </Typography>
              </TableCell>

              <TableCell>
                <Typography
                  variant="body2"
                  sx={{
                    color: estaEliminado ? 'text.disabled' : 'success.main',
                    fontWeight: 500
                  }}
                >
                  {estaEliminado ? 'Eliminado' : 'Activo'}
                </Typography>
              </TableCell>

              <TableCell align="right">
                <Tooltip title="Ver documento">
                  <span>
                    <IconButton onClick={() => onSeleccionarDocumento(doc)}>
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>

                {!estaEliminado && (
                  <Tooltip title="Eliminar documento">
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        onEliminarDocumento(doc);
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}

                {estaEliminado && (
                  <Tooltip title="Restaurar documento">
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        onHabilitarDocumento(doc);
                      }}
                    >
                      <RestoreFromTrashIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};

export default TableRowHistoriaDocumentos;
