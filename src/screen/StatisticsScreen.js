import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Dimensions,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../config/api';
import { PieChart, BarChart } from 'react-native-chart-kit';
import {
    format,
    startOfMonth,
    endOfMonth,
    subMonths,
    eachMonthOfInterval,
} from 'date-fns';
import { id } from 'date-fns/locale';

const screenWidth = Dimensions.get('window').width;

export default function StatisticsScreen() {
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [timeRange, setTimeRange] = useState('month');
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            console.log('🔄 Fetching statistics data...');

            const endDate = new Date();
            let startDate;

            switch (timeRange) {
                case 'month':
                    startDate = startOfMonth(endDate);
                    break;
                case '3months':
                    startDate = subMonths(startOfMonth(endDate), 2);
                    break;
                case '6months':
                    startDate = subMonths(startOfMonth(endDate), 5);
                    break;
                case 'year':
                    startDate = subMonths(startOfMonth(endDate), 11);
                    break;
                default:
                    startDate = startOfMonth(endDate);
            }

            // ✅ Fetch transactions dari REST API
            const allTransactions = await api.getTransactions();

            // ✅ Validasi data
            if (!allTransactions || !Array.isArray(allTransactions)) {
                console.warn('⚠️ Invalid transactions data');
                setTransactions([]);
                setCategories([]);
                return;
            }

            // ✅ Filter by date range di client-side
            const filteredTrans = allTransactions.filter(t => {
                const transDate = new Date(t.date);
                return transDate >= startDate && transDate <= endDate;
            });

            // ✅ Sort by date ascending untuk chart
            filteredTrans.sort((a, b) => {
                const dateA = new Date(a.date);
                const dateB = new Date(b.date);
                return dateA - dateB;
            });

            console.log('✅ Filtered transactions:', filteredTrans.length);

            // ✅ Fetch categories dari REST API
            const allCategories = await api.getCategories();

            console.log('✅ Categories fetched:', allCategories?.length);

            setTransactions(filteredTrans);
            setCategories(allCategories || []);
        } catch (error) {
            console.error('❌ fetchData error:', error);
            Alert.alert('Error', error.message || 'Gagal memuat data statistik');
            setTransactions([]);
            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [timeRange])
    );

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

    const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

    const balance = totalIncome - totalExpense;
    const savingRate =
        totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

    // Calculate expenses by category
    const expensesByCategory = {};
    transactions
        .filter(t => t.type === 'expense')
        .forEach(t => {
            const catName = t.categories?.name || 'Lainnya';
            const catColor = t.categories?.color || '#94a3b8';
            if (!expensesByCategory[catName]) {
                expensesByCategory[catName] = { total: 0, color: catColor };
            }
            expensesByCategory[catName].total += parseFloat(t.amount || 0);
        });

    const pieChartData = Object.entries(expensesByCategory)
        .sort((a, b) => b[1].total - a[1].total)
        .slice(0, 5)
        .map(([name, data]) => ({
            name,
            amount: data.total,
            color: data.color,
            legendFontColor: '#64748b',
            legendFontSize: 12,
        }));

    // Calculate monthly data
    const endDate = new Date();
    const startDate =
        timeRange === 'month'
            ? startOfMonth(endDate)
            : timeRange === '3months'
                ? subMonths(startOfMonth(endDate), 2)
                : timeRange === '6months'
                    ? subMonths(startOfMonth(endDate), 5)
                    : subMonths(startOfMonth(endDate), 11);

    const monthsInRange = eachMonthOfInterval({
        start: startDate,
        end: endDate,
    });

    const monthlyData = monthsInRange.map(month => {
        const monthStr = format(month, 'yyyy-MM');
        const monthTransactions = transactions.filter(
            t => format(new Date(t.date), 'yyyy-MM') === monthStr
        );

        const income = monthTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

        const expense = monthTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

        return {
            month: format(month, 'MMM', { locale: id }),
            income,
            expense,
        };
    });

    // Format label chart berdasarkan jumlah bulan
    const formatChartLabels = () => {
        if (monthlyData.length <= 6) {
            return monthlyData.map(m => m.month);
        } else {
            return monthlyData.map(m => m.month.substring(0, 3));
        }
    };

    const barChartData = {
        labels: formatChartLabels(),
        datasets: [
            {
                data: monthlyData.map(m => m.income / 1000),
                color: () => '#059669',
            },
            {
                data: monthlyData.map(m => m.expense / 1000),
                color: () => '#dc2626',
            },
        ],
        legend: ['Pemasukan (rb)', 'Pengeluaran (rb)'],
    };

    return (
        <ScrollView style={styles.container}>
            {/* Time Range Filter */}
            <View style={styles.filterContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterScroll}
                >
                    {[
                        { label: 'Bulan Ini', value: 'month' },
                        { label: '3 Bulan', value: '3months' },
                        { label: '6 Bulan', value: '6months' },
                        { label: '1 Tahun', value: 'year' },
                    ].map(item => (
                        <TouchableOpacity
                            key={item.value}
                            style={[
                                styles.filterBtn,
                                timeRange === item.value && styles.filterBtnActive,
                            ]}
                            onPress={() => setTimeRange(item.value)}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    timeRange === item.value && styles.filterTextActive,
                                ]}
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Balance Card */}
            <View style={styles.balanceCard}>
                <View style={styles.balanceHeader}>
                    <Ionicons name="wallet" size={32} color="#fff" />
                    <Text style={styles.balanceLabel}>Saldo Bersih</Text>
                </View>
                <Text
                    style={[
                        styles.balanceAmount,
                        { color: balance >= 0 ? '#d1fae5' : '#fee2e2' },
                    ]}
                >
                    {formatCurrency(balance)}
                </Text>
                {totalIncome > 0 && (
                    <View style={styles.savingRateContainer}>
                        <Ionicons
                            name={savingRate >= 20 ? 'trending-up' : 'trending-down'}
                            size={16}
                            color={savingRate >= 20 ? '#d1fae5' : '#fee2e2'}
                        />
                        <Text style={styles.savingRateText}>
                            Tingkat tabungan: {savingRate.toFixed(1)}%
                        </Text>
                    </View>
                )}
            </View>

            {/* Summary Cards */}
            <View style={styles.summaryRow}>
                <View style={[styles.summaryCard, { backgroundColor: '#d1fae5' }]}>
                    <View style={styles.summaryIcon}>
                        <Ionicons name="arrow-down-circle" size={28} color="#059669" />
                    </View>
                    <Text style={styles.summaryLabel}>Pemasukan</Text>
                    <Text style={[styles.summaryAmount, { color: '#059669' }]}>
                        {formatCurrency(totalIncome)}
                    </Text>
                    <Text style={styles.summaryCount}>
                        {transactions.filter(t => t.type === 'income').length} transaksi
                    </Text>
                </View>

                <View style={[styles.summaryCard, { backgroundColor: '#fee2e2' }]}>
                    <View style={styles.summaryIcon}>
                        <Ionicons name="arrow-up-circle" size={28} color="#dc2626" />
                    </View>
                    <Text style={styles.summaryLabel}>Pengeluaran</Text>
                    <Text style={[styles.summaryAmount, { color: '#dc2626' }]}>
                        {formatCurrency(totalExpense)}
                    </Text>
                    <Text style={styles.summaryCount}>
                        {transactions.filter(t => t.type === 'expense').length} transaksi
                    </Text>
                </View>
            </View>

            {/* Monthly Trend Chart */}
            {monthlyData.length > 0 && (
                <View style={styles.chartCard}>
                    <Text style={styles.chartTitle}>Tren Bulanan</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chartScrollContent}
                    >
                        <BarChart
                            data={barChartData}
                            width={Math.max(screenWidth - 40, monthlyData.length * 45)}
                            height={220}
                            chartConfig={{
                                backgroundColor: '#fff',
                                backgroundGradientFrom: '#fff',
                                backgroundGradientTo: '#fff',
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
                                labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
                                style: {
                                    borderRadius: 16,
                                },
                                propsForLabels: {
                                    fontSize: 10,
                                },
                            }}
                            style={styles.chart}
                            fromZero
                            showBarTops={false}
                            withInnerLines={false}
                            segments={4}
                        />
                    </ScrollView>
                    <Text style={styles.chartNote}>
                        *Dalam ribuan rupiah • Geser untuk melihat semua bulan
                    </Text>
                </View>
            )}

            {/* Expense by Category */}
            {pieChartData.length > 0 && (
                <View style={styles.chartCard}>
                    <Text style={styles.chartTitle}>Pengeluaran per Kategori</Text>

                    <View style={styles.pieChartContainer}>
                        <PieChart
                            data={pieChartData.map(item => ({
                                ...item,
                                name: '',
                            }))}
                            width={screenWidth - 80}
                            height={180}
                            chartConfig={{
                                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                            }}
                            accessor="amount"
                            backgroundColor="transparent"
                            paddingLeft="0"
                            absolute
                            hasLegend={false}
                        />
                    </View>

                    <View style={styles.customLegend}>
                        {pieChartData.map((item, index) => (
                            <View key={index} style={styles.legendItem}>
                                <View
                                    style={[
                                        styles.legendDot,
                                        { backgroundColor: item.color },
                                    ]}
                                />
                                <Text style={styles.legendText} numberOfLines={1}>
                                    {item.name}
                                </Text>
                                <Text style={styles.legendAmount}>
                                    {formatCurrency(item.amount)}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>
            )}

            {/* Top Categories */}
            {pieChartData.length > 0 && (
                <View style={styles.topCategoriesCard}>
                    <Text style={styles.sectionTitle}>Top 5 Kategori Pengeluaran</Text>
                    {pieChartData.map((item, index) => {
                        const percentage = (item.amount / totalExpense) * 100;
                        return (
                            <View key={index} style={styles.categoryItem}>
                                <View style={styles.categoryLeft}>
                                    <Text style={styles.categoryRank}>#{index + 1}</Text>
                                    <View
                                        style={[
                                            styles.categoryDot,
                                            { backgroundColor: item.color },
                                        ]}
                                    />
                                    <Text style={styles.categoryName}>{item.name}</Text>
                                </View>
                                <View style={styles.categoryRight}>
                                    <Text style={styles.categoryAmount}>
                                        {formatCurrency(item.amount)}
                                    </Text>
                                    <Text style={styles.categoryPercentage}>
                                        {percentage.toFixed(1)}%
                                    </Text>
                                </View>
                            </View>
                        );
                    })}
                </View>
            )}

            {/* Financial Health Tips */}
            <View style={styles.tipsCard}>
                <View style={styles.tipsHeader}>
                    <Ionicons name="bulb" size={24} color="#f59e0b" />
                    <Text style={styles.tipsTitle}>Tips Keuangan</Text>
                </View>
                {savingRate < 20 && (
                    <Text style={styles.tipText}>
                        💡 Tingkat tabungan Anda kurang dari 20%. Coba kurangi pengeluaran
                        atau tingkatkan pemasukan.
                    </Text>
                )}
                {savingRate >= 20 && savingRate < 30 && (
                    <Text style={styles.tipText}>
                        👍 Tingkat tabungan Anda cukup baik! Pertahankan dan tingkatkan.
                    </Text>
                )}
                {savingRate >= 30 && (
                    <Text style={styles.tipText}>
                        🎉 Excellent! Tingkat tabungan Anda sangat baik. Terus pertahankan!
                    </Text>
                )}
                {totalExpense > totalIncome && (
                    <Text style={styles.tipText}>
                        ⚠️ Pengeluaran melebihi pemasukan. Segera evaluasi pengeluaran Anda.
                    </Text>
                )}
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    filterContainer: {
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    filterScroll: {
        paddingHorizontal: 16,
        gap: 8,
    },
    filterBtn: {
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 20,
        backgroundColor: '#f1f5f9',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
    },
    filterBtnActive: {
        backgroundColor: '#6366f1',
        borderColor: '#6366f1',
    },
    filterText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
    },
    filterTextActive: {
        color: '#fff',
    },
    balanceCard: {
        margin: 20,
        padding: 24,
        borderRadius: 20,
        backgroundColor: '#6366f1',
        shadowColor: '#6366f1',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    balanceHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    balanceLabel: {
        fontSize: 16,
        color: '#e0e7ff',
        fontWeight: '500',
    },
    balanceAmount: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    savingRateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    savingRateText: {
        fontSize: 13,
        color: '#e0e7ff',
    },
    summaryRow: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 20,
    },
    summaryCard: {
        flex: 1,
        padding: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 3,
    },
    summaryIcon: {
        marginBottom: 12,
    },
    summaryLabel: {
        fontSize: 11,
        color: '#64748b',
        marginBottom: 8,
    },
    summaryAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    summaryCount: {
        fontSize: 12,
        color: '#64748b',
    },
    chartCard: {
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 3,
    },
    chartTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 16,
    },
    chart: {
        marginVertical: 8,
        borderRadius: 16,
    },
    chartScrollContent: {
        paddingRight: 20,
    },
    chartNote: {
        fontSize: 11,
        color: '#94a3b8',
        textAlign: 'center',
        marginTop: 8,
    },
    pieChartContainer: {
        alignItems: 'center',
        marginBottom: 16,
    },
    customLegend: {
        gap: 10,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 6,
    },
    legendDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    legendText: {
        flex: 1,
        fontSize: 13,
        color: '#475569',
        fontWeight: '500',
    },
    legendAmount: {
        fontSize: 13,
        color: '#1e293b',
        fontWeight: '600',
    },
    topCategoriesCard: {
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 3,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 16,
    },
    categoryItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    categoryLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    categoryRank: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#94a3b8',
        width: 30,
    },
    categoryDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 10,
    },
    categoryName: {
        fontSize: 14,
        color: '#1e293b',
        fontWeight: '500',
    },
    categoryRight: {
        alignItems: 'flex-end',
    },
    categoryAmount: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 2,
    },
    categoryPercentage: {
        fontSize: 12,
        color: '#64748b',
    },
    tipsCard: {
        backgroundColor: '#fffbeb',
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#fef3c7',
    },
    tipsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    tipsTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#78350f',
    },
    tipText: {
        fontSize: 14,
        color: '#78350f',
        lineHeight: 20,
        marginBottom: 8,
    },
});