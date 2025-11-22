import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../config/supabase';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function TransactionDetailScreen({ route, navigation }) {
    const { id: transactionId } = route.params;
    const [transaction, setTransaction] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTransactionDetail();
    }, [transactionId]);

    const fetchTransactionDetail = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('transactions')
                .select(`
          *,
          categories (name, icon, color, type)
        `)
                .eq('id', transactionId)
                .single();

            if (error) throw error;
            setTransaction(data);
        } catch (error) {
            Alert.alert('Error', error.message);
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'Hapus Transaksi',
            'Apakah Anda yakin ingin menghapus transaksi ini?',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const { error } = await supabase
                                .from('transactions')
                                .delete()
                                .eq('id', transactionId);

                            if (error) throw error;

                            Alert.alert('Berhasil', 'Transaksi berhasil dihapus');
                            navigation.goBack();
                        } catch (error) {
                            Alert.alert('Error', error.message);
                        }
                    },
                },
            ]
        );
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6366f1" />
            </View>
        );
    }

    if (!transaction) {
        return (
            <View style={styles.loadingContainer}>
                <Text>Transaksi tidak ditemukan</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            {/* Amount Card */}
            <View
                style={[
                    styles.amountCard,
                    {
                        backgroundColor:
                            transaction.type === 'income' ? '#059669' : '#dc2626',
                    },
                ]}
            >
                <Text style={styles.amountLabel}>
                    {transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                </Text>
                <Text style={styles.amount}>
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                </Text>
            </View>

            {/* Details */}
            <View style={styles.detailsContainer}>
                {/* Category */}
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Kategori</Text>
                    <View style={styles.categoryContainer}>
                        <View
                            style={[
                                styles.categoryIconSmall,
                                { backgroundColor: transaction.categories?.color + '20' },
                            ]}
                        >
                            <Text style={styles.categoryEmojiSmall}>
                                {transaction.categories?.icon || '💰'}
                            </Text>
                        </View>
                        <Text style={styles.detailValue}>
                            {transaction.categories?.name || 'Tanpa Kategori'}
                        </Text>
                    </View>
                </View>

                {/* Title */}
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Judul</Text>
                    <Text style={styles.detailValue}>{transaction.title}</Text>
                </View>

                {/* Date */}
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Tanggal</Text>
                    <Text style={styles.detailValue}>
                        {format(new Date(transaction.date), 'dd MMMM yyyy', { locale: id })}
                    </Text>
                </View>

                {/* Notes */}
                {transaction.notes && (
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Catatan</Text>
                        <Text style={styles.detailValueMultiline}>{transaction.notes}</Text>
                    </View>
                )}

                {/* Created At */}
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Dibuat pada</Text>
                    <Text style={styles.detailValue}>
                        {format(
                            new Date(transaction.created_at),
                            'dd MMM yyyy, HH:mm',
                            { locale: id }
                        )}
                    </Text>
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                    <Ionicons name="trash-outline" size={20} color="#fff" />
                    <Text style={styles.deleteButtonText}>Hapus Transaksi</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
    },
    amountCard: {
        margin: 20,
        padding: 32,
        borderRadius: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
    },
    amountLabel: {
        fontSize: 16,
        color: '#fff',
        opacity: 0.9,
        marginBottom: 8,
        fontWeight: '500',
    },
    amount: {
        fontSize: 42,
        fontWeight: 'bold',
        color: '#fff',
    },
    detailsContainer: {
        backgroundColor: '#fff',
        margin: 20,
        marginTop: 0,
        borderRadius: 16,
        padding: 20,
    },
    detailRow: {
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    detailLabel: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 8,
        fontWeight: '500',
    },
    detailValue: {
        fontSize: 16,
        color: '#1e293b',
        fontWeight: '600',
    },
    detailValueMultiline: {
        fontSize: 16,
        color: '#1e293b',
        lineHeight: 24,
    },
    categoryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    categoryIconSmall: {
        width: 36,
        height: 36,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    categoryEmojiSmall: {
        fontSize: 20,
    },
    actionButtons: {
        padding: 20,
        paddingTop: 0,
    },
    deleteButton: {
        backgroundColor: '#dc2626',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
    },
    deleteButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
});