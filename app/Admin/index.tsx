import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert, Platform } from 'react-native';
import { Text, Card, Button, Avatar, Searchbar, SegmentedButtons } from 'react-native-paper';
import { collection, getDocs, doc, updateDoc, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../src/services/firebase';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function AdminDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [tab, setTab] = useState('approvals'); // 'approvals' or 'services'

  const loadData = async () => {
    setLoading(true);
    try {
      if (tab === 'approvals') {
        const q = query(collection(db, 'users'), where('approved', '==', false));
        const snap = await getDocs(q);
        setData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } else {
        const q = query(collection(db, 'requests'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        setData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [tab]);

  const handleApprove = async (id: string) => {
    try {
      await updateDoc(doc(db, 'users', id), { approved: true });
      const msg = 'User approved successfully!';
      if (Platform.OS === 'web') alert(msg); else Alert.alert('Success', msg);
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const filteredData = data.filter(item =>
    (item.name || item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.ward || item.category || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.push('/(tabs)')} style={styles.iconBtn}>
            <MaterialCommunityIcons name="home" size={26} color="black" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Admin</Text>
        </View>
        <TouchableOpacity onPress={() => router.replace('/login')} style={styles.iconBtn}>
          <MaterialCommunityIcons name="logout" size={24} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Searchbar
          placeholder={tab === 'approvals' ? "Search users..." : "Search services..."}
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />

        <SegmentedButtons
          value={tab}
          onValueChange={setTab}
          buttons={[
            { value: 'approvals', label: 'Approvals', icon: 'account-check' },
            { value: 'services', label: 'Services', icon: 'tools' },
          ]}
          style={styles.tabs}
        />

        {loading ? (
          <ActivityIndicator animating={true} color="#8E7DA8" style={{ marginTop: 50 }} />
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {filteredData.length === 0 ? (
              <Text style={styles.emptyText}>No items found.</Text>
            ) : (
              filteredData.map(item => (
                <Card key={item.id} style={styles.card}>
                  <Card.Content style={styles.cardContent}>
                    {tab === 'approvals' ? (
                      <>
                        <Avatar.Text
                          size={50}
                          label={item.name?.substring(0, 2).toUpperCase() || '??'}
                          style={{ backgroundColor: '#8E7DA8' }}
                        />
                        <View style={styles.info}>
                          <Text style={styles.name}>{item.name}</Text>
                          <Text style={styles.subInfo}>Roles: {item.roles?.join(', ')}</Text>
                          <Text style={styles.loc}>{item.ward}, {item.district}</Text>
                        </View>
                      </>
                    ) : (
                      <View style={styles.info}>
                        <Text style={styles.name}>{item.title}</Text>
                        <Text style={styles.subInfo}>{item.category} • ₹{item.budgetINR || 'Open'}</Text>
                        <Text style={[styles.status, { color: item.status === 'open' ? '#2ECC71' : '#E67E22' }]}>
                          Status: {item.status?.toUpperCase()}
                        </Text>
                      </View>
                    )}
                  </Card.Content>
                  {tab === 'approvals' && (
                    <Card.Actions>
                      <Button mode="contained" onPress={() => handleApprove(item.id)} buttonColor="#2ECC71">
                        Approve
                      </Button>
                    </Card.Actions>
                  )}
                </Card>
              ))
            )}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE'
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerTitle: { fontSize: 22, fontWeight: 'bold' },
  iconBtn: { padding: 5 },
  content: { flex: 1, padding: 15 },
  searchBar: { marginBottom: 15, backgroundColor: '#FFF', borderRadius: 12 },
  tabs: { marginBottom: 15 },
  scrollContent: { paddingBottom: 20 },
  card: { marginBottom: 12, borderRadius: 12, backgroundColor: '#fff', elevation: 2 },
  cardContent: { flexDirection: 'row', alignItems: 'center' },
  info: { marginLeft: 15, flex: 1 },
  name: { fontSize: 18, fontWeight: 'bold' },
  subInfo: { fontSize: 14, color: '#666', marginTop: 2 },
  loc: { fontSize: 12, color: '#999' },
  status: { fontSize: 12, fontWeight: 'bold', marginTop: 4 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' }
});
