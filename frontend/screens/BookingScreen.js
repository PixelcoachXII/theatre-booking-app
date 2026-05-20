import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import api from '../api/client';

export default function BookingScreen({ route, navigation }) {
  const [seats, setSeats] = useState('1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const showtimeId = route?.params?.showtimeId ? Number(route.params.showtimeId) : null;

  useEffect(() => {
    if (Platform.OS === 'web') console.log('🔍 Booking params:', { showtimeId });
    if (!showtimeId) setError('Missing showtime info. Please go back.');
  }, [showtimeId, route?.params]);

  const handleBook = async () => {
    if (!showtimeId) return Alert.alert('Error', 'Missing showtime info');
    const count = parseInt(seats, 10);
    if (isNaN(count) || count < 1 || count > 10) return Alert.alert('Error', 'Select 1-10 seats');
    
    setLoading(true); setError(null);
    try {
      console.log('📤 Booking:', { showtime_id: showtimeId, seat_count: count });
      await api.post('/reservations', { showtime_id: showtimeId, seat_count: count });
      Alert.alert('Success', 'Reservation confirmed!', [{ text: 'View Bookings', onPress: () => navigation.replace('Profile') }]);
    } catch (err) {
      const backend = err.response?.data;
      let msg = 'Network error.';
      if (backend?.error) msg = backend.error;
      else if (backend?.message) msg = backend.message;
      else if (Array.isArray(backend?.errors)) msg = backend.errors.map(e=>e.msg||e.message).join('\n');
      setError(msg);
      Alert.alert('Booking Failed', msg);
    } finally { setLoading(false); }
  };

  if (error) return (
    <View style={[styles.container, styles.center]}>
      <Text style={styles.errorTitle}>⚠️ {error}</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={() => navigation.goBack()}><Text style={styles.retryText}>Go Back</Text></TouchableOpacity>
    </View>
  );

  if (loading) return (
    <View style={[styles.container, styles.center]}>
      <ActivityIndicator size="large" color="#E53935" />
      <Text style={styles.loadingText}>Confirming your booking...</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Number of Seats</Text>
      <TextInput style={styles.input} keyboardType="number-pad" value={seats} onChangeText={setSeats} editable={!loading} maxLength={2} />
      <Text style={styles.hint}>Max 10 seats per booking</Text>
      <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleBook} disabled={loading || !showtimeId}>
        <Text style={styles.btnText}>Confirm Booking</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.goBack()} disabled={loading}>
        <Text style={styles.link}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#121212' },
  center: { justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 12, color: '#FFFFFF' },
  input: { backgroundColor: '#1E1E1E', color: '#FFFFFF', padding: 16, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: '#3A3A3A', fontSize: 18, textAlign: 'center' },
  hint: { fontSize: 13, color: '#B0B0B0', marginBottom: 24, textAlign: 'center' },
  btn: { backgroundColor: '#E53935', padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  btnDisabled: { backgroundColor: '#B71C1C', opacity: 0.7 },
  btnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 16 },
  link: { textAlign: 'center', color: '#FF8A80' },
  errorTitle: { fontSize: 18, fontWeight: 'bold', color: '#FF5252', marginBottom: 12, textAlign: 'center' },
  retryBtn: { backgroundColor: '#E53935', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  retryText: { color: '#FFFFFF', fontWeight: '600' },
  loadingText: { marginTop: 16, fontSize: 15, color: '#B0B0B0' }
});