// import React, { useState, useEffect } from 'react';
// import {
//     View,
//     Text,
//     StyleSheet,
//     ScrollView,
//     TextInput,
//     TouchableOpacity,
//     Alert,
//     Platform,
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { supabase } from '../config/api';
// import { format } from 'date-fns';

// export default function AddTransactionScreen({ navigation }) {
//     const [type, setType] = useState('expense'); // expense or income
//     const [title, setTitle] = useState('');
//     const [amount, setAmount] = useState('');
//     const [categoryId, setCategoryId] = useState('');
//     const [date, setDate] = useState(new Date());
//     const [notes, setNotes] = useState('');
//     const [categories, setCategories] = useState([]);
//     const [loading, setLoading] = useState(false);

//     useEffect(() => {
//         fetchCategories();
//     }, [type]);

//     const fetchCategories = async () => {
//         try {
//             const { data, error } = await supabase
//                 .from('categories')
//                 .select('*')
//                 .eq('type', type)
//                 .order('name');

//             if (error) throw error;
//             setCategories(data || []);

//             // Auto select first category if available
//             if (data && data.length > 0 && !categoryId) {
//                 setCategoryId(data[0].id);
//             }
//         } catch (error) {
//             Alert.alert('Error', error.message);
//         }
//     };

//     const handleSubmit = async () => {
//         // Validation
//         if (!title.trim()) {
//             Alert.alert('Error', 'Judul harus diisi');
//             return;
//         }

//         if (!amount || parseFloat(amount) <= 0) {
//             Alert.alert('Error', 'Jumlah harus lebih dari 0');
//             return;
//         }

//         if (!categoryId) {
//             Alert.alert('Error', 'Pilih kategori terlebih dahulu');
//             return;
//         }

//         try {
//             setLoading(true);

//             const { error } = await supabase.from('transactions').insert([
//                 {
//                     title: title.trim(),
//                     amount: parseFloat(amount),
//                     category_id: categoryId,
//                     type: type,
//                     date: format(date, 'yyyy-MM-dd'),
//                     notes: notes.trim() || null,
//                 },
//             ]);

//             if (error) throw error;

//             Alert.alert('Berhasil', 'Transaksi berhasil ditambahkan', [
//                 {
//                     text: 'OK',
//                     onPress: () => navigation.goBack(),
//                 },
//             ]);
//         } catch (error) {
//             Alert.alert('Error', error.message);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const formatCurrency = (value) => {
//         if (!value) return '';
//         const number = value.replace(/[^0-9]/g, '');
//         return new Intl.NumberFormat('id-ID').format(number);
//     };

//     return (
//         <ScrollView style={styles.container}>
//             {/* Type Selector */}
//             <View style={styles.typeSelector}>
//                 <TouchableOpacity
//                     style={[
//                         styles.typeButton,
//                         type === 'expense' && styles.typeButtonActive,
//                         { backgroundColor: type === 'expense' ? '#dc2626' : '#f1f5f9' },
//                     ]}
//                     onPress={() => {
//                         setType('expense');
//                         setCategoryId('');
//                     }}
//                 >
//                     <Ionicons
//                         name="arrow-up"
//                         size={20}
//                         color={type === 'expense' ? '#fff' : '#64748b'}
//                     />
//                     <Text
//                         style={[
//                             styles.typeButtonText,
//                             type === 'expense' && styles.typeButtonTextActive,
//                         ]}
//                     >
//                         Pengeluaran
//                     </Text>
//                 </TouchableOpacity>

//                 <TouchableOpacity
//                     style={[
//                         styles.typeButton,
//                         type === 'income' && styles.typeButtonActive,
//                         { backgroundColor: type === 'income' ? '#059669' : '#f1f5f9' },
//                     ]}
//                     onPress={() => {
//                         setType('income');
//                         setCategoryId('');
//                     }}
//                 >
//                     <Ionicons
//                         name="arrow-down"
//                         size={20}
//                         color={type === 'income' ? '#fff' : '#64748b'}
//                     />
//                     <Text
//                         style={[
//                             styles.typeButtonText,
//                             type === 'income' && styles.typeButtonTextActive,
//                         ]}
//                     >
//                         Pemasukan
//                     </Text>
//                 </TouchableOpacity>
//             </View>

