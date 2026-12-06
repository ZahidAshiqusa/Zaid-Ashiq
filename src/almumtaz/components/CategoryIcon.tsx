import React from 'react';
import {
  Bike,
  Droplets,
  Fan,
  Flame,
  GlassWater,
  Smartphone,
  Snowflake,
  Sparkles,
  Tv,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';

export const CategoryIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-5 h-5',
}) => {
  switch (name) {
    case 'Wind':
      return <Wind className={className} />;
    case 'Snowflake':
      return <Snowflake className={className} />;
    case 'Tv':
      return <Tv className={className} />;
    case 'Waves':
      return <Waves className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'Droplets':
      return <Droplets className={className} />;
    case 'Fan':
      return <Fan className={className} />;
    case 'GlassWater':
      return <GlassWater className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'Bike':
      return <Bike className={className} />;
    default:
      return <Zap className={className} />;
  }
};
