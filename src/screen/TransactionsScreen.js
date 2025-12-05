import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    TextInput,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../config/api';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const { width } = Dimensions.get('window');

export default function TransactionsScreen({ navigation }) {
    const [transactions, setTransactions] = useState([]);
    const [filteredTransactions, setFilteredTransactions] = useState([]);
    const [filterType, setFilterType] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            console.log('🔄 Fetching transactions...');

            // ✅ Menggunakan REST API
            const data = await api.getTransactions();

            console.log('✅ Transactions fetched:', data?.length);

            // ✅ Validasi data
            if (!data || !Array.isArray(data)) {
                console.warn('⚠️ Invalid transactions data');
                setTransactions([]);
                return;
            }

            setTransactions(data);
        } catch (error) {
            console.error('❌ fetchTransactions error:', error);
            Alert.alert('Error', error.message || 'Gagal memuat transaksi');
            setTransactions([]);
        } finally {
            setLoading(false);
        }
    };

    // ✅ Auto refresh saat screen di-focus
    useFocusEffect(
        useCallback(() => {
            fetchTransactions();
        }, [])
    );

    useEffect(() => {
        filterTransactions();
    }, [transactions, filterType, searchQuery]);

    const filterTransactions = () => {
        let filtered = [...transactions];

        // Filter by type
        if (filterType !== 'all') {
            filtered = filtered.filter(t => t.type === filterType);
        }

        // Filter by search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(t =>
                t.title?.toLowerCase().includes(query) ||
                t.categories?.name?.toLowerCase().includes(query)
            );
        }

        setFilteredTransactions(filtered);
    };

    const formatCurrency = (amount) => {
        if (amount >= 1000000) {
            return `Rp ${(amount / 1000000).toFixed(1)}Jt`;
        } else if (amount >= 1000) {
            return `Rp ${(amount / 1000).toFixed(0)}Rb`;
        }
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const renderTransaction = ({ item }) => (
        <TouchableOpacity
            style={styles.transactionItem}
            onPress={() => navigation.navigate('TransactionDetail', { id: item.id })}
        >
            <View style={styles.transactionLeft}>
                <View
                    style={[
                        styles.categoryIcon,
                        { backgroundColor: item.categories?.color + '20' || '#f1f5f920' },
                    ]}
                >
                    <Text style={styles.categoryEmoji}>
                        {item.categories?.icon || '💰'}
                    </Text>
                </View>
                <View style={styles.transactionInfo}>
                    <Text style={styles.transactionTitle} numberOfLines={1}>
                        {item.title}
                    </Text>
                    <Text style={styles.transactionCategory} numberOfLines={1}>
                        {item.categories?.name || 'Tanpa Kategori'}
                    </Text>
                    <Text style={styles.transactionDate}>
                        {format(new Date(item.date), 'dd MMM yyyy', { locale: id })}
                    </Text>
                </View>
            </View>
            <View style={styles.transactionRight}>
                <Text
                    style={[
                        styles.transactionAmount,
                        { color: item.type === 'income' ? '#059669' : '#dc2626' },
                    ]}
                    numberOfLines={1}
                >
                    {item.type === 'income' ? '+' : '-'}
                    {formatCurrency(item.amount)}
                </Text>
                <Ionicons name="chevron-forward" size={16} color="#cbd5e1" />
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={18} color="#94a3b8" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Cari transaksi..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <Ionicons name="close-circle" size={18} color="#94a3b8" />
                    </TouchableOpacity>
                )}
            </View>

            {/* Filter Buttons */}
            <View style={styles.filterContainer}>
                <TouchableOpacity
                    style={[
                        styles.filterButton,
                        filterType === 'all' && styles.filterButtonActive,
                    ]}
                    onPress={() => setFilterType('all')}
                >
                    <Text
                        style={[
                            styles.filterText,
                            filterType === 'all' && styles.filterTextActive,
                        ]}
                        numberOfLines={1}
                    >
                        Semua
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.filterButton,
                        filterType === 'income' && styles.filterButtonActive,
                    ]}
                    onPress={() => setFilterType('income')}
                >
                    <Text
                        style={[
                            styles.filterText,
                            filterType === 'income' && styles.filterTextActive,
                        ]}
                        numberOfLines={1}
                    >
                        Masuk
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.filterButton,
                        filterType === 'expense' && styles.filterButtonActive,
                    ]}
                    onPress={() => setFilterType('expense')}
                >
                    <Text
                        style={[
                            styles.filterText,
                            filterType === 'expense' && styles.filterTextActive,
                        ]}
                        numberOfLines={1}
                    >
                        Keluar
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Transactions List */}
            <FlatList
                data={filteredTransactions}
                renderItem={renderTransaction}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContainer}
                refreshing={loading}
                onRefresh={fetchTransactions}
                ListEmptyComponent={
                    loading ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>Memuat transaksi...</Text>
                        </View>
                    ) : (
                        <View style={styles.emptyState}>
                            <Ionicons name="receipt-outline" size={48} color="#cbd5e1" />
                            <Text style={styles.emptyText}>
                                {searchQuery
                                    ? 'Tidak ditemukan'
                                    : 'Belum ada transaksi'}
                            </Text>
                            <Text style={styles.emptySubtext}>
                                {searchQuery
                                    ? 'Coba kata kunci lain'
                                    : 'Mulai tambahkan transaksi'}
                            </Text>
                        </View>
                    )
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginTop: 12,
        marginBottom: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
        color: '#1e293b',
    },
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 12,
        gap: 8,
    },
    filterButton: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 8,
        borderRadius: 8,
        backgroundColor: '#fff',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    filterButtonActive: {
        backgroundColor: '#6366f1',
        borderColor: '#6366f1',
    },
    filterText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748b',
    },
    filterTextActive: {
        color: '#fff',
    },
    listContainer: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    transactionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 12,
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    transactionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    categoryIcon: {
        width: 40,
        height: 40,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    categoryEmoji: {
        fontSize: 20,
    },
    transactionInfo: {
        flex: 1,
    },
    transactionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 2,
    },
    transactionCategory: {
        fontSize: 11,
        color: '#64748b',
        marginBottom: 2,
    },
    transactionDate: {
        fontSize: 10,
        color: '#94a3b8',
    },
    transactionRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    transactionAmount: {
        fontSize: 13,
        fontWeight: 'bold',
        maxWidth: width * 0.25,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#475569',
        marginTop: 12,
    },
    emptySubtext: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 4,
    },
});