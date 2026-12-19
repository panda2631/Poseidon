'use client';

import { useState } from 'react';
import NextLink from 'next/link';

import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp';
import {
  Breadcrumbs,
  Container,
  Grid,
  Link,
  Typography
} from '@mui/material';
import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import { styled } from '@mui/material/styles';

import Page from '@/components/Page';
import { shadowContainer } from '@/components/containerStyle';

const actualizaciones = Array.from({ length: 7 }, () => ({
  titulo: 'Titulo',
  descripcion:
    'It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using',
  version: '1.16'
}));

const Accordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  '&:not(:last-child)': {
    borderBottom: 0
  },
  '&:before': {
    display: 'none'
  }
}));

const AccordionSummary = styled((props) => (
  <MuiAccordionSummary
    expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: '0.9rem' }} />}
    {...props}
  />
))(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === 'dark'
      ? 'rgba(255, 255, 255, .05)'
      : 'rgba(0, 0, 0, .03)',
  flexDirection: 'row',
  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
    transform: 'rotate(90deg)'
  },
  '& .MuiAccordionSummary-content': {
    marginLeft: theme.spacing(1)
  }
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
  borderTop: '1px solid rgba(0, 0, 0, .125)'
}));

const ActualizacionesView = () => {
  const [expanded, setExpanded] = useState('panel1');

  const handleChangePanel = (panel) => (newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  return (
    <Page title="Actualizaciones | Workflow Moya">
      <Container maxWidth="xl">
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ fontSize: '14px', marginBottom: '24px' }}
        >
          <Link component={NextLink} underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color="text.primary">
            Actualizaciones
          </Typography>
        </Breadcrumbs>

        <Grid container sx={{ ...shadowContainer, padding: '24px' }}>
          <Grid item xs={12}>
            {actualizaciones.map((tab, i) => (
              <Accordion
                key={`panel${i + 1}`}
                expanded={expanded === `panel${i + 1}`}
                onChange={handleChangePanel(`panel${i + 1}`)}
              >
                <AccordionSummary
                  aria-controls={`panel${i + 1}d-content`}
                  id={`panel${i + 1}d-header`}
                >
                  <Typography sx={{ marginRight: 'auto', fontSize: '16px' }}>
                    Version {tab.version}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography sx={{ fontSize: '14px' }}>{tab.titulo}</Typography>
                  <Typography sx={{ fontSize: '12px' }}>
                    {tab.descripcion}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Grid>
        </Grid>
      </Container>
    </Page>
  );
};

export default ActualizacionesView;
