const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");
const complaintRoutes = require("./routes/complaintRoutes");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect Database
connectDB();

// Routes
app.use("/complaints", complaintRoutes);

// Server Port
const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`Complaint Service running on port ${PORT}`);
});