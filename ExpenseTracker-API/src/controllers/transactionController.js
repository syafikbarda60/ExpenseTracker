import { TransactionModel } from "../models/transactionModel.js";

export const TransactionController = {
    async getAll(req, res) {
        try {
            const transactions = await TransactionModel.getAll();
            res.json(transactions);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    },

    async getById(req, res) {
        try {
            const { id } = req.params;
            const transaction = await TransactionModel.getById(id);
            res.json(transaction);
        } catch (err) {
            res.status(404).json({ error: err.message });
        }
    },

    async create(req, res) {
        try {
            const transaction = await TransactionModel.create(req.body);
            res.status(201).json(transaction);
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    },

    async update(req, res) {
        try {
            const { id } = req.params;
            const transaction = await TransactionModel.update(id, req.body);
            res.json(transaction);
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    },

    async remove(req, res) {
        try {
            const { id } = req.params;
            const result = await TransactionModel.remove(id);
            res.json(result);
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    },

    async getByType(req, res) {
        try {
            const { type } = req.params;
            const transactions = await TransactionModel.getByType(type);
            res.json(transactions);
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    },

    async getStatistics(req, res) {
        try {
            const stats = await TransactionModel.getStatistics();
            res.json(stats);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
};