"use client";
import { useTheme } from "@mui/material/styles";

export function makeStyles(stylesOrFn) {
  return function useStyles() {
    const theme = useTheme();
    const styles = typeof stylesOrFn === "function" ? stylesOrFn(theme) : (stylesOrFn || {});
    const classes = {};
    for (const key of Object.keys(styles)) {
      classes[key] = key;
    }
    return classes;
  };
}

export function withStyles() {
  return function wrap(Component) {
    return Component;
  };
}

export default makeStyles;
