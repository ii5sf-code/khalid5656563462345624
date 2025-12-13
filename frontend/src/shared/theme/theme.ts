export const theme = {
  colors: {
    primary: '#FB2E5D', // MUZZ-like vibrant pink/red
    primaryLight: '#FFEAF0', // Light background for primary
    secondary: '#2BB4BA', // Teal accent (optional)
    
    background: '#FFFFFF',
    backgroundSecondary: '#F8F9FA', // Very light gray for backgrounds
    
    text: '#2D2D2D', // Dark almost black
    textSecondary: '#757575', // Medium gray
    textLight: '#A0A0A0', // Light gray
    
    border: '#E8E8E8',
    divider: '#F0F0F0',
    
    success: '#00C853',
    warning: '#FFAB00',
    error: '#FF3D00',
    white: '#FFFFFF',
    black: '#000000',
    
    // Gradients or overlays
    overlay: 'rgba(0,0,0,0.4)',
  },
  spacing: {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 48,
  },
  typography: {
    h1: {
      fontSize: 28,
      fontWeight: '700',
      color: '#2D2D2D',
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 22,
      fontWeight: '700',
      color: '#2D2D2D',
      letterSpacing: -0.3,
    },
    h3: {
      fontSize: 18,
      fontWeight: '600',
      color: '#2D2D2D',
    },
    body: {
      fontSize: 16,
      color: '#2D2D2D',
      lineHeight: 24,
    },
    bodySmall: {
      fontSize: 14,
      color: '#757575',
      lineHeight: 20,
    },
    caption: {
      fontSize: 12,
      color: '#A0A0A0',
    },
    button: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    }
  },
  borderRadius: {
    s: 8,
    m: 12,
    l: 20,
    xl: 32,
    round: 9999,
  },
  shadows: {
    soft: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 10,
      elevation: 2,
    },
    medium: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 4,
    },
    strong: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 20,
      elevation: 8,
    }
  }
} as const;
