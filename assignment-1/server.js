const express = require("express");

const app = express();
app.use(express.json());

let products = [
  { id: 1, name: "Laptop", category: "Electronics", price: 50000, quantity: 10 },
  { id: 2, name: "Phone", category: "Electronics", price: 20000, quantity: 15 }
];

// GET - All Products
app.get("/products", (req, res) => {
  res.status(200).json(products);
});

// GET - Product by ID
app.get("/products/:id", (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.status(200).json(product);
});

// POST - Add Product
app.post("/products", (req, res) => {
  const { name, category, price, quantity } = req.body;

  const product = {
    id: products.length + 1,
    name,
    category,
    price,
    quantity
  };

  products.push(product);

  res.status(201).json(product);
});

// PUT - Update Product
app.put("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  product.name = req.body.name || product.name;
  product.category = req.body.category || product.category;
  product.price = req.body.price || product.price;
  product.quantity = req.body.quantity || product.quantity;

  res.status(200).json(product);
});

// DELETE - Delete Product
app.delete("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  products.splice(index, 1);

  res.status(200).json({ message: "Product deleted successfully" });
});

// GET - Products by Category
app.get("/products/category/:category", (req, res) => {
  const category = req.params.category;

  const result = products.filter(
    p => p.category.toLowerCase() === category.toLowerCase()
  );

  if (result.length === 0) {
    return res.status(404).json({ message: "Category not found" });
  }

  res.status(200).json(result);
});

// Start Server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});