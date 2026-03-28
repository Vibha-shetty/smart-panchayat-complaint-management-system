const express = require("express");
const mongoose = require("mongoose");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/city_complaints")
.then(()=>console.log("MongoDB Connected"))
.catch(err=>console.log(err));

app.use("/users",userRoutes);

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    res.json({
      message: "Login successful",
      user
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.listen(3001,()=>{
    console.log("User Service running on port 3001");
});