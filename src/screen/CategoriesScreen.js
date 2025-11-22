import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    RefreshControl,
    Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../config/supabase';

export default function CategoriesScreen({ navigation }) {
    const [categories, setCategories] = useState([]);
    const [filteredCategories, setFilteredCategories] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [categoryStats, setCategoryStats] = useState({});

    useEffect(() => {
        fetchCategories();
        fetchCategoryStats();

        // Set up listener
        const subscription = supabase
            .channel('categories_changes')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'transactions' },
                () => {
                    fetchCategoryStats();
                }
            )
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        filterCategories();
    }, [categories, filter]);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('categories')
                .select('*')
                .order('name');

            if (error) throw error;
            setCategories(data || []);
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategoryStats = async () => {
        try {
            const { data, error } = await supabase
                .from('transactions')
                .select('category_id, amount');

            if (error) throw error;

            // Calculate stats per category
            const stats = {};
            data?.forEach(transaction => {
                const catId = transaction.category_id;
                if (!stats[catId]) {
                    stats[catId] = { count: 0, total: 0 };
                }
                stats[catId].count += 1;
                stats[catId].total += parseFloat(transaction.amount);
            });

            setCategoryStats(stats);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const filterCategories = () => {
        if (filter === 'all') {
            setFilteredCategories(categories);
        } else {
            setFilteredCategories(categories.filter(cat => cat.type === filter));
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchCategories();
        await fetchCategoryStats();
        setRefreshing(false);
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const renderCategory = ({ item, index }) => {
        const stats = categoryStats[item.id] || { count: 0, total: 0 };
        const animatedValue = new Animated.Value(0);

        Animated.timing(animatedValue, {
            toValue: 1,
            duration: 300,
            delay: index * 50,
            useNativeDriver: true,
        }).start();

        return (
            <Animated.View
                style={[
                    styles.categoryCard,
                    {
                        opacity: animatedValue,
                        transform: [
                            {
                                translateY: animatedValue.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [20, 0],
                                }),
                            },
                        ],
                    },
                ]}
            >
                <TouchableOpacity
                    style={styles.categoryContent}
                    onPress={() => navigation.navigate('CategoryDetail', { id: item.id })}
                    activeOpacity={0.7}
                >
                    <View style={styles.categoryLeft}>
                        <View
                            style={[
                                styles.iconContainer,
                                { backgroundColor: item.color + '20' },
                            ]}
                        >
                            <Text style={styles.emoji}>{item.icon}</Text>
                        </View>
                        <View style={styles.categoryInfo}>
                            <Text style={styles.categoryName}>{item.name}</Text>
                            <View style={styles.badgeContainer}>
                                <View
                                    style={[
                                        styles.typeBadge,
                                        {
                                            backgroundColor:
                                                item.type === 'income' ? '#d1fae5' : '#fee2e2',
                                        },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.typeBadgeText,
                                            {
                                                color: item.type === 'income' ? '#059669' : '#dc2626',
                                            },
                                        ]}
                                    >
                                        {item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.statsRow}>
                                <View style={styles.statItem}>
                                    <Ionicons name="receipt-outline" size={14} color="#64748b" />
                                    <Text style={styles.statText}>{stats.count} transaksi</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                    <View style={styles.categoryRight}>
                        <Text
                            style={[
                                styles.totalAmount,
                                { color: item.type === 'income' ? '#059669' : '#dc2626' },
                            ]}
                        >
                            {formatCurrency(stats.total)}
                        </Text>
                        <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
                    </View>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const renderHeader = () => (
        <View style={styles.headerContainer}>
            <View style={styles.summaryCards}>
                <View style={[styles.summaryCard, { backgroundColor: '#fee2e2' }]}>
                    <Ionicons name="arrow-up-circle" size={32} color="#dc2626" />
                    <Text style={styles.summaryLabel}>Kategori Pengeluaran</Text>
                    <Text style={styles.summaryValue}>
                        {categories.filter(c => c.type === 'expense').length}
                    </Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: '#d1fae5' }]}>
                    <Ionicons name="arrow-down-circle" size={32} color="#059669" />
                    <Text style={styles.summaryLabel}>Kategori Pemasukan</Text>
                    <Text style={styles.summaryValue}>
                        {categories.filter(c => c.type === 'income').length}
                    </Text>
                </View>
            </View>

            <View style={styles.filterContainer}>
                <TouchableOpacity
                    style={[
                        styles.filterBtn,
                        filter === 'all' && styles.filterBtnActive,
                    ]}
                    onPress={() => setFilter('all')}
                >
                    <Ionicons
                        name="apps"
                        size={18}
                        color={filter === 'all' ? '#fff' : '#64748b'}
                    />
                    <Text
                        style={[
                            styles.filterText,
                            filter === 'all' && styles.filterTextActive,
                        ]}
                    >
                        Semua
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.filterBtn,
                        filter === 'expense' && styles.filterBtnActive,
                    ]}
                    onPress={() => setFilter('expense')}
                >
                    <Ionicons
                        name="arrow-up"
                        size={18}
                        color={filter === 'expense' ? '#fff' : '#64748b'}
                    />
                    <Text
                        style={[
                            styles.filterText,
                            filter === 'expense' && styles.filterTextActive,
                        ]}
                    >
                        Pengeluaran
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.filterBtn,
                        filter === 'income' && styles.filterBtnActive,
                    ]}
                    onPress={() => setFilter('income')}
                >
                    <Ionicons
                        name="arrow-down"
                        size={18}
                        color={filter === 'income' ? '#fff' : '#64748b'}
                    />
                    <Text
                        style={[
                            styles.filterText,
                            filter === 'income' && styles.filterTextActive,
                        ]}
                    >
                        Pemasukan
                    </Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>
                {filter === 'all'
                    ? 'Semua Kategori'
                    : filter === 'expense'
                        ? 'Kategori Pengeluaran'
                        : 'Kategori Pemasukan'}
            </Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={filteredCategories}
                renderItem={renderCategory}
                keyExtractor={item => item.id}
                ListHeaderComponent={renderHeader}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons name="file-tray-outline" size={64} color="#cbd5e1" />
                        <Text style={styles.emptyText}>Tidak ada kategori</Text>
                        <Text style={styles.emptySubtext}>
                            Kategori akan muncul di sini
                        </Text>
                    </View>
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
    headerContainer: {
        paddingBottom: 8,
    },
    summaryCards: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingTop: 16,
        gap: 12,
    },
    summaryCard: {
        flex: 1,
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
    },
    summaryLabel: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 8,
        textAlign: 'center',
    },
    summaryValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1e293b',
        marginTop: 4,
    },
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingTop: 16,
        gap: 8,
    },
    filterBtn: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 12,
        borderRadius: 10,
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        gap: 6,
    },
    filterBtnActive: {
        backgroundColor: '#6366f1',
        borderColor: '#6366f1',
    },
    filterText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748b',
    },
    filterTextActive: {
        color: '#fff',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
        paddingHorizontal: 16,
        marginTop: 20,
        marginBottom: 12,
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    categoryCard: {
        marginBottom: 12,
    },
    categoryContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 3,
    },
    categoryLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    emoji: {
        fontSize: 28,
    },
    categoryInfo: {
        flex: 1,
    },
    categoryName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 6,
    },
    badgeContainer: {
        flexDirection: 'row',
        marginBottom: 6,
    },
    typeBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    typeBadgeText: {
        fontSize: 11,
        fontWeight: '600',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 12,
        color: '#64748b',
    },
    categoryRight: {
        alignItems: 'flex-end',
        gap: 4,
    },
    totalAmount: {
        fontSize: 15,
        fontWeight: 'bold',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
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