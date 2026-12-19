import { Box } from '@mui/material';

const toPoints = (data = [], yField = 'value') => {
  const values = (Array.isArray(data) ? data : [])
    .map((item) => {
      if (typeof item === 'number') return item;
      const value = Number(item?.[yField] ?? item?.value ?? 0);
      return Number.isFinite(value) ? value : 0;
    });

  if (values.length === 0) return [];
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const step = values.length > 1 ? 300 / (values.length - 1) : 0;

  return values.map((value, index) => ({
    x: values.length > 1 ? index * step : 150,
    y: 96 - ((value - min) / range) * 88
  }));
};

const buildLinePath = (points) =>
  points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ');

const buildAreaPath = (points) =>
  `${buildLinePath(points)} L${points[points.length - 1].x.toFixed(2)},100 L${points[0].x.toFixed(2)},100 Z`;

export function TinyArea({ data = [], height = 60, color = '#E5FEEA', line, yField = 'value' }) {
  const points = toPoints(data, yField);
  const stroke = line?.color || '#009933';

  if (points.length === 0) return <Box sx={{ height }} />;

  return (
    <Box sx={{ width: '100%', height }}>
      <svg viewBox="0 0 300 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">
        <path d={buildAreaPath(points)} fill={color} />
        <path d={buildLinePath(points)} fill="none" stroke={stroke} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
    </Box>
  );
}

export function Area({ data = [], height = 600, yField = 'value' }) {
  const points = toPoints(data, yField);

  if (points.length === 0) return <Box sx={{ height: Math.min(height, 320) }} />;

  return (
    <Box sx={{ width: '100%', height: Math.min(height, 420) }}>
      <svg viewBox="0 0 300 100" preserveAspectRatio="none" width="100%" height="100%" role="img" aria-label="Gráfico de facturas">
        <path d={buildAreaPath(points)} fill="rgba(0, 171, 85, 0.14)" />
        <path d={buildLinePath(points)} fill="none" stroke="#00AB55" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </Box>
  );
}
