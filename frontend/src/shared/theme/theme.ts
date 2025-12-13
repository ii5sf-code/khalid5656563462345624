export const theme = {
  colors: {
    primary: '#D9A441', // Rich Gold
    primaryDark: '#8B6B1F', // Darker Gold for contrast/gradients
    primaryLight: '#FFF8E1', // Light Gold background
    secondary: '#2D2D2D', // Dark text as secondary
    
    background: '#FFFFFF',
    backgroundSecondary: '#FAFAFA', 
    
    text: '#1A1A1A', 
    textSecondary: '#757575', 
    textLight: '#A0A0A0', 
    
    border: '#E0E0E0',
    divider: '#F5F5F5',
    
    success: '#4CAF50',
    warning: '#FFC107',
    error: '#D32F2F',
    white: '#FFFFFF',
    black: '#000000',
    
    overlay: 'rgba(0,0,0,0.6)',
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
      color: '#1A1A1A',
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 22,
      fontWeight: '700',
      color: '#1A1A1A',
      letterSpacing: -0.3,
    },
    h3: {
      fontSize: 18,
      fontWeight: '600',
      color: '#1A1A1A',
    },
    body: {
      fontSize: 16,
      color: '#1A1A1A',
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
      shadowColor: "#D9A441",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 2,
    },
    medium: {
      shadowColor: "#D9A441",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 4,
    },
    strong: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 20,
      elevation: 8,
    }
  }
} as const;
