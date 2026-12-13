import { styled } from '@mui/material/styles';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';


const StyledLightTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: theme.palette.common.white,
        color: 'rgba(0, 0, 0, 0.87)',
        boxShadow: theme.shadows[1],
        fontSize: 11,
    },
}));


export function LightTooltip({ title, children, placement, ...rest }) {
    return (
        <StyledLightTooltip title={title} placement={placement} {...rest}>
            {children}
        </StyledLightTooltip>
    )
}

export default function LightTooltipComponent({ title, children, placement, ...rest }) {
    return (
        <LightTooltip title={title} placement={placement} {...rest}>
            {children}
        </LightTooltip>
    )
}
