import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../config/supabase';

export default function ProfileScreen() {
    const [stats, setStats] = useState({
        totalTransactions: 0,
        totalCategories: 0,
        oldestTransaction: null,
        newestTransaction: null,
    });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            // Fetch transaction stats
            const { data: transactions, error: transError } = await supabase
                .from('transactions')
                .select('date')
                .order('date', { ascending: true });

            if (transError) throw transError;

            // Fetch categories count
            const { data: categories, error: catError } = await supabase
                .from('categories')
                .select('id');

            if (catError) throw catError;

            setStats({
                totalTransactions: transactions?.length || 0,
                totalCategories: categories?.length || 0,
                oldestTransaction: transactions?.[0]?.date || null,
                newestTransaction:
                    transactions?.[transactions.length - 1]?.date || null,
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleClearData = () => {
        Alert.alert(
            'Hapus Semua Data',
            'Apakah Anda yakin ingin menghapus semua transaksi? Kategori tidak akan dihapus. Tindakan ini tidak dapat dibatalkan!',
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
                                .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

                            if (error) throw error;

                            Alert.alert('Berhasil', 'Semua transaksi berhasil dihapus');
                            fetchStats();
                        } catch (error) {
                            Alert.alert('Error', error.message);
                        }
                    },
                },
            ]
        );
    };

    const handleResetCategories = () => {
        Alert.alert(
            'Reset Kategori',
            'Apakah Anda yakin ingin mereset kategori ke default? Transaksi tidak akan dihapus.',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Reset',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            // Delete all categories first
                            await supabase
                                .from('categories')
                                .delete()
                                .neq('id', '00000000-0000-0000-0000-000000000000');

                            // Insert default categories (same as initial setup)
                            const defaultCategories = [
                                {
                                    name: 'Makanan & Minuman',
                                    icon: '🍔',
                                    color: '#FF6B6B',
                                    type: 'expense',
                                },
                                { name: 'Transport', icon: '🚗', color: '#4ECDC4', type: 'expense' },
                                { name: 'Belanja', icon: '🛒', color: '#45B7D1', type: 'expense' },
                                { name: 'Hiburan', icon: '🎮', color: '#FFA07A', type: 'expense' },
                                { name: 'Tagihan', icon: '💡', color: '#98D8C8', type: 'expense' },
                                { name: 'Kesehatan', icon: '⚕️', color: '#FF7979', type: 'expense' },
                                { name: 'Pendidikan', icon: '📚', color: '#6C5CE7', type: 'expense' },
                                { name: 'Gaji', icon: '💰', color: '#00B894', type: 'income' },
                                { name: 'Bonus', icon: '🎁', color: '#FDCB6E', type: 'income' },
                                { name: 'Investasi', icon: '📈', color: '#A29BFE', type: 'income' },
                            ];

                            const { error } = await supabase
                                .from('categories')
                                .insert(defaultCategories);

                            if (error) throw error;

                            Alert.alert('Berhasil', 'Kategori berhasil direset ke default');
                            fetchStats();
                        } catch (error) {
                            Alert.alert('Error', error.message);
                        }
                    },
                },
            ]
        );
    };

    const MenuItem = ({ icon, title, subtitle, onPress, color = '#6366f1' }) => (
        <TouchableOpacity style={styles.menuItem} onPress={onPress}>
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
                    <Ionicons name="wallet" size={48} color="#6366f1" />
                </View>
                <Text style={styles.appName}>Expense Tracker</Text>
                <Text style={styles.version}>Versi 1.0.0</Text>
                <Text style={styles.tagline}>Kelola Keuangan Lebih Mudah</Text>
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

            {/* Features Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>✨ Fitur Utama</Text>
                <View style={styles.featureList}>
                    <View style={styles.featureItem}>
                        <View style={styles.featureBullet}>
                            <Ionicons name="checkmark" size={16} color="#fff" />
                        </View>
                        <Text style={styles.featureText}>
                            Catat pemasukan & pengeluaran dengan mudah
                        </Text>
                    </View>

                    <View style={styles.featureItem}>
                        <View style={styles.featureBullet}>
                            <Ionicons name="checkmark" size={16} color="#fff" />
                        </View>
                        <Text style={styles.featureText}>
                            Kategori transaksi yang lengkap dan dapat dikustomisasi
                        </Text>
                    </View>

                    <View style={styles.featureItem}>
                        <View style={styles.featureBullet}>
                            <Ionicons name="checkmark" size={16} color="#fff" />
                        </View>
                        <Text style={styles.featureText}>
                            Statistik dan grafik keuangan real-time
                        </Text>
                    </View>

                    <View style={styles.featureItem}>
                        <View style={styles.featureBullet}>
                            <Ionicons name="checkmark" size={16} color="#fff" />
                        </View>
                        <Text style={styles.featureText}>
                            Interface modern dan mudah digunakan
                        </Text>
                    </View>

                    <View style={styles.featureItem}>
                        <View style={styles.featureBullet}>
                            <Ionicons name="checkmark" size={16} color="#fff" />
                        </View>
                        <Text style={styles.featureText}>
                            Data tersimpan aman di cloud dengan Supabase
                        </Text>
                    </View>

                    <View style={styles.featureItem}>
                        <View style={styles.featureBullet}>
                            <Ionicons name="checkmark" size={16} color="#fff" />
                        </View>
                        <Text style={styles.featureText}>
                            Filter dan pencarian transaksi yang canggih
                        </Text>
                    </View>
                </View>
            </View>

            {/* Technology Stack */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🛠️ Teknologi</Text>
                <View style={styles.techStack}>
                    <View style={styles.techItem}>
                        <View style={[styles.techIcon, { backgroundColor: '#61dafb15' }]}>
                            <Text style={styles.techEmoji}>⚛️</Text>
                        </View>
                        <View>
                            <Text style={styles.techName}>React Native</Text>
                            <Text style={styles.techDesc}>Framework Mobile</Text>
                        </View>
                    </View>

                    <View style={styles.techItem}>
                        <View style={[styles.techIcon, { backgroundColor: '#3ecf8e15' }]}>
                            <Text style={styles.techEmoji}>🚀</Text>
                        </View>
                        <View>
                            <Text style={styles.techName}>Supabase</Text>
                            <Text style={styles.techDesc}>Database & Backend</Text>
                        </View>
                    </View>

                    <View style={styles.techItem}>
                        <View style={[styles.techIcon, { backgroundColor: '#6366f115' }]}>
                            <Text style={styles.techEmoji}>🧭</Text>
                        </View>
                        <View>
                            <Text style={styles.techName}>React Navigation</Text>
                            <Text style={styles.techDesc}>Routing & Navigation</Text>
                        </View>
                    </View>

                    <View style={styles.techItem}>
                        <View style={[styles.techIcon, { backgroundColor: '#ec489915' }]}>
                            <Text style={styles.techEmoji}>📊</Text>
                        </View>
                        <View>
                            <Text style={styles.techName}>React Native Chart Kit</Text>
                            <Text style={styles.techDesc}>Data Visualization</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Data Management */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>⚙️ Pengaturan Data</Text>
                <MenuItem
                    icon="trash-outline"
                    title="Hapus Semua Transaksi"
                    subtitle="Hapus semua data transaksi (kategori tetap ada)"
                    onPress={handleClearData}
                    color="#dc2626"
                />
                <MenuItem
                    icon="refresh-outline"
                    title="Reset Kategori"
                    subtitle="Kembalikan kategori ke pengaturan default"
                    onPress={handleResetCategories}
                    color="#f59e0b"
                />
            </View>

            {/* About Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>ℹ️ Tentang</Text>
                <View style={styles.aboutCard}>
                    <Text style={styles.aboutText}>
                        Expense Tracker adalah aplikasi pencatatan keuangan pribadi yang
                        membantu Anda mengelola pemasukan dan pengeluaran dengan lebih
                        terorganisir.
                    </Text>
                    <Text style={styles.aboutText}>
                        Aplikasi ini dibuat menggunakan React Native (Expo) dengan Supabase
                        sebagai backend, memberikan pengalaman yang cepat, responsif, dan
                        data yang tersimpan aman di cloud.
                    </Text>
                </View>
            </View>

            {/* Academic Info */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🎓 Informasi Akademik</Text>
                <View style={styles.academicCard}>
                    <Text style={styles.academicTitle}>Tugas Akhir</Text>
                    <Text style={styles.academicSubtitle}>
                        Pemrograman Perangkat Bergerak
                    </Text>
                    <View style={styles.divider} />
                    <View style={styles.academicRow}>
                        <Text style={styles.academicLabel}>Mata Kuliah:</Text>
                        <Text style={styles.academicValue}>
                            Pemrograman Perangkat Bergerak
                        </Text>
                    </View>
                    <View style={styles.academicRow}>
                        <Text style={styles.academicLabel}>Materi:</Text>
                        <Text style={styles.academicValue}>React Native</Text>
                    </View>
                    <View style={styles.academicRow}>
                        <Text style={styles.academicLabel}>Tahun:</Text>
                        <Text style={styles.academicValue}>2025</Text>
                    </View>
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
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 4,
    },
    version: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 8,
    },
    tagline: {
        fontSize: 14,
        color: '#6366f1',
        fontWeight: '500',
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
    featureList: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 3,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    featureBullet: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#059669',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        marginTop: 2,
    },
    featureText: {
        flex: 1,
        fontSize: 14,
        color: '#475569',
        lineHeight: 22,
    },
    techStack: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 3,
    },
    techItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    techIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    techEmoji: {
        fontSize: 24,
    },
    techName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 2,
    },
    techDesc: {
        fontSize: 12,
        color: '#64748b',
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
        marginBottom: 12,
    },
    academicCard: {
        backgroundColor: '#fff',
        padding: 24,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 3,
    },
    academicTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 4,
    },
    academicSubtitle: {
        fontSize: 14,
        color: '#6366f1',
        fontWeight: '600',
        marginBottom: 16,
    },
    divider: {
        height: 1,
        backgroundColor: '#e2e8f0',
        marginBottom: 16,
    },
    academicRow: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    academicLabel: {
        fontSize: 14,
        color: '#64748b',
        width: 120,
    },
    academicValue: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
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