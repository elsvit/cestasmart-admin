import React from 'react';
import { Avatar, AvatarProps } from '@mui/material';
import DishIcon from '@mui/icons-material/RestaurantMenu';

import { IDish } from '~/types/IDish';
import { addCacheBustingToBucketImage, displayImageSrc } from '~/utils/imageUtils';
import { useResolvedImageUrl } from '~/hooks/useResolvedImageUrl';

interface DishAvatarProps {
  dish: Pick<IDish, 'name' | 'image' | 'thumbnail'>;
  sx?: AvatarProps['sx'];
}

export const DishAvatar: React.FC<DishAvatarProps> = ({ dish, sx }) => {
  const source = dish.thumbnail || dish.image;
  const resolvedImage = useResolvedImageUrl(source);

  return (
    <Avatar src={addCacheBustingToBucketImage(displayImageSrc(resolvedImage, source))} alt={dish.name} sx={sx}>
      <DishIcon />
    </Avatar>
  );
};
