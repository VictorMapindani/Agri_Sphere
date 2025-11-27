import { useEffect, useState } from 'react';
import { StyleSheet, Image, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DiseaseApi, DiseaseReportResponse } from '@/lib/api';

export default function DiseaseReportDetailsScreen() {
    const { id } = useLocalSearchParams();
    const [report, setReport] = useState<DiseaseReportResponse | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const reports = await DiseaseApi.list();
                const found = reports.find(r => r.id === id);
                setReport(found || null);
            } catch (error) {
                console.error('Failed to fetch report details:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, [id]);

    if (loading) {
        return (
            <ThemedView style={styles.center}>
                <ActivityIndicator size="large" />
            </ThemedView>
        );
    }

    if (!report) {
        return (
            <ThemedView style={styles.center}>
                <ThemedText>Report not found.</ThemedText>
            </ThemedView>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <Image source={{ uri: report.imageUrl }} style={styles.image} />

            <ThemedView style={styles.content}>
                <ThemedText type="title" style={styles.title}>{report.diagnosis || 'Analysis Pending'}</ThemedText>

                {report.confidence && (
                    <ThemedText style={styles.meta}>
                        Confidence: {(report.confidence * 100).toFixed(1)}%
                    </ThemedText>
                )}

                <ThemedText style={styles.meta}>
                    Reported on: {new Date(report.createdAt).toLocaleDateString()}
                </ThemedText>

                <ThemedView style={styles.section}>
                    <ThemedText type="subtitle">Recommendation</ThemedText>
                    <ThemedText style={styles.body}>
                        {report.recommendation || 'No recommendations available yet. Our experts are reviewing your report.'}
                    </ThemedText>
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
    image: {
        width: '100%',
        height: 300,
        resizeMode: 'cover',
    },
    content: {
        padding: 20,
    },
    title: {
        marginBottom: 8,
    },
    meta: {
        color: '#666',
        marginBottom: 4,
    },
    section: {
        marginTop: 24,
    },
    body: {
        marginTop: 8,
        lineHeight: 24,
    },
});
