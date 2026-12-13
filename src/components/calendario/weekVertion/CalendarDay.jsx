import { Box, Typography, ListItem } from '@mui/material';

export default function DayRow({
  shipName,
  quantity,
  totalQuantity,
  isHighlighted = false,
  onClick,
}) {
  return (
    <ListItem
      disableGutters
      onClick={onClick}
      sx={{
        cursor: onClick ? 'pointer' : 'default',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 1,
        py: 0.5,
        mb: 0.5,
        borderRadius: 1,
        bgcolor: isHighlighted ? '#e0e0e0' : '#ffffff',
        '&:hover': onClick
          ? { bgcolor: '#eeeeee' }
          : undefined,
      }}
    >
      {/* NOMBRE NAVE */}
      <Typography
        variant="caption"
        sx={{
          fontWeight: 600,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '70%',
        }}
      >
        {shipName}
      </Typography>

      {/* CANTIDADES */}
      <Typography
        variant="caption"
        sx={{
          ml: 1,
          flexShrink: 0,
          color: 'text.secondary',
        }}
      >
        {quantity} / {totalQuantity}
      </Typography>
    </ListItem>
  );
}
