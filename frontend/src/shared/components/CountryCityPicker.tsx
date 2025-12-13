import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme/theme';
import { SmartPicker } from './SmartPicker';
import { COUNTRIES } from '../../types/user';

interface CountryCityPickerProps {
    country: string;
    city: string;
    setCountry: (c: string) => void;
    setCity: (c: string) => void;
}

export const CountryCityPicker = ({ country, city, setCountry, setCity }: CountryCityPickerProps) => {
    const [showCountryPicker, setShowCountryPicker] = useState(false);
    const [showCityPicker, setShowCityPicker] = useState(false);

    const selectedCountryObj = COUNTRIES.find(c => c.value === country || c.label === country);
    
    // Reset city when country changes
    const handleCountrySelect = (val: string) => {
        setCountry(val);
        setCity('');
        setShowCountryPicker(false);
    };

    const cities = selectedCountryObj ? selectedCountryObj.cities.map(c => ({ label: c, value: c })) : [];

    return (
        <View>
            {/* Country Input */}
            <TouchableOpacity style={styles.inputButton} onPress={() => setShowCountryPicker(true)}>
                <Text style={styles.label}>Country</Text>
                <View style={styles.valueContainer}>
                    <Text style={styles.value}>
                        {selectedCountryObj ? `${selectedCountryObj.flag} ${selectedCountryObj.label}` : country || 'Select Country'}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
                </View>
            </TouchableOpacity>

            {/* City Input (Dependent) */}
            <TouchableOpacity 
                style={[styles.inputButton, !country && styles.disabled]} 
                onPress={() => country && setShowCityPicker(true)}
                disabled={!country}
            >
                <Text style={styles.label}>City</Text>
                <View style={styles.valueContainer}>
                    <Text style={[styles.value, !country && { color: '#ccc' }]}>
                        {city || 'Select City'}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color={country ? theme.colors.textSecondary : '#ccc'} />
                </View>
            </TouchableOpacity>

            <SmartPicker
                visible={showCountryPicker}
                onClose={() => setShowCountryPicker(false)}
                title="Select Country"
                items={COUNTRIES.map(c => ({ label: c.label, value: c.label, flag: c.flag }))}
                selectedValue={country}
                onSelect={handleCountrySelect}
            />

            <SmartPicker
                visible={showCityPicker}
                onClose={() => setShowCityPicker(false)}
                title="Select City"
                items={cities}
                selectedValue={city}
                onSelect={setCity}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    inputButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    label: {
        fontSize: 16,
        color: theme.colors.text,
        fontWeight: '500',
    },
    valueContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    value: {
        fontSize: 16,
        color: theme.colors.primary,
        fontWeight: '600',
    },
    disabled: {
        opacity: 0.7,
    }
});
