import { supabase } from "../config/supabaseClient.js";

export const TransactionModel = {
    async getAll() {
        const { data, error } = await supabase
            .from("transactions")
            .select(`
        *,
        categories (id, name, icon, color, type)
      `)
            .order("date", { ascending: false });

        if (error) throw error;
        return data;
    },

    async getById(id) {
        const { data, error } = await supabase
            .from("transactions")
            .select(`
        *,
        categories (id, name, icon, color, type)
      `)
            .eq("id", id)
            .single();

        if (error) throw error;
        return data;
    },

    async create(transaction) {
        const { data, error } = await supabase
            .from("transactions")
            .insert([transaction])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async update(id, transaction) {
        const { data, error } = await supabase
            .from("transactions")
            .update(transaction)
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async remove(id) {
        const { error } = await supabase
            .from("transactions")
            .delete()
            .eq("id", id);

        if (error) throw error;
        return { message: "Transaction deleted successfully" };
    },

    async getByType(type) {
        const { data, error } = await supabase
            .from("transactions")
            .select(`
        *,
        categories (id, name, icon, color, type)
      `)
            .eq("type", type)
            .order("date", { ascending: false });

        if (error) throw error;
        return data;
    },

    async getStatistics() {
        const { data, error } = await supabase
            .from("transactions")
            .select("amount, type");

        if (error) throw error;

        const income = data
            .filter(t => t.type === "income")
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);

        const expense = data
            .filter(t => t.type === "expense")
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);

        return {
            income,
            expense,
            balance: income - expense,
            total_transactions: data.length
        };
    }
};