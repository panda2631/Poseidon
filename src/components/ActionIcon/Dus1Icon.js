import { SvgIcon } from '@mui/material';

export const Dus1Icon = ({ color, fontSize = "large", bgcolor = "#01AE5C", fontColor = "#FFFFFF" }) => {

  return (
    <SvgIcon
      width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M2 3H22V21H2V3Z" fill={color} />

      <path d="M11.9805 17H13.9561V7.0332H13.7441L9.62207 8.50977V10.1162L11.9805 9.38477V17Z" fill={fontColor} />
    </SvgIcon>
  );
}
