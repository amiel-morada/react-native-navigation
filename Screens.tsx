import React from 'react';
import { View, Text, Button, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useApp } from './AppContext';
import { StackScreenProps } from '@react-navigation/stack';

// Define the Navigation types
export type RootStackParamList = {
  Home: undefined;
  Cart: undefined;
  Checkout: undefined;
};

export const HomeScreen = ({ navigation }: StackScreenProps<RootStackParamList, 'Home'>) => {
  const { products, addToCart, theme, toggleTheme, isDarkMode } = useApp();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Store</Text>
        <Button title={isDarkMode ? "☀️" : "🌙"} onPress={toggleTheme} />
      </View>
      <FlatList
        data={products}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <View>
              <Text style={[styles.pName, { color: theme.text }]}>{item.name}</Text>
              <Text style={{ color: theme.text }}>${item.price}</Text>
            </View>
            <Button title="Add" onPress={() => addToCart(item)} />
          </View>
        )}
      />
      <TouchableOpacity style={styles.mainBtn} onPress={() => navigation.navigate('Cart')}>
        <Text style={styles.btnText}>Go to Cart</Text>
      </TouchableOpacity>
    </View>
  );
};

export const CartScreen = ({ navigation }: StackScreenProps<RootStackParamList, 'Cart'>) => {
  const { cart, updateQty, theme } = useApp();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={cart}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={{ color: theme.text }}>{item.name} (${item.price * item.qty})</Text>
            <View style={styles.qtyRow}>
              <Button title="-" onPress={() => updateQty(item.id, -1)} />
              <Text style={{ marginHorizontal: 15, color: theme.text }}>{item.qty}</Text>
              <Button title="+" onPress={() => updateQty(item.id, 1)} />
            </View>
          </View>
        )}
      />
      <TouchableOpacity 
        style={[styles.mainBtn, { backgroundColor: '#34C759' }]} 
        onPress={() => navigation.navigate('Checkout')}
      >
        <Text style={styles.btnText}>Proceed to Checkout</Text>
      </TouchableOpacity>
    </View>
  );
};

export const CheckoutScreen = ({ navigation }: StackScreenProps<RootStackParamList, 'Checkout'>) => {
  const { cart, clearCart, theme } = useApp();
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCheckout = () => {
    Alert.alert("Success", "Checkout successful", [
      { text: "OK", onPress: () => { clearCart(); navigation.navigate('Home'); } }
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Summary</Text>
      {cart.map(item => (
        <View key={item.id} style={styles.summaryLine}>
          <Text style={{ color: theme.text }}>{item.name} x{item.qty}</Text>
          <Text style={{ color: theme.text }}>${item.price * item.qty}</Text>
        </View>
      ))}
      <View style={styles.totalBox}>
        <Text style={[styles.totalText, { color: theme.text }]}>Total: ${total}</Text>
      </View>
      <TouchableOpacity style={[styles.mainBtn, { backgroundColor: '#5856D6' }]} onPress={handleCheckout}>
        <Text style={styles.btnText}>Checkout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, marginTop: 40 },
  title: { fontSize: 24, fontWeight: 'bold' },
  card: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, marginBottom: 15, borderRadius: 12, elevation: 2 },
  pName: { fontSize: 18, fontWeight: '600' },
  mainBtn: { padding: 18, borderRadius: 12, backgroundColor: '#007AFF', alignItems: 'center', marginTop: 10 },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  qtyRow: { flexDirection: 'row', alignItems: 'center' },
  summaryLine: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  totalBox: { borderTopWidth: 1, borderTopColor: '#ccc', marginTop: 20, paddingTop: 20 },
  totalText: { fontSize: 22, fontWeight: 'bold', textAlign: 'right' }
});