/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface BrandLogoProps {
  className?: string;
}

/**
 * Circular logo emblem for PlanetAI Hub (/logo.png)
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'h-7 w-7 shrink-0',
}) => {
  return (
    <div className={`rounded-full overflow-hidden flex items-center justify-center bg-white shadow-2xs border border-slate-200/80 ${className}`}>
      <img
        src="/logo.png"
        alt="PlanetAI Hub Logo"
        className="h-full w-full object-cover"
      />
    </div>
  );
};
