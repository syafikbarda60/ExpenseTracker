import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import transactionRoutes from "./routes/transactionRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/transactions", transactionRoutes);
app.use("/api/categories", categoryRoutes);

// Root endpoint
app.get("/", (req, res) => {
    res.json({
        message: "Expense Tracker API",
        version: "1.0.0",
        endpoints: {
            transactions: "/api/transactions",
            categories: "/api/categories"
        }
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});