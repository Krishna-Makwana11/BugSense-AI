import { memo } from 'react';

/**
 * Home-page-only fixed background image component ("/").
 * Unmounts automatically when navigating to /analyze or /history so inner pages
 * render over a lightweight plain dark/light gradient.
 */
const HomeBackground = memo(function HomeBackground({ isDark }) {
  const overlayGradient = isDark
    ? 'linear-gradient(180deg, rgba(3, 10, 18, 0.44) 0%, rgba(3, 10, 18, 0.10) 32%, rgba(3, 10, 18, 0.14) 68%, rgba(3, 10, 18, 0.64) 100%)'
    : 'linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 24%, rgba(255, 255, 255, 0) 76%, rgba(15, 23, 42, 0.24) 100%)';

  return (
    <div
      aria-hidden="true"
      className="home-bg-layer pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <img
        src="/images/bugsense-background.webp"
        alt=""
        decoding="async"
        loading="eager"
        draggable={false}
        className="home-bg-media"
      />
      <div
        className="absolute inset-0"
        style={{ background: overlayGradient }}
      />
    </div>
  );
});

export default HomeBackground;
