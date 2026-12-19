"use client";

import { useEffect, useState } from "react";
import { Box, Button, Grid, Typography } from "@mui/material";

const Categoria = ({ title, id_categoria, leidos, image, selected, onClick }) => {
  const [cantidad, setCantidad] = useState(0);
  const addedSx = selected ? { backgroundColor: "#f3f4f5" } : {};

  useEffect(() => {
    let mounted = true;
    const getCantidad = async () => {
      try {
        const raw = localStorage.getItem("UserLogged");
        if (!raw) return;
        const user = JSON.parse(raw);
        const { default: clienteAxios } = await import("@/config/axios");
        const result = await clienteAxios.post(`/notificaciones/${user._id}/count`, { no_leidos: leidos, categoria_id: id_categoria });
        if (mounted && result.status === 200) setCantidad(result?.data?.notificaciones || 0);
      } catch (error) {
        if (mounted) setCantidad(0);
      }
    };
    getCantidad();
    return () => { mounted = false; };
  }, [leidos, id_categoria]);

  const imgSrc = image?.src || image;

  return (
    <Button sx={{ width: "100%", p: 0, textTransform: "none" }} onClick={onClick}>
      <Grid item xs={12} my={1} py={3} sx={{ border: "2px solid #f3f4f5", borderRadius: "14px", color: "#000", ...addedSx }}>
        <Grid container>
          <Grid item align="center" xs={3}>
            <Box component="img" src={imgSrc} alt={title} sx={{ width: 40, height: 40 }} />
          </Grid>
          <Grid item my="auto" xs={5}>
            <Typography sx={{ fontSize: { xs: "14px", lg: "16px" } }}>{title}</Typography>
          </Grid>
          <Grid item my="auto" xs={4} align="center">
            <Typography sx={{ fontSize: "12px" }}>
              Total <br />
              <span style={{ fontWeight: "bold" }}>{cantidad}</span>
            </Typography>
          </Grid>
        </Grid>
      </Grid>
    </Button>
  );
};

export default Categoria;
