import React from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import './zoom.scss';

export interface ZoomProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  minZoom?: number;
  maxZoom?: number;
  step?: number;
  className?: string;
}

const Zoom: React.FC<ZoomProps> = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  minZoom = 0.5,
  maxZoom = 3,
  className = '',
}) => {
  return (
    <Box className={`zoom-controls ${className}`}>
      <IconButton size='small' onClick={onZoomOut} disabled={zoom <= minZoom} className='zoom-controls__button'>
        <Typography variant='h6'>−</Typography>
      </IconButton>

      <IconButton size='small' onClick={onZoomReset} className='zoom-controls__button'>
        <Typography variant='body2'>100%</Typography>
      </IconButton>

      <IconButton size='small' onClick={onZoomIn} disabled={zoom >= maxZoom} className='zoom-controls__button'>
        <Typography variant='h6'>+</Typography>
      </IconButton>
    </Box>
  );
};

export default Zoom;
