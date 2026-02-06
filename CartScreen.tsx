import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, Alert, Platform, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import { useApp } from './AppContext';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from './App';

export const CartScreen = ({ navigation }: StackScreenProps<RootStackParamList, 'Cart'>) => {
  const { cart, updateQty, theme, toggleTheme, isDarkMode, removeFromCart } = useApp();
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const isSelectionMode = selectedItems.length > 0;
  const allSelected = cart.length > 0 && selectedItems.length === cart.length;

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', () => {
      cart.forEach(item => {
        if (item.qty <= 0) removeFromCart(item.id);
      });
    });
    return unsubscribe;
  }, [navigation, cart]);

  const toggleSelect = (id: string) => {
    setSelectedItems(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAllToggle = () => {
    if (allSelected) {
      setSelectedItems([]);
    } else {
      setSelectedItems(cart.map(item => item.id));
    }
  };

  const confirmBulkDelete = () => {
    Alert.alert("Remove Selected", `Remove ${selectedItems.length} items?`, [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Remove All", 
        style: "destructive", 
        onPress: () => {
          selectedItems.forEach(id => removeFromCart(id));
          setSelectedItems([]);
        } 
      }
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backIconButton}>
          <Ionicons name="arrow-back" size={26} color={theme.text} />
        </TouchableOpacity>
        
        <Text style={[styles.title, { color: theme.text }]}>
          {isSelectionMode ? `${selectedItems.length} Selected` : 'My Cart'}
        </Text>

        <View style={styles.headerRight}>
          {isSelectionMode && (
            <TouchableOpacity onPress={confirmBulkDelete} style={styles.bulkDeleteBtn}>
              <Ionicons name="trash-outline" size={24} color="#FF3B30" />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.iconBtn} onPress={toggleTheme}>
            <Ionicons 
              name={isDarkMode ? "sunny" : "moon"} 
              size={24} 
              color={isDarkMode ? "#FFD700" : "#555"} 
            />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={cart}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 100, flexGrow: 1 }}
        scrollEnabled={cart.length > 0} 
        
        ListEmptyComponent={
          <View style={styles.emptyWrapper}>
            <Text style={[styles.emptyText, { color: theme.text }]}>- Cart empty -</Text>
          </View>
        }
        renderItem={({ item }) => {
          const isSelected = selectedItems.includes(item.id);
          return (
            <TouchableOpacity 
              activeOpacity={0.9}
              onPress={() => isSelectionMode ? toggleSelect(item.id) : null}
              onLongPress={() => toggleSelect(item.id)}
              style={[
                styles.card, 
                { backgroundColor: theme.card },
                isSelected && { borderColor: theme.primary, borderWidth: 2 }
              ]}
            >
              <TouchableOpacity 
                style={[styles.checkbox, { borderColor: theme.text + '40' }, isSelected && { backgroundColor: theme.primary, borderColor: theme.primary }]}
                onPress={() => toggleSelect(item.id)}
              >
                {isSelected && <Ionicons name="checkmark" size={14} color="white" />}
              </TouchableOpacity>

              <View style={styles.imageContainer}>
                <Image source={{ uri: item.image }} style={styles.productImage} resizeMode="cover" />
              </View>

              <View style={styles.productInfo}>
                <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={1} ellipsizeMode="tail">
                  {item.name}
                </Text>
                <Text style={[styles.itemPrice, { color: theme.text }]}>
                  ₱{(item.price * item.qty).toLocaleString()}
                </Text>
              </View>
              
              <View style={styles.actionArea}>
                {!isSelectionMode ? (
                  <View style={styles.qtyRow}>
                    <TouchableOpacity 
                      style={[styles.qtyBtn, { borderColor: theme.primary }]} 
                      onPress={() => item.qty > 0 && updateQty(item.id, -1)}
                    >
                      <Ionicons name="remove" size={18} color={theme.primary} />
                    </TouchableOpacity>
                    <Text style={[styles.qtyText, { color: item.qty === 0 ? '#FF3B30' : theme.text }]}>
                      {item.qty}
                    </Text>
                    <TouchableOpacity 
                      style={[styles.qtyBtn, { borderColor: theme.primary }]} 
                      onPress={() => updateQty(item.id, 1)}
                    >
                      <Ionicons name="add" size={18} color={theme.primary} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Text style={[styles.selectedLabel, { color: theme.primary }]}>
                    {isSelected ? "Selected" : ""}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.footer}>
        {isSelectionMode ? (
          <TouchableOpacity 
            style={[styles.mainBtn, { backgroundColor: theme.text }]} 
            onPress={handleSelectAllToggle}
          >
            <Text style={[styles.btnText, { color: theme.background }]}>
              {allSelected ? "Deselect All" : "Select All"}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[
              styles.mainBtn, 
              { backgroundColor: theme.primary }, 
              !cart.some(item => item.qty > 0) && { backgroundColor: '#8E8E93' }
            ]} 
            onPress={() => navigation.navigate('Checkout')}
            disabled={!cart.some(item => item.qty > 0)}
          >
            <Text style={styles.btnText}>Proceed to Checkout</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  backIconButton: { padding: 5 },
  bulkDeleteBtn: { marginRight: 15, padding: 5 },
  title: { fontSize: 20, fontWeight: 'bold' },
  iconBtn: { padding: 5 },
  card: { 
    flexDirection: 'row', padding: 12, marginBottom: 12, borderRadius: 16, alignItems: 'center',
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4,
    borderWidth: 2, borderColor: 'transparent', minHeight: 90,
  },
  checkbox: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  imageContainer: { width: 65, height: 65, borderRadius: 12, backgroundColor: '#eee', marginLeft: 12, overflow: 'hidden' },
  productImage: { width: '100%', height: '100%' },
  productInfo: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  itemName: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  itemPrice: { fontSize: 14, fontWeight: '500', opacity: 0.7 },
  actionArea: { marginLeft: 8, justifyContent: 'center', alignItems: 'flex-end', minWidth: 90 },
  selectedLabel: { fontStyle: 'italic', fontWeight: '600', fontSize: 13 },
  qtyRow: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { width: 28, height: 28, justifyContent: 'center', alignItems: 'center', borderRadius: 6, borderWidth: 1.2 },
  qtyText: { marginHorizontal: 8, fontSize: 16, fontWeight: 'bold', minWidth: 20, textAlign: 'center' },
  footer: { padding: 20, paddingBottom: 35 },
  mainBtn: { padding: 18, borderRadius: 16, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  emptyWrapper: { marginTop: 0, alignItems: 'center' },
  emptyText: { fontStyle: 'italic', opacity: 0.5, fontSize: 16 }
});