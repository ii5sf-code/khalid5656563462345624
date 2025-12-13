import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Platform, KeyboardAvoidingView, Alert } from 'react-native';
import { router } from 'expo-router';
import { theme } from '../../../shared/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../auth/store/authStore';
import { Religion, Sect, MaritalStatus, PractisingLevel, SmokingStatus, DrinkingStatus, RELIGION_SECT_MAP } from '../../../shared/types/user';
import { Picker } from '@react-native-picker/picker';

export const EditProfileScreen = () => {
    const user = useAuthStore(state => state.user);
    const updateProfile = useAuthStore(state => state.updateProfile); // We need to add this to store
    
    // Local State
    const [name, setName] = useState(user?.name || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [city, setCity] = useState(user?.city || '');
    const [country, setCountry] = useState(user?.country || '');
    const [maritalStatus, setMaritalStatus] = useState(user?.marital_status || MaritalStatus.SINGLE);
    
    const [practisingLevel, setPractisingLevel] = useState(user?.practising_level || PractisingLevel.PRACTISING);
    const [smoking, setSmoking] = useState(user?.smoking || SmokingStatus.NO);
    const [drinking, setDrinking] = useState(user?.drinking || DrinkingStatus.NO);

    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateProfile({
                name, bio, city, country, marital_status: maritalStatus,
                practising_level: practisingLevel, smoking, drinking
            });
            Alert.alert("Success", "Profile updated!");
            router.back();
        } catch (e) {
            Alert.alert("Error", "Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={handleSave} disabled={saving}>
                    <Text style={[styles.saveText, saving && {color: '#999'}]}>Save</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1}}>
                <ScrollView contentContainerStyle={styles.content}>
                    
                    {/* Basics Section */}
                    <Text style={styles.sectionTitle}>Basics</Text>
                    <View style={styles.section}>
                        <Text style={styles.label}>Name</Text>
                        <TextInput style={styles.input} value={name} onChangeText={setName} />

                        <Text style={styles.label}>About Me</Text>
                        <TextInput 
                            style={[styles.input, styles.textArea]} 
                            value={bio} 
                            onChangeText={setBio} 
                            multiline 
                            placeholder="Write something about yourself..."
                        />

                        <Text style={styles.label}>City</Text>
                        <TextInput style={styles.input} value={city} onChangeText={setCity} />

                        <Text style={styles.label}>Country</Text>
                        <TextInput style={styles.input} value={country} onChangeText={setCountry} />
                        
                         <Text style={styles.label}>Marital Status</Text>
                         <View style={styles.pickerContainer}>
                            <Picker selectedValue={maritalStatus} onValueChange={setMaritalStatus}>
                                {Object.values(MaritalStatus).map(s => <Picker.Item key={s} label={s} value={s} />)}
                            </Picker>
                        </View>
                    </View>

                    {/* Faith & Lifestyle */}
                    <Text style={styles.sectionTitle}>Faith & Lifestyle</Text>
                    <View style={styles.section}>
                        <Text style={styles.label}>Practising Level</Text>
                         <View style={styles.pickerContainer}>
                            <Picker selectedValue={practisingLevel} onValueChange={setPractisingLevel}>
                                {Object.values(PractisingLevel).map(s => <Picker.Item key={s} label={s} value={s} />)}
                            </Picker>
                        </View>

                        <Text style={styles.label}>Smoking</Text>
                         <View style={styles.pickerContainer}>
                            <Picker selectedValue={smoking} onValueChange={setSmoking}>
                                {Object.values(SmokingStatus).map(s => <Picker.Item key={s} label={s} value={s} />)}
                            </Picker>
                        </View>

                        <Text style={styles.label}>Drinking</Text>
                         <View style={styles.pickerContainer}>
                            <Picker selectedValue={drinking} onValueChange={setDrinking}>
                                {Object.values(DrinkingStatus).map(s => <Picker.Item key={s} label={s} value={s} />)}
                            </Picker>
                        </View>
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.backgroundSecondary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: theme.spacing.m,
        backgroundColor: theme.colors.background,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    saveText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    content: {
        padding: theme.spacing.m,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.textSecondary,
        marginTop: theme.spacing.l,
        marginBottom: theme.spacing.s,
        marginLeft: theme.spacing.s,
    },
    section: {
        backgroundColor: theme.colors.background,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textSecondary,
        marginBottom: 6,
        marginTop: 12,
    },
    input: {
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.m,
        padding: 10,
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.m,
    },
});
