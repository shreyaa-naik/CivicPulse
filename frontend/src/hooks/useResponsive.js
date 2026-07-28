import { useState, useEffect } from 'react';
import { breakpoints } from '../styles/designSystem';

export const useResponsive = () => {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowSize.width < parseInt(breakpoints.md);
  const isTablet = windowSize.width >= parseInt(breakpoints.md) && windowSize.width < parseInt(breakpoints.lg);
  const isDesktop = windowSize.width >= parseInt(breakpoints.lg);

  return {
    windowSize,
    isMobile,
    isTablet,
    isDesktop,
    breakpoints,
  };
};
