import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, ActivityIndicator } from 'react-native';
import { Text, Searchbar } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/services/firebase';

const JobCard = ({ title, price, distance, description, time, imageUri }: any) => (
  <View style={styles.card}>
    <View style={styles.cardTop}>
      <Image
        source={{ uri: imageUri || 'https://img.freepik.com/free-vector/hand-drawn-plumbing-illustration_23-2149457220.jpg' }}
        style={styles.cardImage}
      />
      <View style={styles.cardInfo}>
        <Text style={styles.jobTitle}>{title}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.price}>₹ {price || 'Open'}</Text>
          <Text style={styles.distance}>{distance || 'Nearby'}</Text>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {description}
        </Text>
      </View>
    </View>
    <View style={styles.cardBottom}>
      <Text style={styles.time}>{time || 'Flexible'}</Text>
      <TouchableOpacity style={styles.acceptBtn}>
        <Text style={styles.acceptBtnText}>Accept</Text>
      </TouchableOpacity>
    </View>
  </View>
);

export default function FindWork() {
  const router = useRouter();
  const { q } = useLocalSearchParams(); // Get search query from voice/nav
  const [searchQuery, setSearchQuery] = useState((q as string) || '');
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<any[]>([]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const jobsCol = collection(db, 'requests');
      const qSnap = await getDocs(query(jobsCol, where('status', '==', 'open')));
      const allJobs = qSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setJobs(allJobs);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Filter jobs based on search query
  const filteredJobs = jobs.filter(job =>
    job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
           <MaterialCommunityIcons name="chevron-left" size={32} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find Work</Text>
        <Text style={styles.headerSub}>
          {searchQuery ? `Results for "${searchQuery}"` : "Here are jobs nearby"}
        </Text>
      </View>

      <Searchbar
        placeholder="Search for work or help"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
        inputStyle={styles.searchInput}
        iconColor="#999"
      />

      {loading ? (
        <ActivityIndicator animating={true} color="#8E7DA8" style={{ marginTop: 20 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {filteredJobs.length === 0 ? (
            <View style={styles.noResults}>
              <MaterialCommunityIcons name="magnify-close" size={60} color="#ccc" />
              <Text style={styles.noResultsText}>No jobs found matching your search.</Text>
            </View>
          ) : (
            filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                title={job.title}
                price={job.budgetINR}
                distance={job.ward}
                description={job.description}
                time={job.createdAt ? new Date(job.createdAt).toLocaleDateString() : ''}
                imageUri={null} // Can add logic for category based images
              />
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F5F9',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  backBtn: {
    marginLeft: -10,
    marginBottom: 5,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
  },
  headerSub: {
    fontSize: 18,
    color: '#555',
    marginTop: 4,
  },
  searchBar: {
    margin: 20,
    backgroundColor: '#fff',
    borderRadius: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchInput: {
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  cardTop: {
    flexDirection: 'row',
  },
  cardImage: {
    width: 100,
    height: 100,
    borderRadius: 15,
    backgroundColor: '#F0F0F0',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 15,
  },
  jobTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6B4E71',
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 15,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  distance: {
    fontSize: 16,
    color: '#666',
  },
  description: {
    marginTop: 10,
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    borderTopWidth: 0,
    paddingTop: 5,
  },
  time: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  acceptBtn: {
    backgroundColor: '#7FA082',
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 12,
  },
  acceptBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  noResults: {
    alignItems: 'center',
    marginTop: 50,
  },
  noResultsText: {
    marginTop: 10,
    color: '#999',
    fontSize: 16,
  }
});
