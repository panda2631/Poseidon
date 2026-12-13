'use client';

import { Divider, Drawer, Grid, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Box } from '@mui/material';
import Scrollbars from '@/components/Scrollbars';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import TextSnippetOutlinedIcon from '@mui/icons-material/TextSnippetOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import { ModalFeedback } from './ModalFeedback';
import { useState } from 'react';
import Link from 'next/link';

const DRAWER_WIDTH = 450;

export const MenuSoporte = ({ isOpen, setIsOpen }) => {
  const [show, setShow] = useState(false);
  const handleOpenModalFeedback = () => { setIsOpen(false); setShow(true); };

  return (
    <>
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
              <Typography sx={{ color: '#00AB55', fontWeight: 'bold', width: '100%' }} variant='h4' textAlign='center'>Soporte</Typography>
            </Grid>
            <Grid item xs={12}>
              <List>
                <Divider />
                <ListItem disablePadding>
                  <ListItemButton component={Link} href='/actualizaciones' sx={{ padding: '12px 24px' }}>
                    <ListItemIcon><LightbulbOutlinedIcon /></ListItemIcon>
                    <ListItemText primary="Averigua qué ha cambiado en la plataforma" />
                  </ListItemButton>
                </ListItem>
                <Divider />
                <ListItem disablePadding>
                  <ListItemButton component={Link} href='/documentacion' sx={{ padding: '12px 24px' }}>
                    <ListItemIcon><TextSnippetOutlinedIcon /></ListItemIcon>
                    <ListItemText primary="Examinar la documentación completa" />
                  </ListItemButton>
                </ListItem>
                <Divider />
                <ListItem disablePadding>
                  <ListItemButton sx={{ padding: '12px 24px' }} onClick={handleOpenModalFeedback}>
                    <ListItemIcon><CampaignOutlinedIcon /></ListItemIcon>
                    <ListItemText primary="Danos feedback sobre la plataforma" />
                  </ListItemButton>
                </ListItem>
                <Divider />
              </List>
            </Grid>
          </Grid>
        </Scrollbars>
      </Drawer>
      <ModalFeedback show={show} setShow={setShow} />
    </>
  );
};
