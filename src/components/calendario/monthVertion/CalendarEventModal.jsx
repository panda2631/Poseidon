import {
  Dialog,
  DialogContent,
  Typography,
  Grid,
  Box,
  Button,
  IconButton,
  Divider,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';

export default function CalendarEventModal({ open, onClose, event }) {
  if (!event) return null;

  const totalDespachos = event.din_aceptado + event.din_pendiente;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        }
      }}
    >
      <DialogContent sx={{ p: 4 }}>
        {/* Header con Nave y Botones */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            Nave
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<EditIcon />}
              sx={{
                color: '#00b894',
                borderColor: '#00b894',
                textTransform: 'none',
                '&:hover': {
                  borderColor: '#00b894',
                  backgroundColor: 'rgba(0, 184, 148, 0.04)',
                }
              }}
            >
              Modificar ETA
            </Button>
            <Box
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: 2,
                backgroundColor: '#00b8d4',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'white',
                  fontWeight: 600,
                  lineHeight: 1,
                }}
              >
                Valparaíso
              </Typography>
            </Box>

          </Box>
        </Box>

        {/* Título del Manifiesto */}
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
          {event.nombre_nave || 'BUENOS AIRES EXPRESS'} / {event.manifiesto || '264884'}
        </Typography>

        {/* Fechas en Grid */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={3}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              ETA Aduana
            </Typography>
            <Typography variant="body2">
              {new Date(event.fecha_estimada_arribo_aduana).toLocaleDateString('es-ES')}
            </Typography>
          </Grid>
          <Grid item xs={3}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              ETA Puerto
            </Typography>
            <Typography variant="body2">
              {event.eta_puerto || 'Sin fecha'}
            </Typography>
          </Grid>
          <Grid item xs={3}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              Arribo Efectivo
            </Typography>
            <Typography variant="body2">
              {event.fecha_arribo_efectivo
                ? new Date(event.fecha_arribo_efectivo).toLocaleDateString('es-ES')
                : '1/1/2026'}
            </Typography>
          </Grid>
          <Grid item xs={3}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              ETA Modificada
            </Typography>
            <Typography variant="body2">
              {event.eta_modificada || 'Sin fecha'}
            </Typography>
          </Grid>
        </Grid>

        {/* Tabla de DIN */}
        <Box sx={{ backgroundColor: '#f5f5f5', borderRadius: 1, overflow: 'hidden' }}>
          {/* Header de la tabla */}
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr',
            p: 2,
            backgroundColor: '#e0e0e0',
          }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Nombre
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Cantidad
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Ver
            </Typography>
          </Box>

          {/* Fila DIN Aceptadas */}
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr',
            p: 2,
            backgroundColor: 'white',
            borderBottom: '1px solid #e0e0e0',
          }}>
            <Typography variant="body2">DIN Aceptadas</Typography>
            <Typography variant="body2">{event.din_aceptado || 2}</Typography>
            <IconButton size='small' sx={{ width: 'fit-content' }}
              onClick={() => {
                window.open(`/busqueda-calendario/${'calendario'}/${undefined}/${event.manifiesto}/${event.nombre_nave}/${event.nombre_aduana}/${true}`, '_blank');
              }}
              aria-label="filter"
            //size="medium"
            >
              <VisibilityIcon />
            </IconButton>
          </Box>

          {/* Fila DIN Retirados */}
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr',
            p: 2,
            backgroundColor: 'white',
            borderBottom: '1px solid #e0e0e0',
          }}>
            <Typography variant="body2">DIN Retirados</Typography>
            <Typography variant='body2'>{event.din_retirado || ''}</Typography>
            <Box />
          </Box>

          {/* Fila DIN Pendientes */}
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr',
            p: 2,
            backgroundColor: '#ffebee',
            borderBottom: '1px solid #e0e0e0',
          }}>
            <Typography variant="body2">DIN Pendientes</Typography>
            <Typography variant="body2">{event.din_pendiente || 0}</Typography>
            <Box />
          </Box>

          {/* Fila Total Despachos */}
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr',
            p: 2,
            backgroundColor: 'white',
          }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Total Despachos
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {totalDespachos || 2}
            </Typography>
            <IconButton size='small' sx={{ width: 'fit-content' }}
              onClick={() => {
                window.open(`/busqueda-calendario/${'calendario'}/totales/${event.manifiesto}/${event.nombre_nave}/${event.nombre_aduana}`, '_blank');
              }}
              aria-label="filter"
            //size="medium"
            >
              <VisibilityIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}