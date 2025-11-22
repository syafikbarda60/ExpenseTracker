import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../config/supabase';
import { format } from 'date-fns';

export default function AddTransactionScreen({ navigation }) {
    const [type, setType] = useState('expense'); // expense or income
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [date, setDate] = useState(new Date());
    const [notes, setNotes] = useState('');
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, [type]);

    const fetchCategories = async () => {
        try {
            const { data, error } = await supabase
                .from('categories')
                .select('*')
                .eq('type', type)
                .order('name');

            if (error) throw error;
            setCategories(data || []);

            // Auto select first category if available
            if (data && data.length > 0 && !categoryId) {
                setCategoryId(data[0].id);
            }
        } catch (error) {
            Alert.alert('Error', error.message);
        }
    };

    const handleSubmit = async () => {
        // Validation
        if (!title.trim()) {
            Alert.alert('Error', 'Judul harus diisi');
            return;
        }

        if (!amount || parseFloat(amount) <= 0) {
            Alert.alert('Error', 'Jumlah harus lebih dari 0');
            return;
        }

        if (!categoryId) {
            Alert.alert('Error', 'Pilih kategori terlebih dahulu');
            return;
        }

        try {
            setLoading(true);

            const { error } = await supabase.from('transactions').insert([
                {
                    title: title.trim(),
                    amount: parseFloat(amount),
                    category_id: categoryId,
                    type: type,
                    date: format(date, 'yyyy-MM-dd'),
                    notes: notes.trim() || null,
                },
            ]);

            if (error) throw error;

            Alert.alert('Berhasil', 'Transaksi berhasil ditambahkan', [
                {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                },
            ]);
        } catch (error) {
            Alert.alert('Error', error.message);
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
                >
                    <Ionicons
                        name="arrow-up"
                        size={20}
                        color={type === 'expense' ? '#fff' : '#64748b'}
                    />
                    <Text
                        style={[
                            styles.typeButtonText,
                            type === 'expense' && styles.typeButtonTextActive,
                        ]}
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
                >
                    <Ionicons
                        name="arrow-down"
                        size={20}
                        color={type === 'income' ? '#fff' : '#64748b'}
                    />
                    <Text
                        style={[
                            styles.typeButtonText,
                            type === 'income' && styles.typeButtonTextActive,
                        ]}
                    >
                        Pemasukan
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Form */}
            <View style={styles.form}>
                {/* Title */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Judul</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Contoh: Makan siang"
                        value={title}
                        onChangeText={setTitle}
                    />
                </View>

                {/* Amount */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Jumlah</Text>
                    <View style={styles.amountInput}>
                        <Text style={styles.currency}>Rp</Text>
                        <TextInput
                            style={styles.inputAmount}
                            placeholder="0"
                            value={formatCurrency(amount)}
                            onChangeText={(text) => setAmount(text.replace(/[^0-9]/g, ''))}
                            keyboardType="numeric"
                        />
                    </View>
                </View>

                {/* Category */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Kategori</Text>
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
                            >
                                <Text style={styles.categoryIcon}>{category.icon}</Text>
                                <Text style={styles.categoryName}>{category.name}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Date */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Tanggal</Text>
                    <TouchableOpacity style={styles.dateInput}>
                        <Ionicons name="calendar-outline" size={20} color="#64748b" />
                        <Text style={styles.dateText}>
                            {format(date, 'dd MMMM yyyy')}
                        </Text>
                    </TouchableOpacity>
                    <Text style={styles.hint}>
                        Untuk saat ini tanggal default adalah hari ini
                    </Text>
                </View>

                {/* Notes */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Catatan (opsional)</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Tambahkan catatan..."
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                    />
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    style={[
                        styles.submitButton,
                        { backgroundColor: type === 'income' ? '#059669' : '#dc2626' },
                        loading && styles.submitButtonDisabled,
                    ]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    <Text style={styles.submitButtonText}>
                        {loading ? 'Menyimpan...' : 'Simpan Transaksi'}
                    </Text>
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
        padding: 20,
        gap: 12,
    },
    typeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8,
    },
    typeButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#64748b',
    },
    typeButtonTextActive: {
        color: '#fff',
    },
    form: {
        padding: 20,
        paddingTop: 0,
    },
    inputGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#1e293b',
    },
    amountInput: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 12,
        paddingHorizontal: 16,
    },
    currency: {
        fontSize: 20,
        fontWeight: '600',
        color: '#64748b',
        marginRight: 8,
    },
    inputAmount: {
        flex: 1,
        padding: 16,
        paddingLeft: 0,
        fontSize: 24,
        fontWeight: '600',
        color: '#1e293b',
    },
    categoriesScroll: {
        marginHorizontal: -20,
        paddingHorizontal: 20,
    },
    categoryItem: {
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 2,
        marginRight: 12,
        minWidth: 80,
    },
    categoryIcon: {
        fontSize: 32,
        marginBottom: 8,
    },
    categoryName: {
        fontSize: 12,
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
        borderRadius: 12,
        padding: 16,
        gap: 12,
    },
    dateText: {
        fontSize: 16,
        color: '#1e293b',
        fontWeight: '500',
    },
    hint: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 8,
    },
    textArea: {
        height: 100,
        paddingTop: 16,
    },
    submitButton: {
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
    },
    submitButtonDisabled: {
        opacity: 0.6,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});