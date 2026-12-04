// Design Tokens - Twitter/X Inspired Dark Theme
// Centralized design system for consistent styling

export const colors = {
  // Backgrounds
  bg: {
    primary: '#000000',      // Main background - pure black like X
    secondary: '#15202b',    // Sidebar/header background
    tertiary: '#192734',     // Card backgrounds, hover states
    elevated: '#1f2d3d',     // Modals, dropdowns, elevated surfaces
  },

  // Text
  text: {
    primary: '#e7e9ea',      // Primary text - near white
    secondary: '#71767b',    // Secondary text - muted
    tertiary: '#536471',     // Disabled/placeholder text
    inverse: '#000000',      // Text on colored backgrounds
    link: '#1d9bf0',         // Link color - X blue
    linkHover: '#1a8cd8',    // Link hover
  },

  // Accent/Brand
  accent: {
    blue: '#1d9bf0',         // Primary brand blue
    blueHover: '#1a8cd8',
    blueLight: 'rgba(29, 155, 240, 0.1)',
    blueLighter: 'rgba(29, 155, 240, 0.15)',
  },

  // Status/Semantic
  status: {
    success: '#00ba7c',
    successLight: 'rgba(0, 186, 124, 0.1)',
    warning: '#ffb300',
    warningLight: 'rgba(255, 179, 0, 0.1)',
    error: '#f4212e',
    errorLight: 'rgba(244, 33, 46, 0.1)',
    info: '#1d9bf0',
    infoLight: 'rgba(29, 155, 240, 0.1)',
  },

  // Borders
  border: {
    primary: '#2f3336',      // Default borders
    secondary: '#38444d',    // Stronger borders
    focus: '#1d9bf0',        // Focus rings
    input: '#38444d',        // Input borders
    inputFocus: '#1d9bf0',   // Input focus borders
  },

  // Interactive
  interactive: {
    hover: 'rgba(255, 255, 255, 0.03)',
    active: 'rgba(255, 255, 255, 0.06)',
    selected: 'rgba(29, 155, 240, 0.1)',
    disabled: 'rgba(255, 255, 255, 0.02)',
  },

  // Overlay
  overlay: {
    backdrop: 'rgba(0, 0, 0, 0.8)',
    modal: 'rgba(0, 0, 0, 0.6)',
  },

  // Scrollbar
  scrollbar: {
    track: 'transparent',
    thumb: '#38444d',
    thumbHover: '#4e5a65',
  },
};

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  xxl: '24px',
  xxxl: '32px',
};

export const borderRadius = {
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  xxl: '24px',
  full: '9999px',  // Fully rounded like X
};

export const typography = {
  fontFamily: {
    primary: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    mono: 'SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
  },
  fontSize: {
    xs: '12px',
    sm: '13px',
    md: '15px',
    lg: '17px',
    xl: '20px',
    xxl: '24px',
    xxxl: '28px',
    display: '32px',
  },
  fontWeight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    heavy: 800,
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
  letterSpacing: {
    tight: '-0.02em',
    normal: '0',
    wide: '0.02em',
  },
};

export const shadows = {
  sm: '0 1px 2px rgba(0, 0, 0, 0.3)',
  md: '0 4px 6px rgba(0, 0, 0, 0.3)',
  lg: '0 8px 16px rgba(0, 0, 0, 0.4)',
  xl: '0 16px 32px rgba(0, 0, 0, 0.4)',
  focus: '0 0 0 3px rgba(29, 155, 240, 0.3)',
  modal: '0 16px 32px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
};

export const transitions = {
  fast: '120ms ease-out',
  normal: '200ms ease-out',
  slow: '300ms ease-out',
};

export const zIndex = {
  dropdown: 100,
  sticky: 200,
  fixed: 300,
  modalBackdrop: 400,
  modal: 500,
  popover: 600,
  tooltip: 700,
  toast: 800,
};

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  xxl: '1536px',
};

export const layout = {
  sidebarWidth: '280px',
  sidebarCollapsedWidth: '72px',
  headerHeight: '56px',
  maxContentWidth: '960px',
  containerPadding: '16px',
};

// Utility functions
export const getColor = (path) => {
  const keys = path.split('.');
  let value = colors;
  for (const key of keys) {
    value = value[key];
    if (value === undefined) return null;
  }
  return value;
};

// CSS Variable generator for runtime theming
export const cssVariables = Object.entries(colors).reduce((acc, [category, values]) => {
  if (typeof values === 'object' && values !== null) {
    Object.entries(values).forEach(([key, value]) => {
      acc[`--color-${category}-${key}`] = value;
    });
  }
  return acc;
}, {});

// Add other tokens as CSS variables
Object.entries(spacing).forEach(([key, value]) => {
  cssVariables[`--spacing-${key}`] = value;
});

Object.entries(borderRadius).forEach(([key, value]) => {
  cssVariables[`--radius-${key}`] = value;
});

Object.entries(typography.fontSize).forEach(([key, value]) => {
  cssVariables[`--font-size-${key}`] = value;
});

export default {
  colors,
  spacing,
  borderRadius,
  typography,
  shadows,
  transitions,
  zIndex,
  breakpoints,
  layout,
  getColor,
  cssVariables,
};