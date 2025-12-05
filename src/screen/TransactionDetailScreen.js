import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../config/api';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const { width } = Dimensions.get('window');

export default function TransactionDetailScreen({ route, navigation }) {
    const { id: transactionId } = route.params;
    const [transaction, setTransaction] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchTransactionDetail();
    }, [transactionId]);

    const fetchTransactionDetail = async () => {
        try {
            setLoading(true);
            console.log(`🔄 Fetching transaction detail: ${transactionId}`);

            // ✅ Menggunakan REST API
            const data = await api.getTransactionById(transactionId);

            console.log('✅ Transaction detail:', data);

            // ✅ Validasi data
            if (!data) {
                throw new Error('Transaksi tidak ditemukan');
            }

            setTransaction(data);
        } catch (error) {
            console.error('❌ fetchTransactionDetail error:', error);
            Alert.alert('Error', error.message || 'Gagal memuat detail transaksi');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'Hapus Transaksi',
            'Yakin ingin menghapus transaksi ini?',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setDeleting(true);
                            console.log(`🗑️ Deleting transaction: ${transactionId}`);

                            // ✅ Menggunakan REST API untuk delete
                            await api.deleteTransaction(transactionId);

                            console.log('✅ Transaction deleted');

                            // Delay sebelum alert agar smooth
                            setTimeout(() => {
                                Alert.alert('Berhasil', 'Transaksi berhasil dihapus');
                            }, 100);

                            navigation.goBack();

                        } catch (error) {
                            console.error('❌ Delete error:', error);
                            Alert.alert('Error', error.message || 'Gagal menghapus transaksi');
                            setDeleting(false);
                        }
                    },
                },
            ]
        );
    };

    const formatCurrency = (amount) => {
        const num = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(num);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6366f1" />
                <Text style={styles.loadingText}>Memuat detail...</Text>
            </View>
        );
    }

    if (!transaction) {
        return (
            <View style={styles.loadingContainer}>
                <Ionicons name="alert-circle-outline" size={48} color="#cbd5e1" />
                <Text style={styles.emptyText}>Transaksi tidak ditemukan</Text>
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
                <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit>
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
                                {
                                    backgroundColor: transaction.categories?.color
                                        ? `${transaction.categories.color}20`
                                        : '#f1f5f920'
                                },
                            ]}
                        >
                            <Text style={styles.categoryEmojiSmall}>
                                {transaction.categories?.icon || '💰'}
                            </Text>
                        </View>
                        <Text style={styles.detailValue} numberOfLines={2}>
                            {transaction.categories?.name || 'Tanpa Kategori'}
                        </Text>
                    </View>
                </View>

                {/* Title */}
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Judul</Text>
                    <Text style={styles.detailValue} numberOfLines={3}>
                        {transaction.title}
                    </Text>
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
                        <Text style={styles.detailValueMultiline}>
                            {transaction.notes}
                        </Text>
                    </View>
                )}

                {/* Created At */}
                {transaction.created_at && (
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
                )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
                <TouchableOpacity
                    style={[
                        styles.deleteButton,
                        deleting && styles.deleteButtonDisabled
                    ]}
                    onPress={handleDelete}
                    disabled={deleting}
                >
                    {deleting ? (
                        <>
                            <ActivityIndicator color="#fff" size="small" />
                            <Text style={styles.deleteButtonText}>Menghapus...</Text>
                        </>
                    ) : (
                        <>
                            <Ionicons name="trash-outline" size={18} color="#fff" />
                            <Text style={styles.deleteButtonText}>Hapus Transaksi</Text>
                        </>
                    )}
                </TouchableOpacity>

                <Text style={styles.warningText}>
                    ⚠️ Tindakan ini tidak dapat dibatalkan
                </Text>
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
        padding: 20,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 12,
        color: '#64748b',
    },
    emptyText: {
        fontSize: 14,
        color: '#64748b',
        marginTop: 12,
    },
    amountCard: {
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 12,
        paddingVertical: 24,
        paddingHorizontal: 16,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 6,
    },
    amountLabel: {
        fontSize: 13,
        color: '#fff',
        opacity: 0.9,
        marginBottom: 6,
        fontWeight: '500',
    },
    amount: {
        fontSize: Math.min(width * 0.09, 36),
        fontWeight: 'bold',
        color: '#fff',
    },
    detailsContainer: {
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 12,
        padding: 16,
    },
    detailRow: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    detailLabel: {
        fontSize: 12,
        color: '#64748b',
        marginBottom: 6,
        fontWeight: '500',
    },
    detailValue: {
        fontSize: 14,
        color: '#1e293b',
        fontWeight: '600',
    },
    detailValueMultiline: {
        fontSize: 14,
        color: '#1e293b',
        lineHeight: 20,
    },
    categoryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    categoryIconSmall: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    categoryEmojiSmall: {
        fontSize: 18,
    },
    actionButtons: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    deleteButton: {
        backgroundColor: '#dc2626',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 14,
        borderRadius: 10,
        gap: 6,
    },
    deleteButtonDisabled: {
        opacity: 0.6,
    },
    deleteButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    warningText: {
        marginTop: 10,
        fontSize: 11,
        color: '#dc2626',
        textAlign: 'center',
    },
});