//             {/* Form */}
//             <View style={styles.form}>
//                 {/* Title */}
//                 <View style={styles.inputGroup}>
//                     <Text style={styles.label}>Judul</Text>
//                     <TextInput
//                         style={styles.input}
//                         placeholder="Contoh: Makan siang"
//                         value={title}
//                         onChangeText={setTitle}
//                     />
//                 </View>

//                 {/* Amount */}
//                 <View style={styles.inputGroup}>
//                     <Text style={styles.label}>Jumlah</Text>
//                     <View style={styles.amountInput}>
//                         <Text style={styles.currency}>Rp</Text>
//                         <TextInput
//                             style={styles.inputAmount}
//                             placeholder="0"
//                             value={formatCurrency(amount)}
//                             onChangeText={(text) => setAmount(text.replace(/[^0-9]/g, ''))}
//                             keyboardType="numeric"
//                         />
//                     </View>
//                 </View>

//                 {/* Category */}
//                 <View style={styles.inputGroup}>
//                     <Text style={styles.label}>Kategori</Text>
//                     <ScrollView
//                         horizontal
//                         showsHorizontalScrollIndicator={false}
//                         style={styles.categoriesScroll}
//                     >
//                         {categories.map((category) => (
//                             <TouchableOpacity
//                                 key={category.id}
//                                 style={[
//                                     styles.categoryItem,
//                                     categoryId === category.id && styles.categoryItemActive,
//                                     {
//                                         borderColor:
//                                             categoryId === category.id
//                                                 ? category.color
//                                                 : '#e2e8f0',
//                                         backgroundColor:
//                                             categoryId === category.id
//                                                 ? category.color + '20'
//                                                 : '#fff',
//                                     },
//                                 ]}
//                                 onPress={() => setCategoryId(category.id)}
//                             >
//                                 <Text style={styles.categoryIcon}>{category.icon}</Text>
//                                 <Text style={styles.categoryName}>{category.name}</Text>
//                             </TouchableOpacity>
//                         ))}
//                     </ScrollView>
//                 </View>

//                 {/* Date */}
//                 <View style={styles.inputGroup}>
//                     <Text style={styles.label}>Tanggal</Text>
//                     <TouchableOpacity style={styles.dateInput}>
//                         <Ionicons name="calendar-outline" size={20} color="#64748b" />
//                         <Text style={styles.dateText}>
//                             {format(date, 'dd MMMM yyyy')}
//                         </Text>
//                     </TouchableOpacity>
//                     <Text style={styles.hint}>
//                         Untuk saat ini tanggal default adalah hari ini
//                     </Text>
//                 </View>

//                 {/* Notes */}
//                 <View style={styles.inputGroup}>
//                     <Text style={styles.label}>Catatan (opsional)</Text>
//                     <TextInput
//                         style={[styles.input, styles.textArea]}
//                         placeholder="Tambahkan catatan..."
//                         value={notes}
//                         onChangeText={setNotes}
//                         multiline
//                         numberOfLines={4}
//                         textAlignVertical="top"
//                     />
//                 </View>

