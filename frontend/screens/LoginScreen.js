import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import api from '../api/client';
import { saveAuth } from '../utils/auth';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert('Error', 'Please fill all fields');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      await saveAuth(data.token, data.user);
      if (Platform.OS === 'web') console.log('🔍 Web token saved');
      setTimeout(() => navigation.reset({ index: 0, routes: [{ name: 'Home' }] }), 0);
      Alert.alert('Success', 'Welcome back!');
    } catch (err) {
      Alert.alert('Login Failed', err.response?.data?.error || 'Network error');
    } finally { setLoading(false); }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎭 Theatre Booking</Text>
      <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#757575" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" editable={!loading} />
      <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#757575" value={password} onChangeText={setPassword} secureTextEntry editable={!loading} />
      <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleLogin} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Login</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Register')} disabled={loading}>
        <Text style={styles.link}>Don't have an account? Register</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#121212' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 32, color: '#FFFFFF' },
  input: { backgroundColor: '#1E1E1E', color: '#FFFFFF', padding: 16, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#3A3A3A' },
  btn: { backgroundColor: '#E53935', padding: 16, borderRadius: 12, alignItems: 'center' },
  btnDisabled: { backgroundColor: '#B71C1C', opacity: 0.7 },
  btnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 16 },
  link: { textAlign: 'center', marginTop: 20, color: '#FF8A80' }
});