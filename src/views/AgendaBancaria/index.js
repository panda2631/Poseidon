'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

import {
  Badge,
  Box,
  Button,
  TextField,
  Paper,
  Container,
  styled,
  Tab,
  Tabs,
  Typography
} from '@mui/material';

import Page from '@/components/Page';
import CreateClientModal from '@/components/agendaBancaria/CreateClientModal';
import CreateClientSigadModal from '@/components/agendaBancaria/CreateClientSigadModal';
import PendingClientsTable from '@/components/agendaBancaria/PendingClientsTable';
import AcceptedClientsTable from '@/components/agendaBancaria/AcceptedClientsTable';
import TablaClientesDeshabilitados from '@/components/agendaBancaria/TablaClientesDeshabilitados';
import useGetDeshabilitados from '@/hooks/api/agenda-bancaria/useGetDeshabilitados';
import useGetPendingClients from '@/hooks/api/agenda-bancaria/useGetPendingClients';
import useGetAcceptedClients from '@/hooks/api/agenda-bancaria/useGetAcceptedClients';

const RootStyle = styled(Page)(({ theme }) => ({
  minHeight: '100%',
  alignItems: 'center',
  paddingBottom: theme.spacing(10)
}));

export default function AgendaBancaria() {
  const params = useParams();
  const rawTabValue = params?.tabValue;
  const tabValueUrl = Array.isArray(rawTabValue) ? rawTabValue[0] : rawTabValue;

  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const { acceptedData, fetchAcceptedData, acceptedLength } = useGetAcceptedClients();
  const { pendingData, fetchPendingData, pendingLength, pendingLoading } = useGetPendingClients();
  const {
    deshabilitadoData,
    fetchDeshabilitadoData,
    deshabilitadoLength,
    deshabilitadoLoading
  } = useGetDeshabilitados();

  function handleChange(_, newValue) {
    setTabValue(newValue);
  }

  async function search(flag = false) {
    const buscar = flag ? '' : searchTerm;
    await fetchAcceptedData({ skip: 0, limit: 25, buscar, status: true, habilitado: true });
    await fetchPendingData({ skip: 0, limit: 25, buscar, status: false, habilitado: true });
    await fetchDeshabilitadoData({ skip: 0, limit: 25, buscar, status: true, habilitado: false });
  }

  useEffect(() => {
    if (tabValueUrl === '1') setTabValue(1);
    if (tabValueUrl === '2') setTabValue(2);
  }, [tabValueUrl]);

  return (
    <RootStyle>
      <Container maxWidth="xl">
        <Paper elevation={2} sx={{ p: 2, mb: 2 }}>
          <Typography sx={{ fontWeight: 'bold' }}>Agenda TEF</Typography>
          <Box sx={{ my: 4, display: 'flex' }}>
            <TextField
              sx={{ minWidth: 180, mr: 1 }}
              name="search"
              id="outlined-search"
              label="Buscar"
              onKeyDown={(e) => e.keyCode === 13 && search()}
              variant="outlined"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
            />
            <Button variant="contained" onClick={() => search()}>
              BUSCAR
            </Button>
            <CreateClientModal reload={() => search(true)} />
            <CreateClientSigadModal reload={() => search(true)} />
          </Box>
        </Paper>

        <Paper elevation={2} sx={{ p: 2 }}>
          <Tabs onChange={handleChange} value={tabValue} scrollButtons="auto">
            <Tab
              style={{ marginRight: '10px' }}
              value={0}
              wrapped
              label={
                <span style={{ padding: '10px 40px', fontSize: '14px' }}>
                  Lista clientes aceptados
                </span>
              }
            />

            <Tab
              style={{ marginRight: '10px' }}
              value={1}
              wrapped
              label={
                <span style={{ padding: '10px 40px', fontSize: '14px' }}>
                  <Badge badgeContent={pendingLength} color="error">
                    <Typography sx={{ mr: 2 }}>Lista clientes pendientes</Typography>
                  </Badge>
                </span>
              }
            />

            <Tab
              style={{ marginRight: '10px' }}
              value={2}
              wrapped
              label={
                <span style={{ padding: '10px 40px', fontSize: '14px' }}>
                  <Badge badgeContent={deshabilitadoLength} color="error">
                    <Typography sx={{ mr: 2 }}>Lista clientes deshabilitados</Typography>
                  </Badge>
                </span>
              }
            />
          </Tabs>

          <TabPanel value={tabValue} index={0}>
            <AcceptedClientsTable
              length={acceptedLength}
              data={acceptedData}
              reload={(val) => fetchAcceptedData(val)}
            />
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <PendingClientsTable
              length={pendingLength}
              loading={pendingLoading}
              data={pendingData}
              reload={(val) => fetchPendingData(val)}
            />
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <TablaClientesDeshabilitados
              length={deshabilitadoLength}
              loading={deshabilitadoLoading}
              data={deshabilitadoData}
              reload={(val) => fetchDeshabilitadoData(val)}
            />
          </TabPanel>
        </Paper>
      </Container>
    </RootStyle>
  );
}

function TabPanel({ children, value, index, ...other }) {
  return (
    <Box
      sx={{ py: 5 }}
      role="tabpanel"
      hidden={value !== index}
      id={`tab-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && children}
    </Box>
  );
}