//                 {/* Submit Button */}
//                 <TouchableOpacity
//                     style={[
//                         styles.submitButton,
//                         { backgroundColor: type === 'income' ? '#059669' : '#dc2626' },
//                         loading && styles.submitButtonDisabled,
//                     ]}
//                     onPress={handleSubmit}
//                     disabled={loading}
//                 >
//                     <Text style={styles.submitButtonText}>
//                         {loading ? 'Menyimpan...' : 'Simpan Transaksi'}
//                     </Text>
//                 </TouchableOpacity>
//             </View>
//         </ScrollView>
//     );
// }

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: '#f8fafc',
//     },
//     typeSelector: {
//         flexDirection: 'row',
//         padding: 20,
//         gap: 12,
//     },
//     typeButton: {
//         flex: 1,
//         flexDirection: 'row',
//         alignItems: 'center',
//         justifyContent: 'center',
//         padding: 16,
//         borderRadius: 12,
//         gap: 8,
//     },
//     typeButtonText: {
//         fontSize: 16,
//         fontWeight: '600',
//         color: '#64748b',
//     },
//     typeButtonTextActive: {
//         color: '#fff',
//     },
//     form: {
//         padding: 20,
//         paddingTop: 0,
//     },
//     inputGroup: {
//         marginBottom: 24,
//     },
//     label: {
//         fontSize: 14,
//         fontWeight: '600',
//         color: '#1e293b',
//         marginBottom: 8,
//     },
//     input: {
//         backgroundColor: '#fff',
//         borderWidth: 1,
//         borderColor: '#e2e8f0',
//         borderRadius: 12,
//         padding: 16,
//         fontSize: 16,
//         color: '#1e293b',
//     },
//     amountInput: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         backgroundColor: '#fff',
//         borderWidth: 1,
//         borderColor: '#e2e8f0',
//         borderRadius: 12,
//         paddingHorizontal: 16,
//     },
//     currency: {
//         fontSize: 20,
//         fontWeight: '600',
//         color: '#64748b',
//         marginRight: 8,
//     },
//     inputAmount: {
//         flex: 1,
//         padding: 16,
//         paddingLeft: 0,
//         fontSize: 24,
//         fontWeight: '600',
//         color: '#1e293b',
//     },
//     categoriesScroll: {
//         marginHorizontal: -20,
//         paddingHorizontal: 20,
//     },
//     categoryItem: {
//         alignItems: 'center',
//         padding: 12,
//         borderRadius: 12,
//         borderWidth: 2,
//         marginRight: 12,
//         minWidth: 80,
//     },
//     categoryIcon: {
//         fontSize: 32,
//         marginBottom: 8,
//     },
//     categoryName: {
//         fontSize: 12,
//         fontWeight: '500',
//         color: '#1e293b',
//         textAlign: 'center',
//     },
//     dateInput: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         backgroundColor: '#fff',
//         borderWidth: 1,
//         borderColor: '#e2e8f0',
//         borderRadius: 12,
//         padding: 16,
//         gap: 12,
//     },
//     dateText: {
//         fontSize: 16,
//         color: '#1e293b',
//         fontWeight: '500',
//     },
//     hint: {
//         fontSize: 12,
//         color: '#94a3b8',
//         marginTop: 8,
//     },
//     textArea: {
//         height: 100,
//         paddingTop: 16,
//     },
//     submitButton: {
//         padding: 18,
//         borderRadius: 12,
//         alignItems: 'center',
//         marginTop: 8,
//     },
//     submitButtonDisabled: {
//         opacity: 0.6,
//     },
//     submitButtonText: {
//         color: '#fff',
//         fontSize: 16,
//         fontWeight: '600',
//     },
// });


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
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { api } from '../config/api'; // ✅ GANTI DARI supabase KE api
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const { width } = Dimensions.get('window');

