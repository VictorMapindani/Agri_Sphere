import { Image } from 'expo-image';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppStore } from '@/store/use-app-store';

const leads = [
  {
    id: 'lead-1',
    farmer: 'Kudakwashe Nyoni',
    hectares: 1.2,
    request: 'Need BP1 seed + foliar feed combo',
    distanceKm: 14,
    stage: 'Vegetative',
  },
  {
    id: 'lead-2',
    farmer: 'Rutendo Chari',
    hectares: 0.8,
    request: 'Fungicide rotation advice',
    distanceKm: 22,
    stage: 'Tuber initiation',
  },
];

const dealerWorkspaceImage =
  'https://images.unsplash.com/photo-1506619216599-9d16d0903dfd?auto=format&fit=crop&w=1200&q=60';
const ratingValues = [1, 2, 3, 4, 5];

export default function DealerDashboard() {
  const colorScheme = useColorScheme() ?? 'light';
  const accent = Colors[colorScheme].tint;
  const displayName = useAppStore((state) => state.displayName) || 'Dealer';
  const dealerLocation = useAppStore((state) => state.dealerLocation);
  const dealerCoordinates = useAppStore((state) => state.dealerCoordinates);
  const products = useAppStore((state) => state.dealerProducts);
  const dealerOrders = useAppStore((state) => state.dealerOrders);
  const dealerSales = useAppStore((state) => state.dealerSales);
  const setDealerLocation = useAppStore((state) => state.setDealerLocation);
  const addDealerProduct = useAppStore((state) => state.addDealerProduct);
  const updateDealerProduct = useAppStore((state) => state.updateDealerProduct);
  const removeDealerProduct = useAppStore((state) => state.removeDealerProduct);
  const setDealerOrders = useAppStore((state) => state.setDealerOrders);
  const updateDealerSales = useAppStore((state) => state.updateDealerSales);
  const farmerRatings = useAppStore((state) => state.farmerRatings);
  const rateFarmer = useAppStore((state) => state.rateFarmer);

  const [locationInput, setLocationInput] = useState(dealerLocation);
  const [latInput, setLatInput] = useState(dealerCoordinates?.lat?.toString() ?? '');
  const [lngInput, setLngInput] = useState(dealerCoordinates?.lng?.toString() ?? '');
  const [productName, setProductName] = useState('');
  const [productQty, setProductQty] = useState('');
  const [productUnit, setProductUnit] = useState('bags');
  const [productPrice, setProductPrice] = useState('');

  const totals = useMemo(() => {
    const totalSkus = products.length;
    const totalUnits = products.reduce((sum, item) => sum + item.quantity, 0);
    const pendingOrders = dealerOrders.filter((order) => order.status !== 'fulfilled').length;
    return { totalSkus, totalUnits, pendingOrders };
  }, [products, dealerOrders]);

  const summaryCards = [
    { title: 'SKUs', value: totals.totalSkus, icon: 'shippingbox.fill' as const },
    { title: 'Units available', value: totals.totalUnits, icon: 'cart.fill' as const },
    { title: 'Sold today', value: dealerSales.soldToday, icon: 'chart.bar.fill' as const },
    { title: 'Orders pending', value: totals.pendingOrders, icon: 'creditcard' as const },
  ];

  const handleSaveLocation = () => {
    const coordsValid =
      latInput !== '' &&
      lngInput !== '' &&
      !Number.isNaN(Number(latInput)) &&
      !Number.isNaN(Number(lngInput));
    setDealerLocation(locationInput, coordsValid ? { lat: Number(latInput), lng: Number(lngInput) } : null);
  };

  const handleAddProduct = () => {
    const qty = Number(productQty);
    const price = Number(productPrice);
    if (!productName.trim() || Number.isNaN(qty) || Number.isNaN(price)) {
      return;
    }
    addDealerProduct({ name: productName.trim(), quantity: qty, unit: productUnit.trim() || 'units', priceUsd: price });
    setProductName('');
    setProductQty('');
    setProductUnit('bags');
    setProductPrice('');
  };

  const handleAdvanceOrder = (orderId: string) => {
    const flow: Record<string, 'pending' | 'confirmed' | 'fulfilled'> = {
      pending: 'confirmed',
      confirmed: 'fulfilled',
      fulfilled: 'fulfilled',
    };

    setDealerOrders(
      dealerOrders.map((order) => {
        if (order.id !== orderId) return order;
        const nextStatus = flow[order.status];
        if (order.status !== nextStatus && nextStatus === 'fulfilled') {
          updateDealerSales({
            soldToday: dealerSales.soldToday + order.quantity,
            soldMonth: dealerSales.soldMonth + order.quantity,
            ordersPending: Math.max(dealerSales.ordersPending - 1, 0),
          });
        }
        return { ...order, status: nextStatus };
      }),
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[colorScheme].background }]}> 
      <FlatList
        style={styles.container}
        contentContainerStyle={{ padding: 16, gap: 16 }}
        ListHeaderComponent={
          <>
            <ThemedView style={[styles.heroCard, { backgroundColor: Colors[colorScheme].surface }]}> 
              <View style={styles.heroRow}>
                <View style={{ flex: 1 }}>
                  <ThemedText type="title">Welcome back, {displayName}</ThemedText>
                  <ThemedText style={styles.subtitle}>Monitor products, orders and farmer leads.</ThemedText>
                </View>
                <Image source={require('@/assets/images/icon.png')} style={styles.logo} />
              </View>
              <Image source={{ uri: dealerWorkspaceImage }} style={styles.heroImage} contentFit="cover" />
            </ThemedView>

            <View style={styles.summaryGrid}>
              {summaryCards.map((card) => (
                <ThemedView key={card.title} style={[styles.summaryCard, { backgroundColor: Colors[colorScheme].surface }]}> 
                  <IconSymbol name={card.icon} color={accent} size={22} />
                  <ThemedText type="defaultSemiBold">{card.value}</ThemedText>
                  <ThemedText style={styles.muted}>{card.title}</ThemedText>
                </ThemedView>
              ))}
            </View>

            <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}> 
              <ThemedText type="subtitle">Dealer location</ThemedText>
              <TextInput
                placeholder="Ruwa Growth Point"
                value={locationInput}
                onChangeText={setLocationInput}
                style={styles.input}
              />
              <View style={styles.row}>
                <View style={styles.coordField}>
                  <ThemedText>Latitude</ThemedText>
                  <TextInput
                    placeholder="-17.894"
                    value={latInput}
                    onChangeText={setLatInput}
                    keyboardType="decimal-pad"
                    style={styles.input}
                  />
                </View>
                <View style={styles.coordField}>
                  <ThemedText>Longitude</ThemedText>
                  <TextInput
                    placeholder="31.113"
                    value={lngInput}
                    onChangeText={setLngInput}
                    keyboardType="decimal-pad"
                    style={styles.input}
                  />
                </View>
              </View>
              <Pressable style={[styles.primaryButton, { backgroundColor: accent }]} onPress={handleSaveLocation}>
                <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>Save location</ThemedText>
              </Pressable>
              {(dealerLocation || dealerCoordinates) && (
                <ThemedText style={styles.muted}>
                  Current: {dealerLocation || 'Lat/Lng only'}{' '}
                  {dealerCoordinates ? `(${dealerCoordinates.lat}, ${dealerCoordinates.lng})` : ''}
                </ThemedText>
              )}
            </ThemedView>

            <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}> 
              <ThemedText type="subtitle">Add product</ThemedText>
              <TextInput
                placeholder="Product name"
                value={productName}
                onChangeText={setProductName}
                style={styles.input}
              />
              <View style={styles.row}>
                <View style={styles.coordField}>
                  <ThemedText>Quantity</ThemedText>
                  <TextInput
                    placeholder="100"
                    value={productQty}
                    onChangeText={setProductQty}
                    keyboardType="decimal-pad"
                    style={styles.input}
                  />
                </View>
                <View style={styles.coordField}>
                  <ThemedText>Unit</ThemedText>
                  <TextInput value={productUnit} onChangeText={setProductUnit} style={styles.input} />
                </View>
              </View>
              <ThemedText>Unit price (USD)</ThemedText>
              <TextInput
                placeholder="15"
                value={productPrice}
                onChangeText={setProductPrice}
                keyboardType="decimal-pad"
                style={styles.input}
              />
              <Pressable
                style={[
                  styles.primaryButton,
                  { backgroundColor: accent, opacity: productName && productQty && productPrice ? 1 : 0.5 },
                ]}
                disabled={!productName || !productQty || !productPrice}
                onPress={handleAddProduct}
              >
                <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>Add product</ThemedText>
              </Pressable>
            </ThemedView>

            <ThemedText type="subtitle">Inventory</ThemedText>
            {products.map((product) => (
              <ThemedView key={product.id} style={[styles.productCard, { backgroundColor: Colors[colorScheme].surface }]}> 
                <View style={styles.productHeader}>
                  <View>
                    <ThemedText type="defaultSemiBold">{product.name}</ThemedText>
                    <ThemedText style={styles.muted}>${product.priceUsd.toFixed(2)} / {product.unit}</ThemedText>
                  </View>
                  <Pressable onPress={() => removeDealerProduct(product.id)}>
                    <ThemedText type="link">Remove</ThemedText>
                  </Pressable>
                </View>
                <View style={styles.productRow}>
                  <ThemedText>
                    {product.quantity} {product.unit}
                  </ThemedText>
                  <View style={styles.quantityControls}>
                    <Pressable
                      style={styles.quantityButton}
                      onPress={() => updateDealerProduct(product.id, { quantity: Math.max(product.quantity - 1, 0) })}
                    >
                      <IconSymbol name="chevron.right" color="#fff" size={16} style={{ transform: [{ rotate: '180deg' }] }} />
                    </Pressable>
                    <Pressable
                      style={styles.quantityButton}
                      onPress={() => updateDealerProduct(product.id, { quantity: product.quantity + 1 })}
                    >
                      <IconSymbol name="chevron.right" color="#fff" size={16} />
                    </Pressable>
                  </View>
                </View>
              </ThemedView>
            ))}

            <ThemedText type="subtitle">Orders</ThemedText>
            {dealerOrders.map((order) => (
              <ThemedView key={order.id} style={[styles.orderCard, { backgroundColor: Colors[colorScheme].surface }]}>
                <View style={styles.orderHeader}>
                  <ThemedText type="defaultSemiBold">{order.farmerName}</ThemedText>
                  <ThemedText style={styles.orderStatus}>{order.status}</ThemedText>
                </View>
                <ThemedText>
                  {order.productName} - {order.quantity} units
                </ThemedText>
                {order.status !== 'fulfilled' && (
                  <Pressable
                    style={[styles.primaryButton, { backgroundColor: accent }]}
                    onPress={() => handleAdvanceOrder(order.id)}>
                    <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
                      Mark as {order.status === 'pending' ? 'confirmed' : 'fulfilled'}
                    </ThemedText>
                  </Pressable>
                )}
                {order.status === 'fulfilled' && (
                  <View style={styles.ratingRow}>
                    {ratingValues.map((value) => (
                      <Pressable key={value} onPress={() => rateFarmer(order.farmerName, value)}>
                        <IconSymbol
                          name={farmerRatings[order.farmerName] && value <= farmerRatings[order.farmerName] ? 'star.fill' : 'star'}
                          color={farmerRatings[order.farmerName] && value <= farmerRatings[order.farmerName] ? accent : '#b0b7c3'}
                          size={22}
                        />
                      </Pressable>
                    ))}
                  </View>
                )}
              </ThemedView>
            ))}

            <ThemedText type="subtitle">Incoming farmer leads</ThemedText>
          </>
        }
        data={leads}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ThemedView style={[styles.leadCard, { backgroundColor: Colors[colorScheme].surface }]}> 
            <View style={styles.leadHeader}>
              <ThemedText type="defaultSemiBold">{item.farmer}</ThemedText>
              <ThemedText>{item.hectares} ha</ThemedText>
            </View>
            <ThemedText>{item.request}</ThemedText>
            <View style={styles.leadMeta}>
              <IconSymbol name="mappin.and.ellipse" color={accent} size={18} />
              <ThemedText>
                {item.distanceKm} km - {item.stage}
              </ThemedText>
            </View>
            <Pressable style={[styles.respondButton, { backgroundColor: accent }]}> 
              <ThemedText type="defaultSemiBold" style={styles.respondText}>
                Respond
              </ThemedText>
            </Pressable>
          </ThemedView>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  heroCard: {
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  subtitle: {
    opacity: 0.7,
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 16,
  },
  heroImage: {
    width: '100%',
    height: 150,
    borderRadius: 14,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  summaryCard: {
    flexBasis: '48%',
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  muted: {
    opacity: 0.7,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    borderColor: '#d0d7de',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  coordField: {
    flex: 1,
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productCard: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityControls: {
    flexDirection: 'row',
    gap: 8,
  },
  quantityButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#2E7D32',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderCard: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  orderStatus: {
    textTransform: 'capitalize',
  },
  leadCard: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  leadMeta: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  respondButton: {
    marginTop: 4,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  respondText: {
    color: '#fff',
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
});
