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
import { api } from '../config/api';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { id } from 'date-fns/locale';

export default function CategoryDetailScreen({ route, navigation }) {
    const { id: categoryId } = route.params;
    const [category, setCategory] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [timeFilter, setTimeFilter] = useState('all'); // all, month, week

    useEffect(() => {
        fetchCategoryDetail();
    }, [categoryId, timeFilter]);

    const fetchCategoryDetail = async () => {
        try {
            setLoading(true);
            console.log(`🔄 Fetching category detail: ${categoryId}`);

            // ✅ Fetch category dari REST API
            const categoryData = await api.getCategories();

            // Find the specific category
            const cat = categoryData.find(c => c.id === categoryId);

            if (!cat) {
                throw new Error('Kategori tidak ditemukan');
            }

            console.log('✅ Category found:', cat.name);
            setCategory(cat);

            // ✅ Fetch all transactions dari REST API
            const allTransactions = await api.getTransactions();

            console.log('📊 All transactions:', allTransactions?.length);

            // ✅ Validasi data
            if (!allTransactions || !Array.isArray(allTransactions)) {
                console.warn('⚠️ Invalid transactions data');
                setTransactions([]);
                return;
            }

            // Filter transactions by category_id
            let filteredTrans = allTransactions.filter(
                t => t.category_id === categoryId
            );

            // Apply time filter
            if (timeFilter === 'month') {
                const start = startOfMonth(new Date());
                const end = endOfMonth(new Date());

                filteredTrans = filteredTrans.filter(t => {
                    const transDate = new Date(t.date);
                    return transDate >= start && transDate <= end;
                });
            }

            // Sort by date descending
            filteredTrans.sort((a, b) => {
                const dateA = new Date(a.date);
                const dateB = new Date(b.date);
                return dateB - dateA;
            });

            console.log('✅ Filtered transactions:', filteredTrans.length);
            setTransactions(filteredTrans);

        } catch (error) {
            console.error('❌ fetchCategoryDetail error:', error);
            Alert.alert('Error', error.message || 'Gagal memuat detail kategori');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Calculate statistics
    const totalAmount = transactions.reduce(
        (sum, t) => sum + parseFloat(t.amount || 0),
        0
    );

    const averageAmount =
        transactions.length > 0 ? totalAmount / transactions.length : 0;

    const maxTransaction = transactions.length > 0
        ? Math.max(...transactions.map(t => parseFloat(t.amount || 0)))
        : 0;

    const minTransaction = transactions.length > 0
        ? Math.min(...transactions.map(t => parseFloat(t.amount || 0)))
        : 0;

    const renderTransaction = ({ item }) => (
        <TouchableOpacity
            style={styles.transactionCard}
            onPress={() =>
                navigation.navigate('TransactionDetail', { id: item.id })
            }
        >
            <View style={styles.transactionLeft}>
                <View style={styles.transactionDate}>
                    <Text style={styles.transactionDay}>
                        {format(new Date(item.date), 'dd')}
                    </Text>
                    <Text style={styles.transactionMonth}>
                        {format(new Date(item.date), 'MMM', { locale: id })}
                    </Text>
                </View>
                <View style={styles.transactionInfo}>
                    <Text style={styles.transactionTitle}>{item.title}</Text>
                    {item.notes && (
                        <Text style={styles.transactionNotes} numberOfLines={1}>
                            {item.notes}
                        </Text>
                    )}
                    <Text style={styles.transactionTime}>
                        {item.created_at
                            ? format(new Date(item.created_at), 'HH:mm', { locale: id })
                            : format(new Date(item.date), 'HH:mm', { locale: id })
                        }
                    </Text>
                </View>
            </View>
            <Text
                style={[
                    styles.transactionAmount,
                    { color: item.type === 'income' ? '#059669' : '#dc2626' },
                ]}
            >
                {item.type === 'income' ? '+' : '-'}
                {formatCurrency(item.amount)}
            </Text>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6366f1" />
                <Text style={styles.loadingText}>Memuat detail...</Text>
            </View>
        );
    }

    if (!category) {
        return (
            <View style={styles.loadingContainer}>
                <Ionicons name="alert-circle-outline" size={64} color="#cbd5e1" />
                <Text style={styles.emptyText}>Kategori tidak ditemukan</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={[styles.header, { backgroundColor: category.color }]}>
                    <View style={styles.headerContent}>
                        <View style={styles.iconCircle}>
                            <Text style={styles.headerEmoji}>{category.icon}</Text>
                        </View>
                        <Text style={styles.headerName}>{category.name}</Text>
                        <View style={styles.headerBadge}>
                            <Text style={styles.headerBadgeText}>
                                {category.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Statistics Cards */}
                <View style={styles.statsContainer}>
                    <View style={styles.mainStatCard}>
                        <Text style={styles.mainStatLabel}>Total</Text>
                        <Text
                            style={[
                                styles.mainStatValue,
                                { color: category.type === 'income' ? '#059669' : '#dc2626' },
                            ]}
                        >
                            {formatCurrency(totalAmount)}
                        </Text>
                        <Text style={styles.mainStatSubtitle}>
                            {transactions.length} transaksi
                        </Text>
                    </View>

                    <View style={styles.statsGrid}>
                        <View style={styles.statGridItem}>
                            <Ionicons name="trending-up" size={24} color="#6366f1" />
                            <Text style={styles.statGridLabel}>Tertinggi</Text>
                            <Text style={styles.statGridValue}>
                                {formatCurrency(maxTransaction)}
                            </Text>
                        </View>

                        <View style={styles.statGridItem}>
                            <Ionicons name="trending-down" size={24} color="#ec4899" />
                            <Text style={styles.statGridLabel}>Terendah</Text>
                            <Text style={styles.statGridValue}>
                                {formatCurrency(minTransaction)}
                            </Text>
                        </View>

                        <View style={[styles.statGridItem, styles.statGridItemFull]}>
                            <Ionicons name="analytics" size={24} color="#8b5cf6" />
                            <Text style={styles.statGridLabel}>Rata-rata</Text>
                            <Text style={styles.statGridValue}>
                                {formatCurrency(averageAmount)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Time Filter */}
                <View style={styles.filterSection}>
                    <Text style={styles.sectionTitle}>Riwayat Transaksi</Text>
                    <View style={styles.timeFilters}>
                        <TouchableOpacity
                            style={[
                                styles.timeFilter,
                                timeFilter === 'all' && styles.timeFilterActive,
                            ]}
                            onPress={() => setTimeFilter('all')}
                        >
                            <Text
                                style={[
                                    styles.timeFilterText,
                                    timeFilter === 'all' && styles.timeFilterTextActive,
                                ]}
                            >
                                Semua
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.timeFilter,
                                timeFilter === 'month' && styles.timeFilterActive,
                            ]}
                            onPress={() => setTimeFilter('month')}
                        >
                            <Text
                                style={[
                                    styles.timeFilterText,
                                    timeFilter === 'month' && styles.timeFilterTextActive,
                                ]}
                            >
                                Bulan Ini
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Transactions List */}
                {transactions.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="receipt-outline" size={64} color="#cbd5e1" />
                        <Text style={styles.emptyText}>Belum ada transaksi</Text>
                        <Text style={styles.emptySubtext}>
                            Transaksi dengan kategori ini akan muncul di sini
                        </Text>
                    </View>
                ) : (
                    <View style={styles.transactionsContainer}>
                        {transactions.map((item) => (
                            <View key={item.id}>{renderTransaction({ item })}</View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    scrollView: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#64748b',
    },
    header: {
        paddingTop: 40,
        paddingBottom: 80,
        paddingHorizontal: 20,
    },
    headerContent: {
        alignItems: 'center',
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    headerEmoji: {
        fontSize: 48,
    },
    headerName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    headerBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.25)',
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
    },
    headerBadgeText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    statsContainer: {
        marginTop: -60,
        paddingHorizontal: 20,
    },
    mainStatCard: {
        backgroundColor: '#fff',
        padding: 28,
        borderRadius: 20,
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    mainStatLabel: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 8,
        fontWeight: '500',
    },
    mainStatValue: {
        fontSize: 36,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    mainStatSubtitle: {
        fontSize: 14,
        color: '#64748b',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    statGridItem: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 16,
        flex: 1,
        minWidth: '47%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 3,
    },
    statGridItemFull: {
        minWidth: '100%',
    },
    statGridLabel: {
        fontSize: 13,
        color: '#64748b',
        marginTop: 8,
        marginBottom: 4,
    },
    statGridValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    filterSection: {
        paddingHorizontal: 20,
        marginTop: 24,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 12,
    },
    timeFilters: {
        flexDirection: 'row',
        gap: 8,
    },
    timeFilter: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 10,
        backgroundColor: '#fff',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
    },
    timeFilterActive: {
        backgroundColor: '#6366f1',
        borderColor: '#6366f1',
    },
    timeFilterText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
    },
    timeFilterTextActive: {
        color: '#fff',
    },
    transactionsContainer: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    transactionCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 14,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    transactionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    transactionDate: {
        width: 50,
        height: 50,
        borderRadius: 12,
        backgroundColor: '#f1f5f9',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    transactionDay: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    transactionMonth: {
        fontSize: 11,
        color: '#64748b',
        textTransform: 'uppercase',
        marginTop: -2,
    },
    transactionInfo: {
        flex: 1,
    },
    transactionTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 4,
    },
    transactionNotes: {
        fontSize: 13,
        color: '#64748b',
        marginBottom: 2,
    },
    transactionTime: {
        fontSize: 11,
        color: '#94a3b8',
    },
    transactionAmount: {
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 12,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#475569',
        marginTop: 16,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: 14,
        color: '#94a3b8',
        marginTop: 8,
        textAlign: 'center',
    },
});