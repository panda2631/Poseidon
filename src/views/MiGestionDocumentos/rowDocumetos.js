'use client';

import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DeleteIcon from '@mui/icons-material/Delete';

const TableRowDocumentos = ({
  documentos,
  documentoSeleccionado,
  onSeleccionarDocumento,
  onEliminarDocumento
}) => {
  return (
    <Box>
      {documentos.map((doc, i) => {
        const estaEliminado = doc.enabled === false;
        const estaSeleccionado = documentoSeleccionado?.url === doc.url;

        let backgroundColor = 'grey.100';
        if (estaEliminado) {
          backgroundColor = 'grey.200';
        } else if (estaSeleccionado) {
          backgroundColor = 'grey.300';
        } else {
          backgroundColor = '#e8f5e9';
        }

        return (
          <Box
            key={doc._id || doc.url || i}
            onClick={() => {
              if (!estaEliminado) {
                onSeleccionarDocumento(doc);
              }
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              p: 1,
              borderRadius: 1,
              cursor: estaEliminado ? 'default' : 'pointer',
              bgcolor: backgroundColor,
              '&:hover': {
                bgcolor:
                  !estaEliminado && !estaSeleccionado ? 'grey.300' : undefined
              }
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <InsertDriveFileIcon
                fontSize="small"
                color={estaEliminado ? 'disabled' : 'primary'}
              />
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    textDecoration: estaEliminado ? 'line-through' : 'none',
                    color: estaEliminado ? 'text.disabled' : 'text.primary'
                  }}
                >
                  {doc.nombre || `${doc.titulo} ${doc.fecha_creacion}`}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {estaEliminado
                    ? `Eliminado por ${doc.usuario_delete || 'Desconocido'} — ${doc.fecha_delete || 'Sin fecha'}`
                    : `${doc.usuario || 'Desconocido'} — ${doc.fecha_creacion || 'Sin fecha'}`}
                </Typography>
              </Box>
            </Box>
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
          </Box>
        );
      })}
    </Box>
  );
};

export default TableRowDocumentos;
