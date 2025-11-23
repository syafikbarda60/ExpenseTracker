import { supabase } from "../config/supabaseClient.js";

export const CategoryModel = {
    async getAll() {
        const { data, error } = await supabase
            .from("categories")
            .select("*")
            .order("name");

        if (error) throw error;
        return data;
    },

    async getById(id) {
        const { data, error } = await supabase
            .from("categories")
            .select("*")
            .eq("id", id)
            .single();

        if (error) throw error;
        return data;
    },

    async getByType(type) {
        const { data, error } = await supabase
            .from("categories")
            .select("*")
            .eq("type", type)
            .order("name");

        if (error) throw error;
        return data;
    },

    async create(category) {
        const { data, error } = await supabase
            .from("categories")
            .insert([category])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async update(id, category) {
        const { data, error } = await supabase
            .from("categories")
            .update(category)
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async remove(id) {
        const { error } = await supabase
            .from("categories")
            .delete()
            .eq("id", id);

        if (error) throw error;
        return { message: "Category deleted successfully" };
    }
};