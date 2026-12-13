'use client';

import PropTypes from 'prop-types';
import { useEffect, useRef } from 'react';
import { motion, useAnimation, useInView } from 'framer-motion';
import { Box } from '@mui/material';

// ----------------------------------------------------------------------

MotionInView.propTypes = {
  children: PropTypes.node,
  variants: PropTypes.object,
  transition: PropTypes.object,
  triggerOnce: PropTypes.bool,
  threshold: PropTypes.oneOfType([PropTypes.number, PropTypes.array])
};

export default function MotionInView({
  children,
  variants,
  transition,
  triggerOnce = true,
  threshold,
  ...other
}) {
  const controls = useAnimation();
  const ref = useRef(null);
  const amount =
    typeof threshold === 'number' ? threshold : 0;
  const inView = useInView(ref, { amount, once: triggerOnce });

  useEffect(() => {
    if (!variants) return;
    const states = Object.keys(variants);
    controls.start(inView ? states[1] : states[0]);
  }, [controls, inView, variants]);

  return (
    <Box
      ref={ref}
      component={motion.div}
      initial={variants ? Object.keys(variants)[0] : undefined}
      animate={controls}
      variants={variants}
      transition={transition}
      {...other}
    >
      {children}
    </Box>
  );
}
