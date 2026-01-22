import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, ScrollView, Alert, Platform } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { Link, useRouter } from 'expo-router';
import { db } from '../src/services/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function Login() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    setLoading(true);
    try {
      if (phone === '7012775742') {
        setOtpSent(true);
        if (Platform.OS === 'web') alert('OTP sent to Admin (Use 1234)');
        return;
      }

      const userSnap = await getDoc(doc(db, 'users', phone));
      if (!userSnap.exists()) {
        const msg = 'Mobile number not registered. Please register first.';
        if (Platform.OS === 'web') alert(msg); else Alert.alert('Error', msg);
        return;
      }

      setOtpSent(true);
      const msg = 'OTP sent to ' + phone + ' (Use 1234 for testing)';
      if (Platform.OS === 'web') alert(msg); else Alert.alert('Success', msg);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (otp !== '1234') {
      const msg = 'Invalid OTP. Please use 1234.';
      if (Platform.OS === 'web') alert(msg); else Alert.alert('Error', msg);
      return;
    }

    setLoading(true);
    try {
      if (phone === '7012775742') {
        router.push('/Admin');
        return;
      }

      const userSnap = await getDoc(doc(db, 'users', phone));
      if (userSnap.exists()) {
        const userData = userSnap.data();
        if (userData.approved === false) {
          const msg = 'Your request is pending to approve';
          if (Platform.OS === 'web') alert(msg); else Alert.alert('Pending', msg);
        } else {
          router.push('/(tabs)');
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Welcome Back! Glad to see you again!</Text>
          <View style={styles.inputSection}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Mobile Number</Text>
              <TextInput
                style={styles.input}
                placeholder="Mobile Number"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                editable={!otpSent}
              />
            </View>
            {!otpSent ? (
              <TouchableOpacity style={styles.gradientBtn} onPress={handleSendOTP} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Send OTP</Text>}
              </TouchableOpacity>
            ) : (
              <>
                <View style={[styles.inputContainer, { marginTop: 30 }]}>
                  <Text style={styles.label}>Enter OTP</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter OTP"
                    placeholderTextColor="#999"
                    keyboardType="number-pad"
                    value={otp}
                    onChangeText={setOtp}
                  />
                </View>
                <TouchableOpacity style={styles.gradientBtn} onPress={handleLogin} disabled={loading}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Login</Text>}
                </TouchableOpacity>
              </>
            )}
          </View>
          <View style={styles.footer}>
            <Text style={styles.footerText}>Dont have an account? </Text>
            <Link href="/register1" asChild>
              <TouchableOpacity><Text style={styles.linkText}>Register Now</Text></TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flexGrow: 1 },
  content: { padding: 30, flex: 1 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#000', marginTop: 60, lineHeight: 32, textAlign: 'center', marginBottom: 50 },
  inputSection: { width: '100%' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, justifyContent: 'space-between' },
  label: { fontSize: 16, color: '#000', fontWeight: '500', width: '40%' },
  input: { flex: 1, height: 50, borderWidth: 1.5, borderColor: '#3B82F6', borderRadius: 12, paddingHorizontal: 15, fontSize: 16, backgroundColor: '#fff' },
  gradientBtn: { backgroundColor: '#8E7DA8', height: 55, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto', paddingVertical: 20 },
  footerText: { color: '#666', fontSize: 14 },
  linkText: { color: '#3B82F6', fontWeight: 'bold', fontSize: 14 },
});
