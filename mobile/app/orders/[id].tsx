import { useEffect, useState } from 'react';
import { StyleSheet, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAppStore } from '@/store/use-app-store';
import { OrderApi, OrderResponse } from '@/lib/api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Button } from 'react-native'; // Native button for simplicity, or custom if available

export default function OrderDetailsScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { role } = useAppStore();
    const [order, setOrder] = useState<OrderResponse | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchOrder = async () => {
        try {
            // In a real app, we might have a getOrder(id) API, but for now we can filter from list or add getOrder
            // Since we didn't add getOrder to API, let's fetch list and find it, or add getOrder.
            // Ideally we should add getOrder to API. But for speed, let's re-fetch list or pass data.
            // Actually, let's just use the list endpoint and filter for now as a fallback, 
            // but better to add `get` to API if possible. 
            // Wait, I didn't add `get` to `OrderApi` in previous step.
            // Let's assume we can fetch list and find it.
            if (role === 'farmer') {
                const data = await OrderApi.listFarmerOrders();
                const found = data.find(o => o.id === id);
                setOrder(found || null);
            } else if (role === 'dealer') {
                const data = await OrderApi.listDealerOrders();
                const found = data.find(o => o.id === id);
                setOrder(found || null);
            }
        } catch (error) {
            console.error('Failed to fetch order details:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrder();
    }, [id, role]);

    const handleStatusUpdate = async (newStatus: string) => {
        if (!order) return;
        try {
            setLoading(true);
            await OrderApi.updateStatus(order.id, newStatus);
            Alert.alert('Success', `Order marked as ${newStatus}`);
            fetchOrder(); // Refresh
        } catch (error) {
            Alert.alert('Error', 'Failed to update status');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <ThemedView style={styles.center}>
                <ActivityIndicator size="large" />
            </ThemedView>
        );
    }

    if (!order) {
        return (
            <ThemedView style={styles.center}>
                <ThemedText>Order not found.</ThemedText>
            </ThemedView>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <ThemedView style={styles.content}>
                <ThemedText type="title">Order Details</ThemedText>
                <ThemedText style={styles.id}>ID: {order.id}</ThemedText>

                <ThemedView style={styles.section}>
                    <ThemedText type="subtitle">Product</ThemedText>
                    <ThemedText>{order.product.name}</ThemedText>
                    <ThemedText>Quantity: {order.quantity} {order.product.unit}</ThemedText>
                    <ThemedText>Price: ${order.product.priceUsd} / {order.product.unit}</ThemedText>
                    <ThemedText type="defaultSemiBold">Total: ${(order.quantity * order.product.priceUsd).toFixed(2)}</ThemedText>
                </ThemedView>

                <ThemedView style={styles.section}>
                    <ThemedText type="subtitle">Status</ThemedText>
                    <ThemedText style={{ color: getStatusColor(order.status), fontWeight: 'bold' }}>
                        {order.status}
                    </ThemedText>
                </ThemedView>

                <ThemedView style={styles.section}>
                    <ThemedText type="subtitle">{role === 'farmer' ? 'Dealer' : 'Farmer'}</ThemedText>
                    <ThemedText>{role === 'farmer' ? order.dealer.shopName : order.farmer.displayName}</ThemedText>
                    <ThemedText>{role === 'farmer' ? order.dealer.contactPhone : order.farmer.phone}</ThemedText>
                </ThemedView>

                {order.notes && (
                    <ThemedView style={styles.section}>
                        <ThemedText type="subtitle">Notes</ThemedText>
                        <ThemedText>{order.notes}</ThemedText>
                    </ThemedView>
                )}

                {role === 'dealer' && order.status === 'PENDING' && (
                    <ThemedView style={styles.actions}>
                        <Button title="Accept Order" onPress={() => handleStatusUpdate('CONFIRMED')} />
                        <Button title="Reject Order" color="red" onPress={() => handleStatusUpdate('CANCELLED')} />
                    </ThemedView>
                )}

                {role === 'dealer' && order.status === 'CONFIRMED' && (
                    <ThemedView style={styles.actions}>
                        <Button title="Mark as Fulfilled" onPress={() => handleStatusUpdate('FULFILLED')} />
                    </ThemedView>
                )}
            </ThemedView>
        </ScrollView>
    );
}

const getStatusColor = (status: string) => {
    switch (status) {
        case 'PENDING': return '#f59e0b';
        case 'CONFIRMED': return '#3b82f6';
        case 'FULFILLED': return '#10b981';
        case 'CANCELLED': return '#ef4444';
        default: return '#6b7280';
    }
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        padding: 20,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    id: {
        fontSize: 12,
        color: '#888',
        marginBottom: 20,
    },
    section: {
        marginBottom: 24,
    },
    actions: {
        gap: 10,
        marginTop: 20,
    },
});
