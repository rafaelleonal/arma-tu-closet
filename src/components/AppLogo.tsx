import React from 'react';
import { Tenue } from './Tenue';

/** The brand inside the app: Tenue, in the theme's accent. */
export function AppLogo({ size = 44 }: { size?: number }) {
  return <Tenue size={size} />;
}
