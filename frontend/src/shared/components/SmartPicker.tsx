import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Platform, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme/theme';
import { useLanguage } from '../../i18n/LanguageContext';

const { height } = Dimensions.get('window');

interface PickerItem {
    label: string;
    value: string | any;
    icon?: string;
    flag?: string;
}

interface SmartPickerProps {
    visible: boolean;
    onClose: () => void;
    title: string;
    items: PickerItem[];
    selectedValue: any;
    onSelect: (value: any) => void;
    multiple?: boolean;
}

export const SmartPicker = ({ visible, onClose, title, items, selectedValue, onSelect, multiple = false }: SmartPickerProps) => {
    const { isRTL } = useLanguage();

    const handleSelect = (value: any) => {
        onSelect(value);
        if (!multiple) {
            onClose();
        }
    };

    const isSelected = (value: any) => {
        if (multiple) {
            return Array.isArray(selectedValue) && selectedValue.includes(value);
        }
        return selectedValue === value;
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{title}</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
                        </TouchableOpacity>
                    </View>
                    
                    <ScrollView contentContainerStyle={styles.listContent}>
                        {items.map((item, index) => (
                            <TouchableOpacity 
                                key={index} 
                                style={[
                                    styles.item, 
                                    isRTL && { flexDirection: 'row-reverse' },
                                    isSelected(item.value) && styles.selectedItem
                                ]}
                                onPress={() => handleSelect(item.value)}
                            >
                                <View style={[styles.itemLeft, isRTL && { flexDirection: 'row-reverse' }]}>
                                    {(item.flag || item.icon) && (
                                        <Text style={styles.icon}>{item.flag || item.icon}</Text>
                                    )}
                                    <Text style={[styles.label, isSelected(item.value) && styles.selectedLabel]}>
                                        {item.label}
                                    </Text>
                                </View>
                                {isSelected(item.value) && (
                                    <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
                                )}
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    backdrop: {
        flex: 1,
    },
    container: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: height * 0.8,
        minHeight: height * 0.4,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    closeButton: {
        position: 'absolute',
        right: 16,
    },
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 12,
        marginBottom: 8,
        backgroundColor: theme.colors.backgroundSecondary,
    },
    selectedItem: {
        backgroundColor: theme.colors.primaryLight,
        borderWidth: 1,
        borderColor: theme.colors.primary,
    },
    itemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        fontSize: 24,
        marginRight: 12,
        marginLeft: 4,
    },
    label: {
        fontSize: 16,
        color: theme.colors.text,
        fontWeight: '500',
    },
    selectedLabel: {
        color: theme.colors.primary,
        fontWeight: '700',
    }
});
