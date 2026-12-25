import React from 'react';

export const BOOT_ANIMATION_SRC =
  '/assets/aistudio/Grabaci_n_2026-12-23_191726_bcb7427c.mp4';

interface BootAnimationProps {
  onComplete?: () => void;
}

export const BootAnimation: React.FC<BootAnimationProps> = ({ onComplete }) => {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center overflow-hidden bg-black">
      <video
        src={BOOT_ANIMATION_SRC}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={onComplete}
        onError={onComplete}
        className="h-full w-full object-cover"
        aria-label="Nexus One boot animation"
      />
    </div>
  );
};
