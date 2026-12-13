'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Box, Button, Container, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

import Page from '@/components/Page';
import { MotionContainer, varBounceIn } from '@/components/Animate';
import tenant from '@/tenants';

// ----------------------------------------------------------------------

const RootStyle = styled(Page)(({ theme }) => ({
  display: 'flex',
  minHeight: '100%',
  alignItems: 'center',
  paddingTop: theme.spacing(15),
  paddingBottom: theme.spacing(10)
}));

const illustration = tenant.assets?.illustration404;
const homeRoute = tenant.auth?.defaultHome || '/';

// ----------------------------------------------------------------------

export default function Page404View() {
  return (
    <RootStyle title={`404 Página no encontrada | ${tenant.name}`}>
      <Container>
        <MotionContainer initial="initial" open>
          <Box sx={{ maxWidth: 480, margin: 'auto', textAlign: 'center' }}>
            <motion.div variants={varBounceIn}>
              <Typography variant="h3" gutterBottom>
                Ups, no encontramos la página que buscas!
              </Typography>
            </motion.div>
            <Typography sx={{ color: 'text.secondary' }}>
              No encontramos la página que buscas, puede que te equivocaras al
              ingresar la URL?
            </Typography>

            {illustration && (
              <Box
                component={motion.img}
                variants={varBounceIn}
                alt="404"
                src={illustration}
                sx={{ width: '100%', maxHeight: 240, my: { xs: 5, sm: 10 } }}
              />
            )}

            <Button
              component={Link}
              href={homeRoute}
              size="large"
              variant="contained"
            >
              Volver al inicio
            </Button>
          </Box>
        </MotionContainer>
      </Container>
    </RootStyle>
  );
}
