import { Image } from 'expo-image';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Linking, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DealerApi } from '@/lib/api';
import { useAppStore } from '@/store/use-app-store';

const dealerHeroImage =
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=60';
const ratingValues = [1, 2, 3, 4, 5];

export default function DealerScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const accent = Colors[colorScheme].tint;
  const displayName = useAppStore((state) => state.displayName) || 'Farmer';
  const farmerLocation = useAppStore((state) => state.farmerLocation);
  const farmerCoordinates = useAppStore((state) => state.farmerCoordinates);
  const dealerRatings = useAppStore((state) => state.dealerRatings);
  const rateDealer = useAppStore((state) => state.rateDealer);
  const role = useAppStore((state) => state.role);
  const [query, setQuery] = useState('');
  const [dealers, setDealers] = useState<Awaited<ReturnType<typeof DealerApi.findNearby>>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!farmerCoordinates) {
      setDealers([]);
      return;
    }
    let isMounted = true;
    setLoading(true);
    DealerApi.findNearby({
      lat: farmerCoordinates.lat,
      lng: farmerCoordinates.lng,
      radiusKm: 80,
    })
      .then((results) => {
        if (isMounted) {
          setDealers(results);
        }
      })
      .catch((error) => {
        const message = error instanceof Error ? error.message : 'Unable to load nearby dealers.';
        Alert.alert('Dealer lookup failed', message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [farmerCoordinates]);

  const catalog = useMemo(() => {
    return dealers.flatMap((dealer) =>
      dealer.products.map((product) => ({
        id: product.id,
        name: product.name,
        priceUsd: product.priceUsd,
        dealerId: dealer.user.id,
        dealerName: dealer.shopName,
        location: dealer.address ?? 'Location pending',
        lat: dealer.lat ?? undefined,
        lng: dealer.lng ?? undefined,
        phone: dealer.contactPhone ?? dealer.user.phone ?? undefined,
      })),
    );
  }, [dealers]);

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return catalog;
    return catalog.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  }, [catalog, query]);

  const handleDirections = (coords?: { lat?: number | null; lng?: number | null }) => {
    if (!coords?.lat || !coords?.lng) {
      Alert.alert('Directions unavailable', 'Dealer has not shared map coordinates yet.');
      return;
    }
    const destination = `${coords.lat},${coords.lng}`;
    const origin = farmerCoordinates
      ? `${farmerCoordinates.lat},${farmerCoordinates.lng}`
      : encodeURIComponent(farmerLocation || '');
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}${
      origin ? `&origin=${origin}` : ''
    }&travelmode=driving`;
    Linking.openURL(url);
  };

  const handleContact = (name: string, phone?: string | null) => {
    if (!phone) {
      Alert.alert('Contact dealer', `${name} has not provided a phone number yet.`);
      return;
    }
    Linking.openURL(`tel:${phone}`);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[colorScheme].background }]}> 
      <ThemedView style={styles.container}>
        <ThemedView style={[styles.hero, { backgroundColor: Colors[colorScheme].surface }]}> 
          <View style={styles.heroText}>
            <ThemedText type="title">Nearby agro-dealers</ThemedText>
            <ThemedText style={styles.subtitle}>
              {displayName}, search for inputs and get live directions to trusted suppliers.
            </ThemedText>
          </View>
          <Image source={{ uri: dealerHeroImage }} style={styles.heroImage} contentFit="cover" />
        </ThemedView>

        <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}> 
          <ThemedText type="subtitle">Search products</ThemedText>
          <TextInput
            placeholder="e.g. Certified BP1 seed"
            value={query}
            onChangeText={setQuery}
            style={styles.input}
          />
          {filteredProducts.map((product) => (
            <View key={product.id} style={styles.productRow}> 
              <View style={{ flex: 1 }}>
                <ThemedText type="defaultSemiBold">{product.name}</ThemedText>
                <ThemedText style={styles.muted}>
                  ${product.priceUsd.toFixed(2)} - {product.dealerName}
                </ThemedText>
                <ThemedText style={styles.muted}>{product.location}</ThemedText>
                {role === 'farmer' && (
                  <View style={styles.ratingRow}>
                    {ratingValues.map((value) => (
                      <Pressable key={value} onPress={() => rateDealer(product.dealerId, value)}>
                        <IconSymbol
                          name={dealerRatings[product.dealerId] && value <= dealerRatings[product.dealerId] ? 'star.fill' : 'star'}
                          color={dealerRatings[product.dealerId] && value <= dealerRatings[product.dealerId] ? accent : '#b0b7c3'}
                          size={20}
                        />
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
              <Pressable
                style={[styles.directionsButton, { borderColor: accent }]}
                onPress={() => handleDirections({ lat: product.lat, lng: product.lng })}
              >
                <ThemedText type="defaultSemiBold" style={{ color: accent }}>
                  Directions
                </ThemedText>
              </Pressable>
            </View>
          ))}
        </ThemedView>

        {!farmerCoordinates && (
          <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}>
            <ThemedText type="subtitle">Share your location</ThemedText>
            <ThemedText style={styles.muted}>
              Add farm coordinates in the settings tab to unlock distance-based dealer sorting.
            </ThemedText>
          </ThemedView>
        )}

        {loading && (
          <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}>
            <ThemedText>Fetching nearby dealers…</ThemedText>
          </ThemedView>
        )}

        {!loading && farmerCoordinates && dealers.length === 0 && (
          <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}>
            <ThemedText type="subtitle">No dealers found within 80 km</ThemedText>
            <ThemedText style={styles.muted}>
              Expand your radius or adjust your location settings to discover more suppliers.
            </ThemedText>
          </ThemedView>
        )}

        <FlatList
          data={dealers}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ThemedView style={[styles.card, { backgroundColor: Colors[colorScheme].surface }]}> 
              <View style={styles.cardHeader}>
                <View>
                  <ThemedText type="defaultSemiBold">{item.shopName}</ThemedText>
                  <ThemedText>{item.address || 'Location pending'}</ThemedText>
                </View>
                <ThemedText type="title">{item.distanceKm.toFixed(1)} km</ThemedText>
              </View>
              <ThemedText style={styles.focus}>{item.user.displayName}</ThemedText>
              <View style={styles.metaRow}>
                <IconSymbol name="mappin.and.ellipse" color={accent} size={18} />
                <ThemedText>
                  {item.lat ?? '—'}, {item.lng ?? '—'}
                </ThemedText>
              </View>
              <Pressable
                style={[styles.contactButton, { backgroundColor: accent }]}
                onPress={() => handleContact(item.shopName, item.contactPhone ?? item.user.phone)}
              >
                <IconSymbol name="mappin.and.ellipse" color="#fff" size={20} />
                <ThemedText type="defaultSemiBold" style={styles.contactText}>
                  Request quote
                </ThemedText>
              </Pressable>
              <Pressable
                style={[styles.directionsButton, { borderColor: accent }]}
                onPress={() => handleDirections({ lat: item.lat, lng: item.lng })}
              >
                <ThemedText type="defaultSemiBold" style={{ color: accent }}>
                  Get directions
                </ThemedText>
              </Pressable>
              {role === 'farmer' && (
                <View style={styles.ratingRow}>
                  {ratingValues.map((value) => (
                    <Pressable key={value} onPress={() => rateDealer(item.id, value)}>
                      <IconSymbol
                        name={dealerRatings[item.id] && value <= dealerRatings[item.id] ? 'star.fill' : 'star'}
                        color={dealerRatings[item.id] && value <= dealerRatings[item.id] ? accent : '#b0b7c3'}
                        size={22}
                      />
                    </Pressable>
                  ))}
                </View>
              )}
            </ThemedView>
          )}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
          showsVerticalScrollIndicator={false}
        />
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  hero: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  heroText: {
    padding: 16,
    gap: 8,
  },
  heroImage: {
    width: '100%',
    height: 140,
  },
  subtitle: {
    opacity: 0.7,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d0d7de',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
  },
  directionsButton: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  listContent: {
    paddingBottom: 40,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  focus: {
    fontStyle: 'italic',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  badgeText: {
    fontSize: 12,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 10,
  },
  contactText: {
    color: '#fff',
  },
  muted: {
    opacity: 0.7,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 6,
  },
});
