const express  = require("express");
const mongoose = require("mongoose");
const path     = require("path");

const app  = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB")
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch((err) => console.error("❌ MongoDB connection error:", err));

// Schema & Model
const productSchema = new mongoose.Schema({
    productName: { type: String, required: true },
    quantity:    { type: Number, required: true },
    price:       { type: Number, required: true },
    createdAt:   { type: Date, default: Date.now }
});

const Product = mongoose.model("Product", productSchema);

// Serve HTML
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// GET all products
app.get("/products", async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch products." });
    }
});

// ADD a product
app.post("/products", async (req, res) => {
    try {
        console.log("POST /products body:", req.body);
        const { productName, quantity, price } = req.body;

        if (!productName || quantity === undefined || quantity === "" || price === undefined || price === "") {
            return res.status(400).json({ message: "All fields are required." });
        }

        const product = new Product({
            productName: productName.trim(),
            quantity: Number(quantity),
            price: Number(price)
        });

        await product.save();
        console.log("✅ Product saved:", product);
        res.json({ message: "Product added successfully!", product });
    } catch (err) {
        console.error("❌ Error saving product:", err);
        res.status(500).json({ message: "Failed to add product." });
    }
});

// UPDATE a product
app.put("/products/:id", async (req, res) => {
    try {
        const { productName, quantity, price } = req.body;
        const updated = await Product.findByIdAndUpdate(
            req.params.id,
            { productName, quantity: Number(quantity), price: Number(price) },
            { new: true }
        );
        if (!updated) return res.status(404).json({ message: "Product not found." });
        res.json({ message: "Product updated successfully!", product: updated });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to update product." });
    }
});

// DELETE a product
app.delete("/products/:id", async (req, res) => {
    try {
        const deleted = await Product.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "Product not found." });
        res.json({ message: "Product deleted successfully!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to delete product." });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});