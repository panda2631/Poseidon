import { IconButton } from "@mui/material";
import { LightTooltip } from "@/components/Tooltip/LightTooltip";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const OpenDetail = () => {


  return (
    <>
      <LightTooltip title="Desplegar seguimiento" placement="top">
        <IconButton size='small'>
          <ExpandMoreIcon />
        </IconButton>
      </LightTooltip>
    </>
  )
};


export default OpenDetail;
