import React from 'react';
import { Box, Typography } from '@mui/material';

// The backend stores no images, so draw a coloured tile with the product's initial.
const ProductImage: React.FC<{ name: string; height: number | string }> = ({ name, height }) => (
  <Box
    aria-hidden
    sx={{
      height,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: `linear-gradient(135deg, hsl(${(name.charCodeAt(0) * 47) % 360} 60% 88%), hsl(${(name.charCodeAt(0) * 47 + 40) % 360} 60% 78%))`,
    }}
  >
    <Typography variant="h2" sx={{ color: 'rgba(0,0,0,0.45)', fontWeight: 700 }}>
      {name.charAt(0).toUpperCase()}
    </Typography>
  </Box>
);

export default ProductImage;