export default function AddTransactionScreen({ navigation }) {
    const [type, setType] = useState('expense');
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [notes, setNotes] = useState('');
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchingCategories, setFetchingCategories] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, [type]);

    // ✅ GANTI: Fetch categories menggunakan REST API
    const fetchCategories = async () => {
        try {
            setFetchingCategories(true);

            // Fetch semua categories dari API
            const allCategories = await api.getCategories();

            // Filter berdasarkan type di frontend
            const filteredCategories = allCategories
                .filter(cat => cat.type === type)
                .sort((a, b) => a.name.localeCompare(b.name));

            setCategories(filteredCategories);

            // Auto-select kategori pertama
            if (filteredCategories.length > 0) {
                setCategoryId(filteredCategories[0].id);
            } else {
                setCategoryId('');
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            Alert.alert('Error', error.message || 'Gagal memuat kategori');
            setCategories([]);
        } finally {
            setFetchingCategories(false);
        }
    };

    const onDateChange = (event, selectedDate) => {
        const currentDate = selectedDate || date;

        // On Android, hide picker immediately after selection
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }

        setDate(currentDate);
    };

    // ✅ GANTI: Submit menggunakan REST API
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

            // Siapkan data transaksi
            const newTransaction = {
                title: title.trim(),
                amount: numAmount,
                category_id: categoryId,
                type: type,
                date: format(date, 'yyyy-MM-dd'), // Format: 2025-11-24
                notes: notes.trim() || null,
            };

            console.log('Sending transaction:', newTransaction);

            // Kirim ke API
            await api.createTransaction(newTransaction);

            // Success alert
            Alert.alert(
                'Berhasil',
                'Transaksi berhasil ditambahkan',
                [
                    {
                        text: 'OK',
                        onPress: () => navigation.goBack()
                    }
                ]
            );

        } catch (error) {
            console.error('Error creating transaction:', error);
            Alert.alert(
                'Error',
                error.message || 'Gagal menambahkan transaksi'
            );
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
                                Tidak ada kategori {type === 'income' ? 'pemasukan' : 'pengeluaran'}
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

                {/* Date Picker */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Tanggal *</Text>
                    <TouchableOpacity
                        style={styles.dateInput}
                        onPress={() => setShowDatePicker(true)}
                        disabled={loading}
                    >
                        <Ionicons name="calendar-outline" size={18} color="#64748b" />
                        <Text style={styles.dateText} numberOfLines={1}>
                            {format(date, 'dd MMMM yyyy', { locale: id })}
                        </Text>
                        <Ionicons name="chevron-down" size={16} color="#64748b" />
                    </TouchableOpacity>

                    {/* Date Picker Modal */}
                    {showDatePicker && (
                        <DateTimePicker
                            value={date}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={onDateChange}
                            maximumDate={new Date()}
                            locale="id-ID"
                        />
                    )}

                    {/* iOS: Confirm Button */}
                    {showDatePicker && Platform.OS === 'ios' && (
                        <TouchableOpacity
                            style={styles.confirmDateButton}
                            onPress={() => setShowDatePicker(false)}
                        >
                            <Text style={styles.confirmDateText}>Selesai</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Quick Date Buttons */}
                <View style={styles.quickDateButtons}>
                    <TouchableOpacity
                        style={styles.quickDateButton}
                        onPress={() => setDate(new Date())}
                        disabled={loading}
                    >
                        <Ionicons name="today-outline" size={14} color="#6366f1" />
                        <Text style={styles.quickDateButtonText}>Hari Ini</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.quickDateButton}
                        onPress={() => {
                            const yesterday = new Date();
                            yesterday.setDate(yesterday.getDate() - 1);
                            setDate(yesterday);
                        }}
                        disabled={loading}
                    >
                        <Ionicons name="arrow-back-outline" size={14} color="#6366f1" />
                        <Text style={styles.quickDateButtonText}>Kemarin</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.quickDateButton}
                        onPress={() => {
                            const lastWeek = new Date();
                            lastWeek.setDate(lastWeek.getDate() - 7);
                            setDate(lastWeek);
                        }}
                        disabled={loading}
                    >
                        <Ionicons name="time-outline" size={14} color="#6366f1" />
                        <Text style={styles.quickDateButtonText}>7 Hari Lalu</Text>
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
    confirmDateButton: {
        backgroundColor: '#6366f1',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 8,
    },
    confirmDateText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    quickDateButtons: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },
    quickDateButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        paddingVertical: 8,
        paddingHorizontal: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e0e7ff',
        gap: 4,
    },
    quickDateButtonText: {
        fontSize: 11,
        color: '#6366f1',
        fontWeight: '500',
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