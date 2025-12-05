
import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../config/api'; // Pastikan path ini sesuai

export default function ProfileScreen() {
    const [stats, setStats] = useState({
        totalTransactions: 0,
        totalCategories: 0,
        oldestTransaction: null,
        newestTransaction: null,
    });
    const [loading, setLoading] = useState(false);

    useFocusEffect(
        useCallback(() => {
            fetchStats();
        }, [])
    );

    const fetchStats = async () => {
        try {
            console.log('🔄 Fetching profile stats...');

            // 1. Ambil data Transaksi & Kategori secara paralel
            const [transactionsData, categoriesData] = await Promise.all([
                api.getTransactions(),
                api.getCategories()
            ]);

            // 2. Validasi array
            const transactions = Array.isArray(transactionsData) ? transactionsData : [];
            const categories = Array.isArray(categoriesData) ? categoriesData : [];

            // 3. Sorting transaksi berdasarkan tanggal untuk mencari Terlama & Terbaru
            const sortedTransactions = [...transactions].sort((a, b) =>
                new Date(a.date) - new Date(b.date)
            );

            // 4. Update State
            setStats({
                totalTransactions: transactions.length,
                totalCategories: categories.length,
                oldestTransaction: sortedTransactions.length > 0 ? sortedTransactions[0].date : null,
                newestTransaction: sortedTransactions.length > 0 ? sortedTransactions[sortedTransactions.length - 1].date : null,
            });

            console.log('✅ Stats updated');

        } catch (error) {
            console.error('fetchStats error:', error);
            // Optional: Alert error jika perlu
        }
    };

    const handleClearData = () => {
        Alert.alert(
            'Hapus Semua Data',
            'Apakah Anda yakin ingin menghapus semua transaksi? Proses ini akan menghapus data satu per satu.',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setLoading(true);
                            // 1. Ambil data terbaru dulu untuk mendapatkan ID
                            const transactions = await api.getTransactions();

                            if (!transactions || transactions.length === 0) {
                                Alert.alert('Info', 'Tidak ada data untuk dihapus');
                                setLoading(false);
                                return;
                            }

                            // 2. Hapus data satu per satu secara paralel
                            const deletePromises = transactions.map(t => api.deleteTransaction(t.id));
                            await Promise.all(deletePromises);

                            Alert.alert('Berhasil', 'Semua transaksi berhasil dihapus');
                            fetchStats(); // Refresh statistik

                        } catch (error) {
                            Alert.alert('Error', 'Gagal menghapus sebagian data: ' + error.message);
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ]
        );
    };

    const handleResetCategories = () => {
        // Karena API biasanya read-only untuk kategori default, kita beri info saja
        Alert.alert(
            'Info',
            'Fitur reset kategori dinonaktifkan karena menggunakan Server API (Read Only).',
            [{ text: 'OK' }]
        );
    };

    const MenuItem = ({ icon, title, subtitle, onPress, color = '#6366f1' }) => (
        <TouchableOpacity style={styles.menuItem} onPress={onPress} disabled={loading}>
            <View style={[styles.menuIcon, { backgroundColor: color + '15' }]}>
                <Ionicons name={icon} size={24} color={color} />
            </View>
            <View style={styles.menuContent}>
                <Text style={styles.menuTitle}>{title}</Text>
                {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
            </View>
            <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
        </TouchableOpacity>
    );

    return (
        <ScrollView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.avatar}>
                    <Ionicons name="person" size={48} color="#6366f1" />
                </View>
                <Text style={styles.appName}>Expense Tracker</Text>
                <Text style={styles.version}>v2.0 (REST API)</Text>
            </View>

            {/* Statistics Cards */}
            <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                    <Ionicons name="receipt" size={28} color="#6366f1" />
                    <Text style={styles.statValue}>{stats.totalTransactions}</Text>
                    <Text style={styles.statLabel}>Total Transaksi</Text>
                </View>

                <View style={styles.statCard}>
                    <Ionicons name="pricetags" size={28} color="#8b5cf6" />
                    <Text style={styles.statValue}>{stats.totalCategories}</Text>
                    <Text style={styles.statLabel}>Kategori</Text>
                </View>
            </View>

            {/* Activity Info */}
            {stats.oldestTransaction && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Aktivitas</Text>
                    <View style={styles.activityCard}>
                        <View style={styles.activityRow}>
                            <Text style={styles.activityLabel}>Transaksi Pertama:</Text>
                            <Text style={styles.activityValue}>
                                {new Date(stats.oldestTransaction).toLocaleDateString('id-ID', {
                                    day: 'numeric', month: 'long', year: 'numeric'
                                })}
                            </Text>
                        </View>
                        <View style={[styles.activityRow, { marginTop: 8 }]}>
                            <Text style={styles.activityLabel}>Transaksi Terakhir:</Text>
                            <Text style={styles.activityValue}>
                                {new Date(stats.newestTransaction).toLocaleDateString('id-ID', {
                                    day: 'numeric', month: 'long', year: 'numeric'
                                })}
                            </Text>
                        </View>
                    </View>
                </View>
            )}

            {/* Data Management */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>⚙️ Pengaturan Data</Text>

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="#6366f1" />
                        <Text style={styles.loadingText}>Sedang memproses data...</Text>
                    </View>
                ) : (
                    <>
                        <MenuItem
                            icon="trash-outline"
                            title="Hapus Semua Transaksi"
                            subtitle="Bersihkan riwayat transaksi dari server"
                            onPress={handleClearData}
                            color="#dc2626"
                        />
                        <MenuItem
                            icon="refresh-outline"
                            title="Reset Kategori"
                            subtitle="Kembalikan kategori ke default"
                            onPress={handleResetCategories}
                            color="#94a3b8" // Grey color indicates disabled/info
                        />
                    </>
                )}
            </View>

            {/* About Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>ℹ️ Tentang</Text>
                <View style={styles.aboutCard}>
                    <Text style={styles.aboutText}>
                        Expense Tracker adalah aplikasi open-source yang membantu Anda mengelola keuangan pribadi dengan mudah.
                        dengan beberapa fitur utama seperti pencatatan transaksi, pengelolaan kategori, dan pelacakan statistik keuangan.
                        Aplikasi ini dapat membantu dalam mengatur anggaran dan memahami pola pengeluaran Anda.
                    </Text>
                </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>Made with ❤️ using React Native</Text>
                <Text style={styles.copyright}>© 2025 Expense Tracker</Text>
            </View>

            <View style={{ height: 20 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        alignItems: 'center',
        paddingVertical: 40,
        paddingHorizontal: 20,
        backgroundColor: '#fff',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#e0e7ff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    appName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 4,
    },
    version: {
        fontSize: 14,
        color: '#64748b',
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 20,
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 3,
    },
    statValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1e293b',
        marginTop: 8,
    },
    statLabel: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 4,
        textAlign: 'center',
    },
    section: {
        paddingHorizontal: 20,
        paddingTop: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 16,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    menuIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    menuContent: {
        flex: 1,
    },
    menuTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 2,
    },
    menuSubtitle: {
        fontSize: 12,
        color: '#64748b',
    },
    aboutCard: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 3,
    },
    aboutText: {
        fontSize: 14,
        color: '#475569',
        lineHeight: 22,
    },
    activityCard: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    activityRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    activityLabel: {
        fontSize: 14,
        color: '#64748b',
    },
    activityValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
    },
    loadingContainer: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
    },
    loadingText: {
        marginTop: 8,
        fontSize: 14,
        color: '#6366f1',
    },
    footer: {
        alignItems: 'center',
        paddingTop: 32,
        paddingBottom: 16,
    },
    footerText: {
        fontSize: 13,
        color: '#64748b',
        marginBottom: 4,
    },
    copyright: {
        fontSize: 12,
        color: '#94a3b8',
    },
});