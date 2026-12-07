import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';

interface Props {
  name: string;
  src?: string;
  height: number | string;
}

// Shows the product photo, or a coloured tile with its initial if there is none or it fails to load.
const ProductImage: React.FC<Props> = ({ name, src, height }) => {
  const [failedSrc, setFailedSrc] = useState<string>();
  const hue = (name.charCodeAt(0) * 47) % 360;

  if (src && failedSrc !== src) {
    return (
      <Box component="img" src={src} alt={name} onError={() => setFailedSrc(src)}
        sx={{ height, width: '100%', objectFit: 'cover', display: 'block' }} />
    );
  }
  return (
    <Box aria-hidden sx={{
      height,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: `linear-gradient(135deg, hsl(${hue} 60% 90%), hsl(${(hue + 40) % 360} 55% 80%))`,
    }}>
      <Typography variant="h3" sx={{ color: 'rgba(0,0,0,0.4)', fontWeight: 700 }}>{name.charAt(0).toUpperCase()}</Typography>
    </Box>
  );
};

export default ProductImage;
