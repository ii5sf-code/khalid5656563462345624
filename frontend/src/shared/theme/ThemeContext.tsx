// Theme Context with Dark Mode support
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Light theme colors
export const lightTheme = {
    primary: '#00897B',
    primaryLight: '#E0F2F1',
    primaryDark: '#00695C',
    secondary: '#FF4458',
    background: '#FFFFFF',
    surface: '#F5F5F5',
    card: '#FFFFFF',
    text: '#1A1A1A',
    textSecondary: '#666666',
    textLight: '#999999',
    border: '#E0E0E0',
    error: '#FF5252',
    success: '#4CAF50',
    warning: '#FF9800',
    gold: '#FFD700',
    overlay: 'rgba(0,0,0,0.5)',
    gradient: ['#00897B', '#00695C'],
    tabBar: '#FFFFFF',
    tabBarInactive: '#999999',
    inputBackground: '#F5F5F5',
    messageBubbleSent: '#00897B',
    messageBubbleReceived: '#F0F0F0',
    messageTextSent: '#FFFFFF',
    messageTextReceived: '#1A1A1A',
};

// Dark theme colors
export const darkTheme = {
    primary: '#26A69A',
    primaryLight: '#1D3D3A',
    primaryDark: '#00897B',
    secondary: '#FF6B7A',
    background: '#121212',
    surface: '#1E1E1E',
    card: '#252525',
    text: '#FFFFFF',
    textSecondary: '#AAAAAA',
    textLight: '#777777',
    border: '#333333',
    error: '#FF5252',
    success: '#4CAF50',
    warning: '#FF9800',
    gold: '#FFD700',
    overlay: 'rgba(0,0,0,0.7)',
    gradient: ['#1D3D3A', '#0D2422'],
    tabBar: '#1E1E1E',
    tabBarInactive: '#666666',
    inputBackground: '#2A2A2A',
    messageBubbleSent: '#26A69A',
    messageBubbleReceived: '#333333',
    messageTextSent: '#FFFFFF',
    messageTextReceived: '#FFFFFF',
};

export type ThemeType = typeof lightTheme;
export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
    theme: ThemeType;
    isDark: boolean;
    mode: ThemeMode;
    setMode: (mode: ThemeMode) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: lightTheme,
    isDark: false,
    mode: 'system',
    setMode: () => {},
    toggleTheme: () => {},
});

const THEME_STORAGE_KEY = '@app_theme_mode';

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const systemColorScheme = useColorScheme();
    const [mode, setModeState] = useState<ThemeMode>('system');
    const [isLoaded, setIsLoaded] = useState(false);

    // Load saved theme preference
    useEffect(() => {
        loadThemePreference();
    }, []);

    const loadThemePreference = async () => {
        try {
            const savedMode = await AsyncStorage.getItem(THEME_STORAGE_KEY);
            if (savedMode && ['light', 'dark', 'system'].includes(savedMode)) {
                setModeState(savedMode as ThemeMode);
            }
        } catch (error) {
            console.error('Error loading theme preference:', error);
        } finally {
            setIsLoaded(true);
        }
    };

    const setMode = async (newMode: ThemeMode) => {
        setModeState(newMode);
        try {
            await AsyncStorage.setItem(THEME_STORAGE_KEY, newMode);
        } catch (error) {
            console.error('Error saving theme preference:', error);
        }
    };

    const toggleTheme = () => {
        const newMode = isDark ? 'light' : 'dark';
        setMode(newMode);
    };

    // Determine if dark mode should be active
    const isDark = mode === 'dark' || (mode === 'system' && systemColorScheme === 'dark');
    const theme = isDark ? darkTheme : lightTheme;

    // Don't render until theme is loaded to prevent flash
    if (!isLoaded) {
        return null;
    }

    return (
        <ThemeContext.Provider value={{ theme, isDark, mode, setMode, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

// Hook to use theme
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

// Hook for dynamic styles
export const useThemedStyles = <T extends Record<string, any>>(
    styleFactory: (theme: ThemeType, isDark: boolean) => T
): T => {
    const { theme, isDark } = useTheme();
    return styleFactory(theme, isDark);
};

export default ThemeContext;
