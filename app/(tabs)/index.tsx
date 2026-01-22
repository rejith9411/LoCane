import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import { Text, Searchbar, Avatar } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { VoiceSearchBar } from '../../src/services/voice';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { db, auth } from '../../src/services/firebase';
import { signOut } from 'firebase/auth';

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [helpers, setHelpers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHelpers = async () => {
      try {
        const q = query(collection(db, 'users'), limit(20));
        const querySnapshot = await getDocs(q);
        const fetchedHelpers = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setHelpers(fetchedHelpers);
      } catch (error) {
        console.error("Error fetching helpers: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHelpers();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/login');
    } catch (e) {
      console.error(e);
    }
  };

  const filteredHelpers = helpers.filter(helper =>
    (helper.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (helper.roles?.join(', ') || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (helper.skills?.join(', ') || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearchAction = () => {
    if (searchQuery.trim()) {
      router.push({ pathname: '/work', params: { q: searchQuery } });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header with Logout */}
        <View style={styles.header}>
          <TouchableOpacity><MaterialCommunityIcons name="menu" size={28} color="black" /></TouchableOpacity>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TouchableOpacity onPress={handleLogout}>
              <MaterialCommunityIcons name="logout" size={24} color="#FF6B6B" />
            </TouchableOpacity>
            <TouchableOpacity><MaterialCommunityIcons name="bell-outline" size={28} color="black" /></TouchableOpacity>
          </View>
        </View>

        <View style={styles.userSection}>
          <Text style={styles.greeting}>Hello <Text style={{ fontWeight: 'bold' }}>Neighbour</Text></Text>
          <Text style={styles.subGreeting}>Ward 6, TVM</Text>
        </View>

        <Searchbar
          placeholder="Search for work or help"
          onChangeText={setSearchQuery}
          onIconPress={handleSearchAction}
          onSubmitEditing={handleSearchAction}
          value={searchQuery}
          style={styles.searchBar}
          inputStyle={styles.searchInput}
        />

        <VoiceSearchBar onResult={(res) => {
          if (res.action === 'search') {
            router.push({ pathname: '/work', params: { q: searchQuery } });
          }
        }} />

        <View style={styles.actionButtons}>
          <Link href="/request/new" asChild>
            <TouchableOpacity style={StyleSheet.flatten([styles.actionBtn, { backgroundColor: '#E9E3F4' }])}>
              <Text style={styles.actionBtnTitle}>Post a Request</Text>
              <Text style={styles.actionBtnSub}>Want Help? Create a Request</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/work" asChild>
            <TouchableOpacity style={StyleSheet.flatten([styles.actionBtn, { backgroundColor: '#D2DBDA' }])}>
              <Text style={styles.actionBtnTitle}>Find Work</Text>
              <Text style={styles.actionBtnSub}>Want to Help? Find jobs nearby</Text>
            </TouchableOpacity>
          </Link>
        </View>

        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>
          {searchQuery ? `Search Results for "${searchQuery}"` : "Suggested Helpers"}
        </Text></View>

        {loading ? (
          <ActivityIndicator animating={true} color="#8E7DA8" style={{ marginVertical: 20 }} />
        ) : filteredHelpers.length > 0 ? (
          filteredHelpers.map((helper) => (
            <View key={helper.id} style={styles.helperCard}>
              <Avatar.Text size={60} label={helper.name?.substring(0, 2).toUpperCase() || '??'} style={{ backgroundColor: '#8E7DA8' }} />
              <View style={styles.helperInfo}>
                <Text style={styles.helperName}>{helper.name}</Text>
                <View style={styles.helperMeta}>
                  <Text style={styles.helperCategory}>
                    {helper.roles?.length > 0 ? helper.roles.join(', ') : 'Helper'}
                  </Text>
                  <Text style={styles.helperDistance}>{helper.ward || 'Nearby'}</Text>
                </View>
                {helper.skills?.length > 0 && (
                  <Text style={styles.skillsText}>Skills: {helper.skills.join(', ')}</Text>
                )}
              </View>
            </View>
          ))
        ) : (
          <Text style={{ textAlign: 'center', color: '#999', marginVertical: 20 }}>
            {searchQuery ? "No matching helpers found." : "No registered helpers found yet."}
          </Text>
        )}

        <View style={styles.gridContainer}>
          <View style={styles.gridRow}>
            <TouchableOpacity style={styles.gridItem}>
              <MaterialCommunityIcons name="phone-alert" size={32} color="#D1A3A4" />
              <Text style={styles.gridItemText}>Emergency assistance</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.gridItem}>
              <MaterialCommunityIcons name="hand-heart" size={32} color="#9FC9A3" />
              <Text style={styles.gridItemText}>Local aid</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9F9' },
  scrollContent: { padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  userSection: { marginBottom: 25 },
  greeting: { fontSize: 28, color: '#000' },
  subGreeting: { fontSize: 16, color: '#666' },
  searchBar: { backgroundColor: '#F0F0F0', borderRadius: 15, elevation: 0, marginBottom: 15 },
  searchInput: { fontSize: 16 },
  actionButtons: { gap: 15, marginBottom: 30, marginTop: 10 },
  actionBtn: { padding: 20, borderRadius: 15 },
  actionBtnTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  actionBtnSub: { fontSize: 14, color: '#fff', marginTop: 4 },
  sectionHeader: { marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold' },
  helperCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 15, elevation: 2 },
  helperInfo: { marginLeft: 15, flex: 1 },
  helperName: { fontSize: 18, fontWeight: 'bold' },
  helperMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  helperCategory: { color: '#666', fontSize: 13 },
  helperDistance: { color: '#666', fontSize: 12 },
  skillsText: { fontSize: 12, color: '#8E7DA8', marginTop: 4, fontStyle: 'italic' },
  gridContainer: { marginTop: 10, gap: 15 },
  gridRow: { flexDirection: 'row', gap: 15 },
  gridItem: { flex: 1, backgroundColor: '#F0F0F0', padding: 15, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  gridItemText: { fontSize: 12, textAlign: 'center', marginTop: 8, color: '#444' },
});
