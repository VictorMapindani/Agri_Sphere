import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DiseaseApi, DiseaseReportResponse } from '@/lib/api';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function DiseaseReportsScreen() {
    const router = useRouter();
    const [reports, setReports] = useState<DiseaseReportResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const iconColor = useThemeColor({}, 'text');

    const fetchReports = async () => {
        try {
            const data = await DiseaseApi.list();
            setReports(data);
        } catch (error) {
            console.error('Failed to fetch disease reports:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchReports();
    };

    const renderItem = ({ item }: { item: DiseaseReportResponse }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/disease/${item.id}` as any)}
        >
            <Image source={{ uri: item.imageUrl }} style={styles.thumbnail} />
            <ThemedView style={styles.cardContent}>
                <ThemedText type="subtitle">{item.diagnosis || 'Pending Diagnosis'}</ThemedText>
                <ThemedText style={styles.confidence}>
                    {item.confidence ? `Confidence: ${(item.confidence * 100).toFixed(1)}%` : 'Analyzing...'}
                </ThemedText>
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
                data={reports}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={
                    <ThemedView style={styles.center}>
                        <ThemedText>No disease reports found.</ThemedText>
                    </ThemedView>
                }
            />
            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/disease/create')}
            >
                <Ionicons name="add" size={30} color="white" />
            </TouchableOpacity>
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
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
    },
    thumbnail: {
        width: 80,
        height: 80,
        backgroundColor: '#eee',
    },
    cardContent: {
        flex: 1,
        padding: 12,
        justifyContent: 'center',
    },
    confidence: {
        fontSize: 12,
        color: '#666',
        marginTop: 4,
    },
    date: {
        fontSize: 10,
        color: '#999',
        marginTop: 4,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        backgroundColor: '#10b981',
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
});
