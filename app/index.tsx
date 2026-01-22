import React from 'react';
import { View, StyleSheet, Image, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { Text } from 'react-native-paper';
import { Link } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function Welcome() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Image
          source={{ uri: 'https://img.freepik.com/premium-photo/people-walking-park-with-palm-trees-mountains-background_900958-35326.jpg' }}
          style={styles.headerImage}
        />

        <View style={styles.content}>
          <View style={styles.logoContainer}>
            <View style={styles.logoBox}>
               <MaterialCommunityIcons name="heart-multiple" size={40} color="#FF6B6B" />
            </View>
            <Text variant="headlineLarge" style={styles.logoText}>LocaNe</Text>
          </View>

          <Text style={styles.tagline}>
            Connecting neighbours for Work, Care and help
          </Text>

          <View style={styles.buttonContainer}>
            <Link href="/login" asChild>
              <TouchableOpacity style={StyleSheet.flatten([styles.getStartedBtn])}>
                <Text style={styles.getStartedText}>Get Started</Text>
              </TouchableOpacity>
            </Link>

            <TouchableOpacity style={StyleSheet.flatten([styles.helplineBtn])}>
              <Text style={styles.helplineText}>Call Helpline +91 123456789</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.features}>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons name="microphone-outline" size={32} color="#A78BFA" />
              <Text style={styles.featureText}>Voice Support</Text>
            </View>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons name="phone-incoming-outline" size={32} color="#A78BFA" />
              <Text style={styles.featureText}>Works on basic phone</Text>
            </View>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons name="human-wheelchair" size={32} color="#A78BFA" />
              <Text style={styles.featureText}>Accessible for elderly and disabled</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8F9FA' },
  container: { flexGrow: 1 },
  headerImage: {
    width: '100%',
    height: 300,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 12,
  },
  logoBox: {
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  logoText: {
    fontWeight: 'bold',
    color: '#000',
  },
  tagline: {
    textAlign: 'center',
    fontSize: 18,
    color: '#4B5563',
    marginTop: 20,
    lineHeight: 24,
    width: '80%',
  },
  buttonContainer: {
    width: '100%',
    marginTop: 40,
    gap: 16,
  },
  getStartedBtn: {
    backgroundColor: '#7C7889',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  getStartedText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  helplineBtn: {
    backgroundColor: '#DDD6FE',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  helplineText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '500',
  },
  features: {
    marginTop: 40,
    width: '100%',
    gap: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  featureText: {
    fontSize: 18,
    color: '#1F2937',
    fontWeight: '500',
  },
});
