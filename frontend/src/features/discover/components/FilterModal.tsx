import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Slider as SliderOld, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../../shared/theme/theme';
import { SmartPicker } from '../../../shared/components/SmartPicker';
import { RELIGION_DATA, RELIGION_SECT_MAP, Preferences, Religion, MARITAL_STATUS_DATA } from '../../../shared/types/user';
import { COUNTRIES } from '../../../config/countries';
import Slider from '@react-native-community/slider';

const { height } = Dimensions.get('window');

interface FilterModalProps {
    visible: boolean;
    onClose: () => void;
    filters: Preferences;
    onApply: (filters: Preferences) => void;
}

export const FilterModal = ({ visible, onClose, filters, onApply }: FilterModalProps) => {
    // Initialize with default values to prevent undefined errors
    const defaultFilters: Preferences = {
        age_min: 18,
        age_max: 50,
        height_min: 100,
        height_max: 220,
        preferred_religions: [],
        preferred_sects: [],
        preferred_countries: [],
        preferred_nationalities: [],
        preferred_marital_status: []
    };
    
    const [localFilters, setLocalFilters] = useState<Preferences>({
        ...defaultFilters,
        ...filters
    });
    
    // Pickers State
    const [showReligionPicker, setShowReligionPicker] = useState(false);
    const [showSectPicker, setShowSectPicker] = useState(false);
    const [showCountryPicker, setShowCountryPicker] = useState(false);
    const [showNationalityPicker, setShowNationalityPicker] = useState(false);
    const [showMaritalPicker, setShowMaritalPicker] = useState(false);

    const handleApply = () => {
        onApply(localFilters);
        onClose();
    };

    const handleReset = () => {
        setLocalFilters(defaultFilters);
    };

    const updateFilter = (key: keyof Preferences, value: any) => {
        setLocalFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleReligionSelect = (val: Religion) => {
        setLocalFilters(prev => ({ 
            ...prev, 
            preferred_religions: [val], 
            preferred_sects: [] 
        }));
    };

    const availableSects = localFilters.preferred_religions && localFilters.preferred_religions.length > 0 
        ? (RELIGION_SECT_MAP[localFilters.preferred_religions[0]] || []) 
        : [];

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose}>
                        <Text style={styles.closeText}>إلغاء</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>الفلاتر</Text>
                    <TouchableOpacity onPress={handleApply}>
                        <Text style={styles.applyText}>تطبيق</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.content}>
                    
                    {/* Age Range */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>العمر</Text>
                        <Text style={styles.rangeText}>{localFilters.age_min} - {localFilters.age_max} سنة</Text>
                        <View style={styles.sliderContainer}>
                            <Text style={styles.sliderLabel}>من: {localFilters.age_min}</Text>
                            <Slider
                                style={{flex: 1}}
                                minimumValue={18}
                                maximumValue={60}
                                step={1}
                                value={localFilters.age_min}
                                onValueChange={(val) => updateFilter('age_min', Math.round(val))}
                                minimumTrackTintColor={theme.colors.primary}
                            />
                        </View>
                        <View style={styles.sliderContainer}>
                            <Text style={styles.sliderLabel}>إلى: {localFilters.age_max}</Text>
                            <Slider
                                style={{flex: 1}}
                                minimumValue={18}
                                maximumValue={100}
                                step={1}
                                value={localFilters.age_max}
                                onValueChange={(val) => updateFilter('age_max', Math.round(val))}
                                minimumTrackTintColor={theme.colors.primary}
                            />
                        </View>
                    </View>

                    {/* Height Range */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>الطول</Text>
                        <Text style={styles.rangeText}>{localFilters.height_min || 100} - {localFilters.height_max || 220} سم</Text>
                        <View style={styles.sliderContainer}>
                            <Text style={styles.sliderLabel}>من: {localFilters.height_min || 100}</Text>
                            <Slider
                                style={{flex: 1}}
                                minimumValue={100}
                                maximumValue={220}
                                step={1}
                                value={localFilters.height_min || 100}
                                onValueChange={(val) => updateFilter('height_min', Math.round(val))}
                                minimumTrackTintColor={theme.colors.primary}
                            />
                        </View>
                        <View style={styles.sliderContainer}>
                            <Text style={styles.sliderLabel}>إلى: {localFilters.height_max || 220}</Text>
                            <Slider
                                style={{flex: 1}}
                                minimumValue={100}
                                maximumValue={220}
                                step={1}
                                value={localFilters.height_max || 220}
                                onValueChange={(val) => updateFilter('height_max', Math.round(val))}
                                minimumTrackTintColor={theme.colors.primary}
                            />
                        </View>
                    </View>

                    {/* Marital Status */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>الحالة الاجتماعية</Text>
                        <TouchableOpacity style={styles.pickerButton} onPress={() => setShowMaritalPicker(true)}>
                            <Text style={styles.label}>الحالة</Text>
                            <View style={styles.valueRow}>
                                <Text style={styles.value}>
                                    {localFilters.preferred_marital_status && localFilters.preferred_marital_status.length > 0 
                                        ? localFilters.preferred_marital_status[0] 
                                        : 'الكل'}
                                </Text>
                                <Ionicons name="chevron-forward" size={20} color="#ccc" />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Religion */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>الدين</Text>
                        <TouchableOpacity style={styles.pickerButton} onPress={() => setShowReligionPicker(true)}>
                            <Text style={styles.label}>الديانة</Text>
                            <View style={styles.valueRow}>
                                <Text style={styles.value}>
                                    {localFilters.preferred_religions && localFilters.preferred_religions.length > 0 ? localFilters.preferred_religions[0] : 'الكل'}
                                </Text>
                                <Ionicons name="chevron-forward" size={20} color="#ccc" />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={[styles.pickerButton, availableSects.length === 0 && styles.disabled]} 
                            onPress={() => availableSects.length > 0 && setShowSectPicker(true)}
                            disabled={availableSects.length === 0}
                        >
                            <Text style={styles.label}>المذهب</Text>
                            <View style={styles.valueRow}>
                                <Text style={styles.value}>
                                    {localFilters.preferred_sects && localFilters.preferred_sects.length > 0 ? localFilters.preferred_sects[0] : 'الكل'}
                                </Text>
                                <Ionicons name="chevron-forward" size={20} color="#ccc" />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Location */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>الموقع</Text>
                        
                        {/* Living In */}
                        <TouchableOpacity style={styles.pickerButton} onPress={() => setShowCountryPicker(true)}>
                            <Text style={styles.label}>بلد الإقامة</Text>
                            <View style={styles.valueRow}>
                                <Text style={styles.value}>
                                    {!localFilters.preferred_countries || localFilters.preferred_countries.length === 0 || localFilters.preferred_countries[0] === 'ANY'
                                        ? 'أي مكان 🌍' 
                                        : localFilters.preferred_countries[0]}
                                </Text>
                                <Ionicons name="chevron-forward" size={20} color="#ccc" />
                            </View>
                        </TouchableOpacity>

                        {/* Nationality */}
                        <TouchableOpacity style={styles.pickerButton} onPress={() => setShowNationalityPicker(true)}>
                            <Text style={styles.label}>الجنسية</Text>
                            <View style={styles.valueRow}>
                                <Text style={styles.value}>
                                    {!localFilters.preferred_nationalities || localFilters.preferred_nationalities.length === 0 || localFilters.preferred_nationalities[0] === 'ANY'
                                        ? 'أي جنسية 🌍' 
                                        : localFilters.preferred_nationalities[0]}
                                </Text>
                                <Ionicons name="chevron-forward" size={20} color="#ccc" />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Reset Button */}
                    <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
                        <Ionicons name="refresh" size={20} color={theme.colors.error} />
                        <Text style={styles.resetText}>إعادة تعيين الفلاتر</Text>
                    </TouchableOpacity>

                </ScrollView>

                {/* Pickers */}
                <SmartPicker
                    visible={showReligionPicker}
                    onClose={() => setShowReligionPicker(false)}
                    title="فلترة حسب الديانة"
                    items={[{label: "الكل", value: "ANY", icon: "🌍"}, ...RELIGION_DATA]}
                    selectedValue={localFilters.preferred_religions?.[0] || 'ANY'}
                    onSelect={(val) => handleReligionSelect(val === 'ANY' ? '' : val)}
                />

                <SmartPicker
                    visible={showSectPicker}
                    onClose={() => setShowSectPicker(false)}
                    title="فلترة حسب المذهب"
                    items={[{label: "الكل", value: "ANY"}, ...availableSects]}
                    selectedValue={localFilters.preferred_sects?.[0] || 'ANY'}
                    onSelect={(val) => updateFilter('preferred_sects', val === 'ANY' ? [] : [val])}
                />

                <SmartPicker
                    visible={showCountryPicker}
                    onClose={() => setShowCountryPicker(false)}
                    title="فلترة حسب بلد الإقامة"
                    items={[{label: "أي مكان", value: "ANY", flag: "🌍"}, ...COUNTRIES.map(c => ({label: c.name, value: c.name, flag: c.flag}))]}
                    selectedValue={localFilters.preferred_countries?.[0] || 'ANY'}
                    onSelect={(val) => updateFilter('preferred_countries', val === 'ANY' ? [] : [val])}
                />

                <SmartPicker
                    visible={showNationalityPicker}
                    onClose={() => setShowNationalityPicker(false)}
                    title="فلترة حسب الجنسية"
                    items={[{label: "أي جنسية", value: "ANY", flag: "🌍"}, ...COUNTRIES.map(c => ({label: c.name, value: c.name, flag: c.flag}))]}
                    selectedValue={localFilters.preferred_nationalities?.[0] || 'ANY'}
                    onSelect={(val) => updateFilter('preferred_nationalities', val === 'ANY' ? [] : [val])}
                />

                <SmartPicker
                    visible={showMaritalPicker}
                    onClose={() => setShowMaritalPicker(false)}
                    title="فلترة حسب الحالة الاجتماعية"
                    items={[{label: "الكل", value: "ANY", icon: "👥"}, ...MARITAL_STATUS_DATA]}
                    selectedValue={localFilters.preferred_marital_status?.[0] || 'ANY'}
                    onSelect={(val) => updateFilter('preferred_marital_status', val === 'ANY' ? [] : [val])}
                />
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    closeText: {
        fontSize: 16,
        color: theme.colors.textSecondary,
    },
    applyText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    content: {
        padding: 20,
    },
    section: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        ...theme.shadows.soft,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.textSecondary,
        marginBottom: 16,
        textTransform: 'uppercase',
    },
    pickerButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    label: {
        fontSize: 16,
        fontWeight: '500',
    },
    valueRow: {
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
        opacity: 0.5,
    },
    sliderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    sliderLabel: {
        width: 60,
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
    rangeText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.primary,
        textAlign: 'center',
        marginBottom: 10,
    },
    resetButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        gap: 8,
    },
    resetText: {
        color: theme.colors.error,
        fontSize: 16,
        fontWeight: '600',
    }
});
