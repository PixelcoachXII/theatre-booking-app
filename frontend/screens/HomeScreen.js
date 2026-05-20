import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import api from '../api/client';

export default function HomeScreen({ navigation }) {
  const [shows, setShows] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchShows = async (q = '') => {
    try {
      const { data } = await api.get('/shows', { params: q ? { title: q } : {} });
      setShows(data.data || []);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { fetchShows(); }, []);

  return (
    <View style={styles.container}>
      <TextInput style={styles.search} placeholder="Search by title..." placeholderTextColor="#757575" value={search} onChangeText={(t) => { setSearch(t); if(t.length>2) fetchShows(t); if(!t.length) fetchShows(); }} />
      {loading ? <ActivityIndicator size="large" color="#E53935" style={{marginTop:40}} /> : (
        <FlatList data={shows} keyExtractor={i=>i.show_id.toString()} contentContainerStyle={{padding:16}}
          renderItem={({item}) => (
            <TouchableOpacity style={styles.card} onPress={()=>navigation.navigate('ShowDetails', {showId:item.show_id, title:item.title})}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta}>🎭 {item.theatre_name} • 📍 {item.location}</Text>
              <Text style={styles.meta}>⏱️ {item.duration_minutes} min • {item.age_rating}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No shows found</Text>} />
      )}
      <TouchableOpacity style={styles.profileBtn} onPress={()=>navigation.navigate('Profile')}>
        <Text style={styles.profileText}>👤 Profile</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  search: { backgroundColor: '#1E1E1E', color: '#FFFFFF', margin: 16, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#3A3A3A' },
  card: { backgroundColor: '#2C2C2C', padding: 18, borderRadius: 14, marginBottom: 14 },
  title: { fontSize: 18, fontWeight: '600', color: '#FFFFFF' },
  meta: { fontSize: 14, color: '#B0B0B0', marginTop: 6 },
  empty: { textAlign: 'center', color: '#757575', marginTop: 40 },
  profileBtn: { position: 'absolute', bottom: 24, right: 24, backgroundColor: '#E53935', padding: 16, borderRadius: 50, elevation: 4, shadowColor: '#000', shadowOffset: {width:0, height:2}, shadowOpacity: 0.3, shadowRadius: 4 },
  profileText: { color: '#FFFFFF', fontWeight: '600' }
});