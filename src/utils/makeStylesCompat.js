"use client";
import createCache from "@emotion/cache";
import { serializeStyles } from "@emotion/serialize";
import { insertStyles } from "@emotion/utils";
import { useTheme } from "@mui/material/styles";

let emotionCache = null;

function getEmotionCache() {
  if (typeof document === "undefined") return null;
  if (!emotionCache) {
    emotionCache = createCache({ key: "mui-compat" });
  }
  return emotionCache;
}

export function makeStyles(stylesOrFn) {
  return function useStyles() {
    const theme = useTheme();
    const styles =
      typeof stylesOrFn === "function" ? stylesOrFn(theme) : stylesOrFn || {};
    const cache = getEmotionCache();
    const classes = {};

    for (const key of Object.keys(styles)) {
      const serialized = serializeStyles([styles[key]], undefined, { theme });
      classes[key] = `${cache?.key || "mui-compat"}-${serialized.name}`;
      if (cache) insertStyles(cache, serialized, false);
    }

    return classes;
  };
}

export function withStyles(stylesOrFn) {
  return function wrap(Component) {
    const useStyles = makeStyles(stylesOrFn);

    function WithStyles(props) {
      const classes = useStyles();
      return (
        <Component
          {...props}
          classes={{ ...classes, ...(props.classes || {}) }}
        />
      );
    }

    WithStyles.displayName = `WithStyles(${
      Component.displayName || Component.name || "Component"
    })`;

    return WithStyles;
  };
}

export default makeStyles;
