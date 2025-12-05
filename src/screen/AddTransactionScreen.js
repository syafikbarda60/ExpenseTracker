import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../config/api';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

export default function AddTransactionScreen({ navigation }) {
    const [type, setType] = useState('expense');
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [date, setDate] = useState(new Date());
    const [notes, setNotes] = useState('');
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchingCategories, setFetchingCategories] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, [type]);

    const fetchCategories = async () => {
        try {
            setFetchingCategories(true);
            console.log(`🔄 Fetching categories for type: ${type}`);

            // ✅ Menggunakan REST API
            const data = await api.getCategoriesByType(type);

            console.log('✅ Categories received:', data);

            // ✅ Validasi response
            if (!data || !Array.isArray(data)) {
                console.warn('⚠️ Invalid categories data');
                setCategories([]);
                setCategoryId('');
                return;
            }

            setCategories(data);

            // Set kategori pertama sebagai default
            if (data.length > 0) {
                setCategoryId(data[0].id);
            } else {
                setCategoryId('');
            }
        } catch (error) {
            console.error('❌ fetchCategories error:', error);
            Alert.alert('Error', error.message || 'Gagal memuat kategori');
            setCategories([]);
            setCategoryId('');
        } finally {
            setFetchingCategories(false);
        }
    };

    const handleSubmit = async () => {
        // Validasi input
        if (!title.trim()) {
            Alert.alert('Error', 'Judul harus diisi');
            return;
        }

        const numAmount = parseFloat(amount);
        if (!amount || isNaN(numAmount) || numAmount <= 0) {
            Alert.alert('Error', 'Jumlah harus lebih dari 0');
            return;
        }

        if (!categoryId) {
            Alert.alert('Error', 'Pilih kategori');
            return;
        }

        try {
            setLoading(true);
            console.log('💾 Creating transaction...');

            // ✅ Struktur data sesuai dengan API
            const newTransaction = {
                title: title.trim(),
                amount: numAmount,
                category_id: categoryId,
                type: type,
                date: format(date, 'yyyy-MM-dd'),
                notes: notes.trim() || null,
            };

            console.log('📤 Transaction data:', newTransaction);

            // ✅ Menggunakan REST API
            const result = await api.createTransaction(newTransaction);

            console.log('✅ Transaction created:', result);

            Alert.alert('Berhasil', 'Transaksi berhasil ditambahkan', [
                {
                    text: 'OK',
                    onPress: () => navigation.goBack()
                }
            ]);
        } catch (error) {
            console.error('❌ handleSubmit error:', error);
            Alert.alert('Error', error.message || 'Gagal menambahkan transaksi');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (value) => {
        if (!value) return '';
        const number = value.replace(/[^0-9]/g, '');
        return new Intl.NumberFormat('id-ID').format(number);
    };

    return (
        <ScrollView style={styles.container}>
            {/* Type Selector */}
            <View style={styles.typeSelector}>
                <TouchableOpacity
                    style={[
                        styles.typeButton,
                        type === 'expense' && styles.typeButtonActive,
                        { backgroundColor: type === 'expense' ? '#dc2626' : '#f1f5f9' },
                    ]}
                    onPress={() => {
                        setType('expense');
                        setCategoryId('');
                    }}
                    disabled={loading}
                >
                    <Ionicons
                        name="arrow-up"
                        size={18}
                        color={type === 'expense' ? '#fff' : '#64748b'}
                    />
                    <Text
                        style={[
                            styles.typeButtonText,
                            type === 'expense' && styles.typeButtonTextActive,
                        ]}
                        numberOfLines={1}
                    >
                        Pengeluaran
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.typeButton,
                        type === 'income' && styles.typeButtonActive,
                        { backgroundColor: type === 'income' ? '#059669' : '#f1f5f9' },
                    ]}
                    onPress={() => {
                        setType('income');
                        setCategoryId('');
                    }}
                    disabled={loading}
                >
                    <Ionicons
                        name="arrow-down"
                        size={18}
                        color={type === 'income' ? '#fff' : '#64748b'}
                    />
                    <Text
                        style={[
                            styles.typeButtonText,
                            type === 'income' && styles.typeButtonTextActive,
                        ]}
                        numberOfLines={1}
                    >
                        Pemasukan
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Form */}
            <View style={styles.form}>
                {/* Title */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Judul *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Contoh: Makan siang"
                        value={title}
                        onChangeText={setTitle}
                        editable={!loading}
                    />
                </View>

                {/* Amount */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Jumlah *</Text>
                    <View style={styles.amountInput}>
                        <Text style={styles.currency}>Rp</Text>
                        <TextInput
                            style={styles.inputAmount}
                            placeholder="0"
                            value={formatCurrency(amount)}
                            onChangeText={(text) => setAmount(text.replace(/[^0-9]/g, ''))}
                            keyboardType="numeric"
                            editable={!loading}
                        />
                    </View>
                </View>

                {/* Category */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Kategori *</Text>

                    {fetchingCategories ? (
                        <View style={styles.loadingCategories}>
                            <ActivityIndicator size="small" color="#6366f1" />
                            <Text style={styles.loadingText}>Memuat kategori...</Text>
                        </View>
                    ) : categories.length === 0 ? (
                        <View style={styles.noCategories}>
                            <Ionicons name="alert-circle-outline" size={20} color="#f59e0b" />
                            <Text style={styles.noCategoriesText}>
                                Tidak ada kategori untuk {type === 'income' ? 'pemasukan' : 'pengeluaran'}
                            </Text>
                        </View>
                    ) : (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.categoriesScroll}
                        >
                            {categories.map((category) => (
                                <TouchableOpacity
                                    key={category.id}
                                    style={[
                                        styles.categoryItem,
                                        categoryId === category.id && styles.categoryItemActive,
                                        {
                                            borderColor:
                                                categoryId === category.id
                                                    ? category.color
                                                    : '#e2e8f0',
                                            backgroundColor:
                                                categoryId === category.id
                                                    ? category.color + '20'
                                                    : '#fff',
                                        },
                                    ]}
                                    onPress={() => setCategoryId(category.id)}
                                    disabled={loading}
                                >
                                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                                    <Text style={styles.categoryName} numberOfLines={2}>
                                        {category.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}
                </View>

                {/* Date */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Tanggal</Text>
                    <TouchableOpacity style={styles.dateInput} disabled={loading}>
                        <Ionicons name="calendar-outline" size={18} color="#64748b" />
                        <Text style={styles.dateText} numberOfLines={1}>
                            {format(date, 'dd MMMM yyyy')}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Notes */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Catatan</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Tambahkan catatan..."
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                        numberOfLines={3}
                        textAlignVertical="top"
                        editable={!loading}
                    />
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    style={[
                        styles.submitButton,
                        { backgroundColor: type === 'income' ? '#059669' : '#dc2626' },
                        (loading || categories.length === 0) && styles.submitButtonDisabled,
                    ]}
                    onPress={handleSubmit}
                    disabled={loading || categories.length === 0}
                >
                    {loading ? (
                        <>
                            <ActivityIndicator color="#fff" size="small" />
                            <Text style={styles.submitButtonText}>Menyimpan...</Text>
                        </>
                    ) : (
                        <Text style={styles.submitButtonText}>Simpan Transaksi</Text>
                    )}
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
    typeSelector: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
        gap: 10,
    },
    typeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
        gap: 6,
    },
    typeButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748b',
    },
    typeButtonTextActive: {
        color: '#fff',
    },
    form: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 6,
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        fontSize: 14,
        color: '#1e293b',
    },
    amountInput: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 10,
        paddingHorizontal: 12,
    },
    currency: {
        fontSize: 16,
        fontWeight: '600',
        color: '#64748b',
        marginRight: 6,
    },
    inputAmount: {
        flex: 1,
        paddingVertical: 12,
        paddingLeft: 0,
        fontSize: 20,
        fontWeight: '600',
        color: '#1e293b',
    },
    loadingCategories: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 10,
        gap: 10,
    },
    loadingText: {
        fontSize: 12,
        color: '#64748b',
    },
    noCategories: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        backgroundColor: '#fffbeb',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#fef3c7',
        gap: 8,
    },
    noCategoriesText: {
        fontSize: 12,
        color: '#78350f',
    },
    categoriesScroll: {
        marginHorizontal: -16,
        paddingHorizontal: 16,
    },
    categoryItem: {
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 2,
        marginRight: 8,
        width: (width - 64) / 3.5,
    },
    categoryItemActive: {
        transform: [{ scale: 1.02 }],
    },
    categoryIcon: {
        fontSize: 24,
        marginBottom: 4,
    },
    categoryName: {
        fontSize: 10,
        fontWeight: '500',
        color: '#1e293b',
        textAlign: 'center',
    },
    dateInput: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        gap: 10,
    },
    dateText: {
        fontSize: 14,
        color: '#1e293b',
        fontWeight: '500',
        flex: 1,
    },
    textArea: {
        height: 80,
        paddingTop: 12,
    },
    submitButton: {
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 8,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    submitButtonDisabled: {
        opacity: 0.6,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});