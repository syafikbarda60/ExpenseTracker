import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../config/supabase';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function HomeScreen({ navigation }) {
    const [balance, setBalance] = useState(0);
    const [income, setIncome] = useState(0);
    const [expense, setExpense] = useState(0);
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        try {
            // Fetch transactions
            const { data: transactions, error } = await supabase
                .from('transactions')
                .select(`
          *,
          categories (name, icon, color)
        `)
                .order('date', { ascending: false })
                .limit(5);

            if (error) throw error;

            setRecentTransactions(transactions || []);

            // Calculate totals
            const totalIncome = transactions
                ?.filter(t => t.type === 'income')
                .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

            const totalExpense = transactions
                ?.filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

            setIncome(totalIncome);
            setExpense(totalExpense);
            setBalance(totalIncome - totalExpense);
        } catch (error) {
            Alert.alert('Error', error.message);
        }
    };

    useEffect(() => {
        fetchData();

        // Set up listener untuk perubahan data
        const subscription = supabase
            .channel('transactions_changes')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'transactions' },
                () => {
                    fetchData();
                }
            )
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Halo! 👋</Text>
                    <Text style={styles.subtitle}>Kelola keuanganmu dengan bijak</Text>
                </View>
            </View>

            {/* Balance Card */}
            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Total Saldo</Text>
                <Text style={styles.balanceAmount}>{formatCurrency(balance)}</Text>

                <View style={styles.summaryRow}>
                    <View style={styles.summaryItem}>
                        <View style={[styles.summaryIcon, { backgroundColor: '#d1fae5' }]}>
                            <Ionicons name="arrow-down" size={20} color="#059669" />
                        </View>
                        <View>
                            <Text style={styles.summaryLabel}>Pemasukan</Text>
                            <Text style={[styles.summaryAmount, { color: '#059669' }]}>
                                {formatCurrency(income)}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.summaryItem}>
                        <View style={[styles.summaryIcon, { backgroundColor: '#fee2e2' }]}>
                            <Ionicons name="arrow-up" size={20} color="#dc2626" />
                        </View>
                        <View>
                            <Text style={styles.summaryLabel}>Pengeluaran</Text>
                            <Text style={[styles.summaryAmount, { color: '#dc2626' }]}>
                                {formatCurrency(expense)}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Quick Actions */}
            <View style={styles.quickActions}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('AddTransaction')}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#6366f1' }]}>
                        <Ionicons name="add" size={24} color="#fff" />
                    </View>
                    <Text style={styles.actionText}>Tambah</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('Transactions')}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#8b5cf6' }]}>
                        <Ionicons name="list" size={24} color="#fff" />
                    </View>
                    <Text style={styles.actionText}>Riwayat</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('Statistics')}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#ec4899' }]}>
                        <Ionicons name="stats-chart" size={24} color="#fff" />
                    </View>
                    <Text style={styles.actionText}>Statistik</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('Categories')}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#f59e0b' }]}>
                        <Ionicons name="grid" size={24} color="#fff" />
                    </View>
                    <Text style={styles.actionText}>Kategori</Text>
                </TouchableOpacity>
            </View>

            {/* Recent Transactions */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Transaksi Terbaru</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
                        <Text style={styles.seeAll}>Lihat Semua</Text>
                    </TouchableOpacity>
                </View>

                {recentTransactions.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="wallet-outline" size={64} color="#cbd5e1" />
                        <Text style={styles.emptyText}>Belum ada transaksi</Text>
                        <Text style={styles.emptySubtext}>
                            Mulai catat transaksimu sekarang!
                        </Text>
                    </View>
                ) : (
                    recentTransactions.map((transaction) => (
                        <TouchableOpacity
                            key={transaction.id}
                            style={styles.transactionItem}
                            onPress={() =>
                                navigation.navigate('TransactionDetail', { id: transaction.id })
                            }
                        >
                            <View style={styles.transactionLeft}>
                                <View
                                    style={[
                                        styles.categoryIcon,
                                        { backgroundColor: transaction.categories?.color + '20' },
                                    ]}
                                >
                                    <Text style={styles.categoryEmoji}>
                                        {transaction.categories?.icon || '💰'}
                                    </Text>
                                </View>
                                <View>
                                    <Text style={styles.transactionTitle}>{transaction.title}</Text>
                                    <Text style={styles.transactionCategory}>
                                        {transaction.categories?.name || 'Tanpa Kategori'}
                                    </Text>
                                    <Text style={styles.transactionDate}>
                                        {format(new Date(transaction.date), 'dd MMM yyyy', {
                                            locale: id,
                                        })}
                                    </Text>
                                </View>
                            </View>
                            <Text
                                style={[
                                    styles.transactionAmount,
                                    {
                                        color: transaction.type === 'income' ? '#059669' : '#dc2626',
                                    },
                                ]}
                            >
                                {transaction.type === 'income' ? '+' : '-'}
                                {formatCurrency(transaction.amount)}
                            </Text>
                        </TouchableOpacity>
                    ))
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
        backgroundColor: '#fff',
    },
    greeting: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    subtitle: {
        fontSize: 14,
        color: '#64748b',
        marginTop: 4,
    },
    balanceCard: {
        backgroundColor: '#6366f1',
        margin: 20,
        padding: 24,
        borderRadius: 20,
        shadowColor: '#6366f1',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    balanceLabel: {
        fontSize: 14,
        color: '#e0e7ff',
        marginBottom: 8,
    },
    balanceAmount: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 20,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    summaryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 12,
        flex: 1,
        marginHorizontal: 4,
    },
    summaryIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    summaryLabel: {
        fontSize: 12,
        color: '#64748b',
    },
    summaryAmount: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 2,
    },
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    actionButton: {
        alignItems: 'center',
    },
    actionIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    actionText: {
        fontSize: 12,
        color: '#475569',
        fontWeight: '500',
    },
    section: {
        backgroundColor: '#fff',
        padding: 20,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        minHeight: 300,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    seeAll: {
        fontSize: 14,
        color: '#6366f1',
        fontWeight: '500',
    },
    transactionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    transactionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    categoryIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    categoryEmoji: {
        fontSize: 24,
    },
    transactionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 4,
    },
    transactionCategory: {
        fontSize: 13,
        color: '#64748b',
        marginBottom: 2,
    },
    transactionDate: {
        fontSize: 12,
        color: '#94a3b8',
    },
    transactionAmount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#475569',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#94a3b8',
        marginTop: 8,
    },
});