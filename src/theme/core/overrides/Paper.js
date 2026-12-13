// ----------------------------------------------------------------------

export default function Paper({ theme }) {
  return {
    MuiPaper: {
      defaultProps: {
        elevation: 0
      },

      styleOverrides: {
        root: {
          '&.MuiAutocomplete-paper': {
            boxShadow: theme.shadows[25].z20
          }
        }
      }
    }
  };
}
