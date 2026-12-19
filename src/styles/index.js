import { Button, alpha, InputBase, styled, TableCell, tableCellClasses, Select } from '@mui/material';
import { withStyles } from '@/utils/makeStylesCompat';


export const ColorButtonGrey = withStyles((theme) => ({
    root: {
        background: '#637381',
        border: 'none',
        color: '#FFF',

      "&:hover": {
        background: '#637381',
        border: 'none',
      },
    },
  }))(Button);


  export const SecondaryTableHeader = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
      backgroundColor: "transparent",
      border:"1px solid #F4F6F8",
      
      borderRadius: "6px",
    },
    
}));

export const GreySelect  = withStyles((theme) => ({
  select:{
      padding: '4px 10px',
      border: 'none',
      backgroundColor: '#919eab3d',
      borderRadius: '8px',
      '&:focus': {
          boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
          
        },
  }
}))(Select);

export const GreyInputModificarDespacho  = withStyles((theme) => ({
  input:{
      padding: '4px 10px',
      border: 'none',
      backgroundColor: 'rgba(145, 158, 171, 0.24)',
      borderRadius: '8px',
      fontSize: '14px',
      width: '110px',
      '&:focus': {
          boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
          borderColor: theme.palette.primary.main,
        },
  }
}))(InputBase);

export const GreyInput = withStyles((theme) => ({
  input:{
      padding: '4px 10px',
      border: 'none',
      backgroundColor: 'rgba(145, 158, 171, 0.24)',
      borderRadius: '8px',
      fontSize: '14px',
      '&:focus': {
          boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
          borderColor: theme.palette.primary.main,
        },
  }
}))(InputBase);