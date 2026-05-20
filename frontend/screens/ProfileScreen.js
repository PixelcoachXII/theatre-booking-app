import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import api from '../api/client';
import { clearAuth } from '../utils/auth';

export default function ProfileScreen({ navigation }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    try {
      const { data } = await api.get('/reservations/user');
      setReservations(data.data || []);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const cancel = (id) => Alert.alert('Cancel?', 'This cannot be undone.', [
    { text: 'No', style: 'cancel' },
    { text: 'Yes', onPress: async () => {
      try { await api.put(`/reservations/${id}/cancel`); Alert.alert('Cancelled'); fetch(); }
      catch { Alert.alert('Error', 'Failed to cancel'); }
    }}
  ]);

  return (
    <View style={styles.container}>
      {loading ? <ActivityIndicator size="large" color="#E53935" style={{marginTop:40}} /> : (
        <FlatList data={reservations} keyExtractor={i=>i.reservation_id.toString()} contentContainerStyle={{padding:16}}
          renderItem={({item}) => (
            <View style={styles.card}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta}>{item.theatre_name} • {new Date(item.start_time).toLocaleString()}</Text>
              <Text style={styles.meta}>Seats: {item.seat_count} • {item.price_category}</Text>
              <Text style={styles.status}>{item.status === 'confirmed' ? '✅ Confirmed' : '❌ Cancelled'}</Text>
              {item.status === 'confirmed' && <TouchableOpacity style={styles.cancelBtn} onPress={()=>cancel(item.reservation_id)}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>}
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No reservations yet</Text>} />
      )}
      <TouchableOpacity style={styles.logoutBtn} onPress={async () => { await clearAuth(); navigation.reset({ index: 0, routes: [{ name: 'Login' }] }); }}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  card: { backgroundColor: '#2C2C2C', padding: 16, borderRadius: 12, marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
  meta: { fontSize: 14, color: '#B0B0B0', marginTop: 4 },
  status: { fontSize: 13, color: '#757575', marginTop: 6, fontStyle: 'italic' },
  cancelBtn: { marginTop: 10, backgroundColor: '#B71C1C', padding: 8, borderRadius: 8, alignItems: 'center' },
  cancelText: { color: '#FFFFFF', fontWeight: '500' },
  empty: { textAlign: 'center', color: '#757575', marginTop: 40 },
  logoutBtn: { position: 'absolute', bottom: 24, left: 24, right: 24, backgroundColor: '#E53935', padding: 16, borderRadius: 12, alignItems: 'center' },
  logoutText: { color: '#FFFFFF', fontWeight: '600', fontSize: 16 }
});