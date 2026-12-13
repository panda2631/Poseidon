'use client';

import { Divider, Drawer, Grid, List, ListItem, ListItemText, Typography } from '@mui/material';
import Scrollbars from '@/components/Scrollbars';
import { Fragment } from 'react';

const DRAWER_WIDTH = 450;

export const MenuBL = ({ isOpen, setIsOpen, avisobl }) => {
  return (
    <Drawer
      anchor="right"
      open={!!isOpen}
      variant="temporary"
      onClose={() => setIsOpen(false)}
      sx={{ zIndex: 1100 }}
      PaperProps={{ sx: { width: { xs: '90vw', sm: DRAWER_WIDTH }, background: (theme) => theme.palette.background.default } }}
    >
      <Scrollbars>
        <Grid container justifyContent='space-between' sx={{ p: '100px 0' }}>
          <Grid item xs={12} mb={3} sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography sx={{ color: '#237FDB', fontWeight: 'bold', width: '100%' }} variant='h4' textAlign='center'>DOCUMENTOS BL</Typography>
          </Grid>
          <Grid item xs={12}>
            <List>
              {(avisobl && avisobl.length > 0) ? avisobl.map((item, idx) => (
                <Fragment key={idx}>
                  <ListItem>
                    <ListItemText primary={
                      <Fragment>
                        <Typography sx={{ fontWeight: '700' }}>Nro Despacho: {item?.numero_despacho}</Typography>
                        <Typography sx={{ fontWeight: '700' }}>Fecha Subida: {item?.fecha_subida}</Typography>
                        <Typography sx={{ fontWeight: '700' }}>Tipo BL: {item?.titulo}</Typography>
                      </Fragment>
                    } />
                  </ListItem>
                  <Divider sx={{ marginBottom: '1.5rem', borderWidth: '1px', borderColor: '#00000087' }} />
                </Fragment>
              )) : (
                <Typography sx={{ width: '100%' }} textAlign='center'>No se encontraron BL subidos en los últimos 7 días</Typography>
              )}
            </List>
          </Grid>
        </Grid>
      </Scrollbars>
    </Drawer>
  );
};
