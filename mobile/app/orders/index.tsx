import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAppStore } from '@/store/use-app-store';
import { OrderApi, OrderResponse } from '@/lib/api';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function OrdersScreen() {
    const router = useRouter();
    const { role } = useAppStore();
    const [orders, setOrders] = useState<OrderResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const backgroundColor = useThemeColor({}, 'background');
    const cardColor = useThemeColor({}, 'tint'); // Using tint as a placeholder for card background or similar

    const fetchOrders = async () => {
        try {
            if (role === 'farmer') {
                const data = await OrderApi.listFarmerOrders();
                setOrders(data);
            } else if (role === 'dealer') {
                const data = await OrderApi.listDealerOrders();
                setOrders(data);
            }
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [role]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchOrders();
    };

    const renderItem = ({ item }: { item: OrderResponse }) => (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: '#f5f5f5' }]} // Simple styling for now
            onPress={() => router.push(`/orders/${item.id}` as any)}
        >
            <ThemedView style={styles.row}>
                <ThemedText type="subtitle">{item.product.name}</ThemedText>
                <ThemedText type="defaultSemiBold" style={{ color: getStatusColor(item.status) }}>
                    {item.status}
                </ThemedText>
            </ThemedView>
            <ThemedText>Qty: {item.quantity} {item.product.unit}</ThemedText>
            <ThemedText>
                {role === 'farmer' ? `Dealer: ${item.dealer.shopName}` : `Farmer: ${item.farmer.displayName}`}
            </ThemedText>
            <ThemedText style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</ThemedText>
        </TouchableOpacity>
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return '#f59e0b';
            case 'CONFIRMED': return '#3b82f6';
            case 'FULFILLED': return '#10b981';
            case 'CANCELLED': return '#ef4444';
            default: return '#6b7280';
        }
    };

    if (loading) {
        return (
            <ThemedView style={styles.center}>
                <ActivityIndicator size="large" />
            </ThemedView>
        );
    }

    return (
        <ThemedView style={styles.container}>
            <FlatList
                data={orders}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={
                    <ThemedView style={styles.center}>
                        <ThemedText>No orders found.</ThemedText>
                    </ThemedView>
                }
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    list: {
        padding: 16,
    },
    card: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#e5e5e5',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
        backgroundColor: 'transparent',
    },
    date: {
        fontSize: 12,
        color: '#666',
        marginTop: 8,
    },
});
