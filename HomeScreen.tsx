import React, { useState, useMemo, useRef } from 'react';
import { 
  View, Text, TextInput, ScrollView, FlatList, 
  TouchableOpacity, Image, StyleSheet, Dimensions, 
  Modal, TextInput as RNTextInput, KeyboardAvoidingView, 
  Platform, Pressable, Animated 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import { useApp } from './AppContext';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from './App';

const { width, height } = Dimensions.get('window');

export const HomeScreen = ({ navigation }: StackScreenProps<RootStackParamList, 'Home'>) => {
  const { products, addToCart, theme, toggleTheme, isDarkMode } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [modalQty, setModalQty] = useState('1');
  const [qtyError, setQtyError] = useState(false);

  // Animation States
  const slideAnim = useRef(new Animated.Value(height)).current;
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const [showToast, setShowToast] = useState(false);

  const triggerToast = () => {
    setShowToast(true);
    Animated.sequence([
      Animated.timing(toastOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(toastOpacity, { toValue: 0, duration: 300, useNativeDriver: true })
    ]).start(() => setShowToast(false));
  };

  const openProduct = (product: any) => {
    setSelectedProduct(product);
    setModalQty('1');
    setQtyError(false);
    Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  };

  const closeModal = () => {
    Animated.timing(slideAnim, { toValue: height, duration: 250, useNativeDriver: true }).start(() => setSelectedProduct(null));
  };

  const handleQtyChange = (val: string) => {
    const cleanVal = val.replace(/[^0-9]/g, '');
    setModalQty(cleanVal);
    if (parseInt(cleanVal) >= 1) setQtyError(false);
  };

  const handleAddToCart = () => {
    const qty = parseInt(modalQty);
    if (!qty || qty < 1) {
      setQtyError(true);
      return;
    }
    addToCart(selectedProduct, qty);
    closeModal();
    triggerToast();
  };

  const handleBuyNow = () => {
    const qty = parseInt(modalQty);
    if (!qty || qty < 1) {
      setQtyError(true);
      return;
    }

    const directPurchaseItem = {
      ...selectedProduct,
      qty: qty
    };

    closeModal();
    navigation.navigate('Checkout', { buyNowItem: directPurchaseItem });
  };

  const categories = ['all', 'electronics', 'beauty', 'fashion', 'groceries', 'accessories'];

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory, products]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Search Header */}
      <View style={styles.topHeader}>
        <TextInput 
          style={[styles.searchBar, { backgroundColor: theme.card, color: theme.text }]}
          placeholder="Search products..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Cart')}>
          <Ionicons name="cart-outline" size={26} color={theme.text} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconBtn} onPress={toggleTheme}>
          <Ionicons 
            name={isDarkMode ? "sunny" : "moon"} 
            size={24} 
            color={isDarkMode ? "#FFD700" : "#555"} 
          />
        </TouchableOpacity>
      </View>

      {/* Disappearing Toast */}
      {showToast && (
        <Animated.View style={[styles.toastContainer, { opacity: toastOpacity }]}>
          <Text style={styles.toastText}>Product added to cart!</Text>
        </Animated.View>
      )}

      {/* Filter Categories */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map(cat => (
            <TouchableOpacity key={cat} onPress={() => setActiveCategory(cat)}
              style={[styles.filterItem, activeCategory === cat && { borderBottomColor: theme.primary, borderBottomWidth: 2 }]}>
              <Text style={[styles.filterText, { color: theme.text, textTransform: 'capitalize' }]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Product List */}
      <FlatList
        data={filteredProducts}
        numColumns={2}
        keyExtractor={item => item.id}
        columnWrapperStyle={styles.columnWrapper}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.productCard, { backgroundColor: theme.card }]} 
            onPress={() => openProduct(item)}
          >
            <Image source={{ uri: item.image }} style={styles.productImg} />
            <View style={styles.productInfo}>
              <Text numberOfLines={1} style={[styles.pName, { color: theme.text }]}>{item.name}</Text>
              <Text style={[styles.priceText, { color: theme.primary }]}>₱{item.price.toLocaleString()}</Text>
              
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={14} color="#FFD700" />
                <Text style={[styles.ratingText, { color: theme.text, opacity: 0.6 }]}> {item.rating}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      <Modal visible={!!selectedProduct} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeModal} />
          
          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ width: '100%' }}
          >
            <Animated.View style={[styles.modalContent, { backgroundColor: theme.card, transform: [{ translateY: slideAnim }] }]}>
              <View style={styles.dragHandle} />
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                <Image source={{ uri: selectedProduct?.image }} style={styles.modalImg} />
                <View style={styles.modalDetails}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>{selectedProduct?.name}</Text>
                  <Text style={{ color: theme.primary, fontSize: 22, fontWeight: 'bold' }}>₱{selectedProduct?.price.toLocaleString()}</Text>
                  
                  <View style={styles.qtySection}>
                    {qtyError && <Text style={styles.errorText}>Must have at least 1</Text>}
                    <View style={styles.qtyContainer}>
                      <Text style={{ color: theme.text, fontWeight: 'bold' }}>Quantity:</Text>
                      <View style={[styles.qtyPicker, qtyError && { borderColor: '#FF3B30' }]}>
                        <TouchableOpacity onPress={() => handleQtyChange(Math.max(0, parseInt(modalQty || "1") - 1).toString())} style={styles.qtyAction}>
                          <Ionicons name="remove" size={20} color={theme.text} />
                        </TouchableOpacity>
                        <RNTextInput 
                          style={[styles.qtyInput, { color: theme.text }]}
                          keyboardType="numeric"
                          value={modalQty}
                          onChangeText={handleQtyChange}
                          placeholder="0"
                        />
                        <TouchableOpacity onPress={() => handleQtyChange((parseInt(modalQty || "0") + 1).toString())} style={styles.qtyAction}>
                          <Ionicons name="add" size={20} color={theme.text} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>

                  <TouchableOpacity 
                    style={[styles.modalMainBtn, { backgroundColor: theme.primary }]} 
                    onPress={handleAddToCart}
                  >
                    <Text style={styles.btnText}>Add to Cart</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.modalMainBtn, { backgroundColor: '#34C759', marginTop: 10 }]} 
                    onPress={handleBuyNow}
                  >
                    <Text style={styles.btnText}>Buy Now</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </Animated.View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 15, paddingTop: 50 },
  topHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  searchBar: { flex: 1, height: 45, borderRadius: 12, paddingHorizontal: 15, marginRight: 5 },
  iconBtn: { padding: 8, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  toastContainer: {
    position: 'absolute',
    top: 100,
    alignSelf: 'center',
    backgroundColor: '#323232',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
    zIndex: 9999,
    elevation: 10,
  },
  toastText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  filterContainer: { height: 50, marginBottom: 10 },
  filterItem: { paddingHorizontal: 15, justifyContent: 'center', height: 40, marginRight: 5 },
  filterText: { fontWeight: 'bold', fontSize: 14 },
  columnWrapper: { justifyContent: 'space-between' },
  productCard: { width: (width / 2) - 22, borderRadius: 15, marginBottom: 15, overflow: 'hidden', elevation: 3 },
  productImg: { width: '100%', height: 130, backgroundColor: '#ddd' },
  productInfo: { padding: 10 },
  pName: { fontSize: 15, fontWeight: 'bold' },
  priceText: { fontWeight: 'bold', fontSize: 16, marginVertical: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  ratingText: { fontSize: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { height: height * 0.67, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 20, width: '100%' },
  dragHandle: { width: 45, height: 6, backgroundColor: '#ddd', borderRadius: 3, alignSelf: 'center', marginBottom: 15 },
  modalImg: { width: '100%', height: 220, borderRadius: 15, resizeMode: 'contain' },
  modalDetails: { marginTop: 10 },
  modalTitle: { fontSize: 24, fontWeight: 'bold' },
  qtySection: { marginVertical: 15 },
  errorText: { color: '#FF3B30', fontSize: 12, fontWeight: '600', marginBottom: 5, textAlign: 'right' },
  qtyContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  qtyPicker: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#eee', borderRadius: 10 },
  qtyAction: { padding: 10, width: 40, alignItems: 'center', justifyContent: 'center' },
  qtyInput: { width: 50, textAlign: 'center', fontWeight: 'bold', fontSize: 18 },
  modalMainBtn: { padding: 16, borderRadius: 15, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});