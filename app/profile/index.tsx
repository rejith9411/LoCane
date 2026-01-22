import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { Text, TextInput, Button, Chip, Divider, Avatar } from 'react-native-paper';
import { useAuth } from '../../src/context/AuthContext';
import { doc, setDoc } from 'firebase/firestore';
import { db, auth } from '../../src/services/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'expo-router';

export default function Profile() {
  const { appUser } = useAuth();
  const router = useRouter();
  const [name, setName] = useState(appUser?.name ?? '');
  const [ward, setWard] = useState(appUser?.ward ?? 'Ward 6, TVM');
  const [roles, setRoles] = useState<string[]>(appUser?.roles ?? ['requester']);
  const [skills, setSkills] = useState<string[]>(appUser?.skills ?? []);
  const [saving, setSaving] = useState(false);

  const toggleRole = (r: string) => {
    setRoles(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);
  };

  const save = async () => {
    if (!appUser) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'users', appUser.uid), {
        ...appUser,
        name,
        ward,
        roles,
        skills,
        updatedAt: Date.now(),
      }, { merge: true });
      const msg = 'Profile updated successfully!';
      if (Platform.OS === 'web') alert(msg); else Alert.alert('Success', msg);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/login');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Avatar.Text
          size={80}
          label={name?.substring(0, 2).toUpperCase() || '??'}
          style={{ backgroundColor: '#8E7DA8' }}
        />
        <Text variant="headlineSmall" style={{ marginTop: 12 }}>{name || 'My Profile'}</Text>
        <Text variant="bodyMedium" style={{ color: '#666' }}>{appUser?.phone || ''}</Text>
      </View>

      <Divider style={{ marginVertical: 20 }} />

      <TextInput label="Name" value={name} onChangeText={setName} style={styles.input} mode="outlined" />
      <TextInput label="Ward" value={ward} onChangeText={setWard} style={styles.input} mode="outlined" />

      <Text style={styles.sectionTitle}>My Roles</Text>
      <View style={styles.chipContainer}>
        <Chip
          selected={roles.includes('requester')}
          onPress={() => toggleRole('requester')}
          style={styles.chip}
        >Requester</Chip>
        <Chip
          selected={roles.includes('provider')}
          onPress={() => toggleRole('provider')}
          style={styles.chip}
        >Service Provider</Chip>
      </View>

      {roles.includes('provider') && (
        <>
          <Text style={styles.sectionTitle}>Skills</Text>
          <View style={styles.chipContainer}>
            {['Cleaning', 'Plumbing', 'Agricultural work', 'Elderly care'].map(s => (
              <Chip
                key={s}
                selected={skills.includes(s)}
                onPress={() => setSkills(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])}
                style={styles.chip}
              >
                {s}
              </Chip>
            ))}
          </View>
        </>
      )}

      <View style={styles.buttonContainer}>
        <Button mode="contained" onPress={save} loading={saving} disabled={saving} style={styles.btn}>
          Save Profile
        </Button>
        <Button
          mode="outlined"
          onPress={handleLogout}
          style={[styles.btn, { borderColor: '#FF6B6B' }]}
          labelStyle={{ color: '#FF6B6B' }}
        >
          Logout
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, flex: 1, backgroundColor: '#fff' },
  header: { alignItems: 'center', marginTop: 20 },
  input: { marginTop: 12 },
  sectionTitle: { marginTop: 20, fontWeight: 'bold', fontSize: 16 },
  chipContainer: { flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  chip: { marginBottom: 4 },
  buttonContainer: { marginTop: 30, paddingBottom: 40, gap: 12 },
  btn: { borderRadius: 12 },
});
