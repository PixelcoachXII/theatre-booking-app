import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import api from '../api/client';

export default function ShowDetailsScreen({ route, navigation }) {
  const { showId, title } = route.params;
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/showtimes/${showId}`);
        setShowtimes(data.data || []);
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    fetch();
  }, [showId]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{title}</Text>
      {loading ? <ActivityIndicator size="large" color="#E53935" style={{marginTop:30}} /> : (
        <FlatList data={showtimes} keyExtractor={i=>i.showtime_id.toString()} contentContainerStyle={{padding:16}}
          renderItem={({item}) => (
            <TouchableOpacity style={styles.row} onPress={()=>navigation.navigate('Booking', {showtimeId:item.showtime_id})}>
              <View>
                <Text style={styles.time}>{new Date(item.start_time).toLocaleString()}</Text>
                <Text style={styles.price}>{item.price_category} • {item.available_seats} seats left</Text>
              </View>
              <Text style={styles.bookBtn}>Book →</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No showtimes available</Text>} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { fontSize: 22, fontWeight: 'bold', padding: 16, backgroundColor: '#1E1E1E', borderBottomWidth: 1, borderColor: '#3A3A3A', color: '#FFFFFF' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#2C2C2C', padding: 16, borderRadius: 12, marginBottom: 10 },
  time: { fontSize: 15, fontWeight: '500', color: '#FFFFFF' },
  price: { fontSize: 13, color: '#B0B0B0', marginTop: 4 },
  bookBtn: { color: '#E53935', fontWeight: '600', fontSize: 15 },
  empty: { textAlign: 'center', color: '#757575', marginTop: 40 }
});