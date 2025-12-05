// import { createClient } from '@supabase/supabase-js';

// // Ganti dengan URL dan Key dari Supabase Dashboard Anda
// const SUPABASE_URL = 'https://hazvzlnfnbgmrqxmdakt.supabase.co';
// const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhhenZ6bG5mbmJnbXJxeG1kYWt0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MTI4ODgsImV4cCI6MjA3OTM4ODg4OH0.JWaNu89Z0GeuCL7626tyW5pGxu1yNUs7Uh5BC6y2aPs';

// export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const API_URL = 'https://expensetracker-r25mwulia-syafikbarda60s-projects.vercel.app/api';

export const api = {
    // Transactions
    async getTransactions() {
        try {
            console.log('🔄 Fetching transactions...');
            const response = await fetch(`${API_URL}/transactions`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('✅ Transactions response:', data);

            // Validasi: pastikan data adalah array
            if (!Array.isArray(data)) {
                console.warn('⚠️ Response is not an array:', typeof data);
                return [];
            }

            return data;
        } catch (error) {
            console.error('❌ getTransactions error:', error.message);
            throw error;
        }
    },

    async getTransactionById(id) {
        try {
            const response = await fetch(`${API_URL}/transactions/${id}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return response.json();
        } catch (error) {
            console.error('❌ getTransactionById error:', error);
            throw error;
        }
    },

    async createTransaction(data) {
        try {
            const response = await fetch(`${API_URL}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return response.json();
        } catch (error) {
            console.error('❌ createTransaction error:', error);
            throw error;
        }
    },

    async updateTransaction(id, data) {
        try {
            const response = await fetch(`${API_URL}/transactions/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return response.json();
        } catch (error) {
            console.error('❌ updateTransaction error:', error);
            throw error;
        }
    },

    async deleteTransaction(id) {
        try {
            const response = await fetch(`${API_URL}/transactions/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return response.json();
        } catch (error) {
            console.error('❌ deleteTransaction error:', error);
            throw error;
        }
    },

    // Categories
    async getCategories() {
        try {
            console.log('🔄 Fetching categories...');
            const response = await fetch(`${API_URL}/categories`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            console.log('✅ Categories response:', data);
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error('❌ getCategories error:', error);
            throw error;
        }
    },

    async getCategoriesByType(type) {
        try {
            console.log(`🔄 Fetching categories for type: ${type}`);
            const response = await fetch(`${API_URL}/categories/type/${type}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            console.log(`✅ Categories (${type}) response:`, data);
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error('❌ getCategoriesByType error:', error);
            throw error;
        }
    },

    // Statistics
    async getStatistics() {
        try {
            console.log('🔄 Fetching statistics...');
            const response = await fetch(`${API_URL}/transactions/statistics`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            console.log('✅ Statistics response:', data);
            return data;
        } catch (error) {
            console.error('❌ getStatistics error:', error);
            throw error;
        }
    }
};



// const API_URL = 'https://expensetracker-r25mwulia-syafikbarda60s-projects.vercel.app/api';

// export const api = {
//     // Transactions
//     async getTransactions() {
//         const response = await fetch(`${API_URL}/transactions`);
//         if (!response.ok) throw new Error('Failed to fetch transactions');
//         return response.json();
//     },

//     async getTransactionById(id) {
//         const response = await fetch(`${API_URL}/transactions/${id}`);
//         if (!response.ok) throw new Error('Failed to fetch transaction');
//         return response.json();
//     },

//     async createTransaction(data) {
//         const response = await fetch(`${API_URL}/transactions`, {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(data)
//         });
//         if (!response.ok) throw new Error('Failed to create transaction');
//         return response.json();
//     },

//     async deleteTransaction(id) {
//         const response = await fetch(`${API_URL}/transactions/${id}`, {
//             method: 'DELETE'
//         });
//         if (!response.ok) throw new Error('Failed to delete transaction');
//         return response.json();
//     },

//     // Categories
//     async getCategories() {
//         const response = await fetch(`${API_URL}/categories`);
//         if (!response.ok) throw new Error('Failed to fetch categories');
//         return response.json();
//     },

//     async getCategoriesByType(type) {
//         const response = await fetch(`${API_URL}/categories/type/${type}`);
//         if (!response.ok) throw new Error('Failed to fetch categories');
//         return response.json();
//     },

//     // Statistics
//     async getStatistics() {
//         const response = await fetch(`${API_URL}/transactions/statistics`);
//         if (!response.ok) throw new Error('Failed to fetch statistics');
//         return response.json();
//     }
// };
