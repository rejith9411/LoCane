import React, { useState } from 'react';
import { View, StyleSheet, Alert, Platform } from 'react-native';
import { Text, TextInput, Button, SegmentedButtons } from 'react-native-paper';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../src/services/firebase';
import { useAuth } from '../../src/context/AuthContext';
import { useRouter } from 'expo-router';

export default function NewRequest() {
  const { appUser } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState<'emergency' | 'errand' | 'skilled'>('errand');
  const [budget, setBudget] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!appUser) {
      const msg = 'You must be logged in to post a request.';
      if (Platform.OS === 'web') alert(msg); else Alert.alert('Error', msg);
      return;
    }

    if (!title || !desc) {
      const msg = 'Please fill in the title and description.';
      if (Platform.OS === 'web') alert(msg); else Alert.alert('Error', msg);
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'requests'), {
        requesterId: appUser.uid,
        title,
        description: desc,
        category,
        ward: appUser.ward ?? 'Ward 6, TVM',
        budgetINR: budget ? Number(budget) : null,
        status: 'open',
        createdAt: Date.now(),
        createdServer: serverTimestamp(),
      });

      const successMsg = 'Request posted successfully!';
      if (Platform.OS === 'web') alert(successMsg); else Alert.alert('Success', successMsg);
      router.back();
    } catch (error) {
      console.error(error);
      const errMsg = 'Failed to post request.';
      if (Platform.OS === 'web') alert(errMsg); else Alert.alert('Error', errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="titleLarge">Post a Request</Text>
      <TextInput label="Title" value={title} onChangeText={setTitle} style={{ marginTop: 12 }} />
      <TextInput label="Description" value={desc} onChangeText={setDesc} multiline style={{ marginTop: 12 }} />
      <SegmentedButtons
        value={category}
        onValueChange={(v) => setCategory(v as any)}
        buttons={[
          { value: 'emergency', label: 'Emergency' },
          { value: 'errand', label: 'Daily Errand' },
          { value: 'skilled', label: 'Skilled Work' },
        ]}
        style={{ marginTop: 12 }}
      />
      <TextInput label="Budget (₹)" value={budget} onChangeText={setBudget} keyboardType="numeric" style={{ marginTop: 12 }} />
      <Button mode="contained" onPress={submit} loading={loading} disabled={loading} style={{ marginTop: 16 }}>
        Submit Request
      </Button>
      <Button mode="text" onPress={() => router.back()} style={{ marginTop: 8 }}>
        Cancel
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1, backgroundColor: '#fff' },
});
