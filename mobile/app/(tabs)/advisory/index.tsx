import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AdvisoryApi, AdvisoryResponse } from '@/lib/api';

export default function AdvisoriesScreen() {
    const router = useRouter();
    const [advisories, setAdvisories] = useState<AdvisoryResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchAdvisories = async () => {
        try {
            const data = await AdvisoryApi.list();
            setAdvisories(data);
        } catch (error) {
            console.error('Failed to fetch advisories:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchAdvisories();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchAdvisories();
    };

    const renderItem = ({ item }: { item: AdvisoryResponse }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/advisories/${item.stageCode}` as any)}
        >
            <ThemedView style={styles.cardContent}>
                <ThemedText type="subtitle">{item.title}</ThemedText>
                <ThemedText numberOfLines={2} style={styles.preview}>{item.body}</ThemedText>
                <ThemedText style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</ThemedText>
            </ThemedView>
        </TouchableOpacity>
    );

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
                data={advisories}
                renderItem={renderItem}
                keyExtractor={(item) => item.stageCode}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={
                    <ThemedView style={styles.center}>
                        <ThemedText>No advisories found.</ThemedText>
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
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        padding: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1.41,
    },
    cardContent: {
        backgroundColor: 'transparent',
    },
    preview: {
        color: '#666',
        marginTop: 8,
        marginBottom: 8,
    },
    date: {
        fontSize: 10,
        color: '#999',
        textAlign: 'right',
    },
});
