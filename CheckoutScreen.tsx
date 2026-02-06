import React from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet, ScrollView, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import { useApp } from './AppContext';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from './App';
import { CommonActions } from '@react-navigation/native';

export const CheckoutScreen = ({ navigation, route }: StackScreenProps<RootStackParamList, 'Checkout'>) => {
  const { cart, clearCart, theme, isDarkMode, toggleTheme } = useApp();
  
  const buyNowItem = route.params?.buyNowItem;
  const itemsToCheckout = buyNowItem ? [buyNowItem] : cart;
  const total = itemsToCheckout.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleFinalCheckout = () => {
    Alert.alert("Success", "Checkout successful", [
      { 
        text: "OK", 
        onPress: () => {
          if (!buyNowItem) clearCart();
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Home' }],
            })
          );
        }
      }
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      {/* FULL-WIDTH HEADER WITH FIXED HEIGHT */}
      <View style={[styles.customHeader, { borderBottomColor: isDarkMode ? '#333' : '#f0f0f0' }]}>
        <Text style={[styles.title, { color: theme.text }]}>
          {buyNowItem ? "Direct Purchase" : "Order Summary"}
        </Text>
        
        {/* REPLACED EMOJI WITH IONICONS */}
        <TouchableOpacity 
          style={styles.themeToggle} 
          onPress={toggleTheme}
          activeOpacity={0.7}
        >
          <Ionicons 
            name={isDarkMode ? "sunny" : "moon"} 
            size={26} 
            color={isDarkMode ? "#FFD700" : "#555"} 
          />
        </TouchableOpacity>
      </View>
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {itemsToCheckout.map(item => (
          <View key={item.id} style={[styles.summaryRow, { borderBottomColor: isDarkMode ? '#333' : '#f0f0f0' }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemName, { color: theme.text }]}>{item.name}</Text>
              <Text style={{ color: theme.text, opacity: 0.6 }}>Qty: {item.qty}</Text>
            </View>
            <Text style={[styles.itemPrice, { color: theme.text }]}>
              ₱{(item.price * item.qty).toLocaleString()}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: isDarkMode ? '#444' : '#eee' }]}>
        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, { color: theme.text }]}>Total Amount</Text>
          <Text style={[styles.totalText, { color: theme.primary }]}>
            ₱{total.toLocaleString()}
          </Text>
        </View>

        <TouchableOpacity 
          style={[styles.mainBtn, { backgroundColor: '#34C759' }]} 
          onPress={handleFinalCheckout}
        >
          <Text style={styles.btnText}>Confirm Payment</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.cancelBtn}
        >
          <Text style={{ color: '#FF3B30', fontWeight: 'bold' }}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  customHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    height: 100,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 40,
    borderBottomWidth: 1,
  },
  title: { fontSize: 22, fontWeight: 'bold' },
  themeToggle: { 
    padding: 10,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center'
  },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },
  summaryRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingVertical: 20, 
    borderBottomWidth: 1, 
  },
  itemName: { fontSize: 16, fontWeight: '600' },
  itemPrice: { fontSize: 16, fontWeight: '700' },
  footer: { 
    padding: 25,
    paddingBottom: Platform.OS === 'ios' ? 40 : 25,
    borderTopWidth: 1,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  totalRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 20 
  },
  totalLabel: { fontSize: 18, fontWeight: '500' },
  totalText: { fontSize: 28, fontWeight: 'bold' },
  mainBtn: { 
    padding: 18, 
    borderRadius: 16, 
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
  },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
  cancelBtn: { alignItems: 'center', marginTop: 15, padding: 5 }
});