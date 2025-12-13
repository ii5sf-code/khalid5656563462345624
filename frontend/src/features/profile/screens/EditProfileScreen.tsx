import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Platform, KeyboardAvoidingView, Alert } from 'react-native';
import { router } from 'expo-router';
import { theme } from '../../../shared/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../auth/store/authStore';
import { MaritalStatus, PractisingLevel, SmokingStatus, DrinkingStatus } from '../../../shared/types/user';
import { Picker } from '@react-native-picker/picker';
import { CountryCityPicker } from '../../../shared/components/CountryCityPicker';
import { SmartPicker } from '../../../shared/components/SmartPicker';
import { COUNTRIES } from '../../../config/countries';

export const EditProfileScreen = () => {
    const user = useAuthStore(state => state.user);
    const updateProfile = useAuthStore(state => state.updateProfile);
    
    // Local State
    const [name, setName] = useState(user?.name || '');
    const [bio, setBio] = useState(user?.bio || '');
    
    // Location
    const [city, setCity] = useState(user?.city || '');
    const [country, setCountry] = useState(user?.country || '');
    const [nationality, setNationality] = useState(user?.nationality || '');
    
    const [maritalStatus, setMaritalStatus] = useState(user?.marital_status || MaritalStatus.SINGLE);
    
    const [practisingLevel, setPractisingLevel] = useState(user?.practising_level || PractisingLevel.PRACTISING);
    const [smoking, setSmoking] = useState(user?.smoking || SmokingStatus.NO);
    const [drinking, setDrinking] = useState(user?.drinking || DrinkingStatus.NO);

    const [saving, setSaving] = useState(false);
    const [showNationalityPicker, setShowNationalityPicker] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateProfile({
                name, bio, city, country, nationality, marital_status: maritalStatus,
                practising_level: practisingLevel, smoking, drinking
            });
            router.back();
        } catch (e) {
            Alert.alert("Error", "Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.cancelBtn}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={handleSave} disabled={saving} style={styles.saveBtn}>
                    <Text style={styles.saveText}>{saving ? "..." : "Done"}</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1}}>
                <ScrollView contentContainerStyle={styles.content}>
                    
                    <Text style={styles.sectionHeader}>BASIC INFO</Text>
                    <View style={styles.card}>
                        <InputGroup label="Name" value={name} onChangeText={setName} />
                        
                        <TouchableOpacity style={styles.inputRow} onPress={() => setShowNationalityPicker(true)}>
                            <Text style={styles.label}>Nationality</Text>
                            <Text style={styles.valueText}>
                                {nationality ? `${COUNTRIES.find(c => c.name === nationality)?.flag} ${nationality}` : 'Select'}
                            </Text>
                        </TouchableOpacity>

                        <View style={{borderBottomWidth: 1, borderBottomColor: '#F5F5F5'}}>
                            <CountryCityPicker 
                                country={country} 
                                city={city} 
                                setCountry={setCountry} 
                                setCity={setCity} 
                            />
                        </View>
                    </View>

                    <Text style={styles.sectionHeader}>ABOUT ME</Text>
                    <View style={styles.card}>
                        <TextInput 
                            style={styles.bioInput} 
                            value={bio} 
                            onChangeText={setBio} 
                            multiline 
                            placeholder="Write something nice..."
                            placeholderTextColor="#ccc"
                        />
                    </View>

                    <Text style={styles.sectionHeader}>LIFESTYLE</Text>
                    <View style={styles.card}>
                        <PickerRow label="Marital Status" value={maritalStatus} setValue={setMaritalStatus} options={Object.values(MaritalStatus)} />
                        <PickerRow label="Faith Level" value={practisingLevel} setValue={setPractisingLevel} options={Object.values(PractisingLevel)} />
                        <PickerRow label="Smoking" value={smoking} setValue={setSmoking} options={Object.values(SmokingStatus)} />
                        <PickerRow label="Drinking" value={drinking} setValue={setDrinking} options={Object.values(DrinkingStatus)} last />
                    </View>

                    <View style={{height: 100}} /> 
                </ScrollView>
            </KeyboardAvoidingView>

            <SmartPicker
                visible={showNationalityPicker}
                onClose={() => setShowNationalityPicker(false)}
                title="Select Nationality"
                items={COUNTRIES.map(c => ({ label: c.name, value: c.name, flag: c.flag }))}
                selectedValue={nationality}
                onSelect={setNationality}
            />
        </SafeAreaView>
    );
};

const InputGroup = ({ label, value, onChangeText, last }: any) => (
    <View style={[styles.inputRow, last && { borderBottomWidth: 0 }]}>
        <Text style={styles.label}>{label}</Text>
        <TextInput 
            style={styles.input} 
            value={value} 
            onChangeText={onChangeText} 
            placeholder={`Enter ${label}`}
        />
    </View>
);

const PickerRow = ({ label, value, setValue, options, last }: any) => (
    <View style={[styles.inputRow, last && { borderBottomWidth: 0 }, { paddingVertical: Platform.OS === 'ios' ? 14 : 0 }]}>
        <Text style={styles.label}>{label}</Text>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
             {/* Simplified Picker for UI consistency - in production use a custom Modal Picker */}
             <Picker 
                selectedValue={value} 
                onValueChange={setValue} 
                style={{ width: 150, height: Platform.OS === 'ios' ? 100 : 50 }}
                itemStyle={{ fontSize: 14 }}
             >
                {options.map((o: string) => <Picker.Item key={o} label={o} value={o} />)}
             </Picker>
        </View>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    cancelBtn: {
        padding: 8,
    },
    cancelText: {
        fontSize: 16,
        color: theme.colors.textSecondary,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
    },
    saveBtn: {
        padding: 8,
    },
    saveText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    content: {
        padding: 20,
    },
    sectionHeader: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.textLight,
        marginBottom: 8,
        marginLeft: 16,
        marginTop: 16,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        paddingHorizontal: 16,
        ...theme.shadows.soft,
    },
    inputRow: {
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
        width: 120,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: theme.colors.text,
        textAlign: 'right',
    },
    bioInput: {
        height: 120,
        fontSize: 16,
        color: theme.colors.text,
        paddingVertical: 16,
        textAlignVertical: 'top',
        lineHeight: 24,
    },
    valueText: {
        fontSize: 16,
        color: theme.colors.primary,
        fontWeight: '600',
    }
});
