import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { IconButton } from '@mui/material';
import LightTooltipComponent from '@/components/Tooltip/LightTooltip';
const LightTooltip = LightTooltipComponent;
import checkCircleDapi from '@/icons/MiGestion/check-circle-gray-dapi.svg';

const tableStyles = { tableRow: {}, cellText: {}, chip: {}, chipSecondary: {}, eye: {}, chipError: {}, circularProgress: { color: '#2766A9' } };

export const TerminadoIcon = () => {
  return (
    <LightTooltip title='Solicitud Terminada' placement='top'>
      <IconButton>
        <CheckCircleOutlineIcon sx={tableStyles.eye} />
      </IconButton>
    </LightTooltip>
  );
};
