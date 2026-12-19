'use client';

import { Container, Grid } from '@mui/material';

import Bot from '@/components/Bot';
import Page from '@/components/Page';

const BotStatus = () => (
  <Page title="Estado de los Bots | Workflow Moya">
    <Container maxWidth="xl">
      <Grid container sx={{ overflowX: 'auto' }}>
        <Bot bot />
        <Bot bot />
        <Bot bot />
        <Bot />
        <Bot />
        <Bot bot />
        <Bot bot />
        <Bot bot />
      </Grid>
    </Container>
  </Page>
);

export default BotStatus;
