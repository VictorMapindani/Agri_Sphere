import { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AdvisoryApi, AdvisoryResponse } from '@/lib/api';

export default function AdvisoryDetailsScreen() {
    const { id } = useLocalSearchParams();
    const [advisory, setAdvisory] = useState<AdvisoryResponse | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdvisory = async () => {
            try {
                const advisories = await AdvisoryApi.list();
                const found = advisories.find(a => a.stageCode === id);
                setAdvisory(found || null);
            } catch (error) {
                console.error('Failed to fetch advisory details:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchAdvisory();
    }, [id]);

    if (loading) {
        return (
            <ThemedView style={styles.center}>
                <ActivityIndicator size="large" />
            </ThemedView>
        );
    }

    if (!advisory) {
        return (
            <ThemedView style={styles.center}>
                <ThemedText>Advisory not found.</ThemedText>
            </ThemedView>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <ThemedView style={styles.content}>
                <ThemedText type="title" style={styles.title}>{advisory.title}</ThemedText>
                <ThemedText style={styles.date}>Posted on {new Date(advisory.createdAt).toLocaleDateString()}</ThemedText>

                <ThemedView style={styles.bodyContainer}>
                    <ThemedText style={styles.body}>{advisory.body}</ThemedText>
                </ThemedView>
            </ThemedView>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: 20,
    },
    title: {
        marginBottom: 8,
    },
    date: {
        color: '#666',
        marginBottom: 24,
    },
    bodyContainer: {
        backgroundColor: '#f9fafb',
        padding: 16,
        borderRadius: 8,
    },
    body: {
        lineHeight: 24,
        fontSize: 16,
    },
});
