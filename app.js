// Task1: initiate app and run server at 3000

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(express.json());
app.use(cors());

// Serve frontend build files
app.use(express.static(path.join(__dirname, "/dist/FrontEnd")));

// Task2: create mongoDB connection
const mongoURI = "mongodb+srv://DhiyaBinoy:123456@cluster0.mongodb.net/employeeDB?retryWrites=true&w=majority"; // 🔹 Replace with your MongoDB Atlas URI

mongoose
  .connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Employee Schema
const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  position: { type: String, required: true },
  salary: { type: Number, required: true },
});

const Employee = mongoose.model("Employee", employeeSchema);


app.get("/api/employeelist", async (req, res) => {
  try {
    const employees = await Employee.find();
    res.status(200).json(employees);
  } catch (err) {
    console.error("Error fetching employees:", err);
    res.status(500).json({ message: "Server error" });
  }
});


app.get("/api/employeelist/:id", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.status(200).json(employee);
  } catch (err) {
    console.error("Error fetching employee:", err);
    res.status(500).json({ message: "Server error" });
  }
});


app.post("/api/employeelist", async (req, res) => {
  try {
    const { name, location, position, salary } = req.body;
    if (!name || !location || !position || !salary) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newEmployee = new Employee({ name, location, position, salary });
    const savedEmployee = await newEmployee.save();
    res.status(201).json(savedEmployee);
  } catch (err) {
    console.error("Error creating employee:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/employeelist/:id", async (req, res) => {
  try {
    const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);
    if (!deletedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (err) {
    console.error("Error deleting employee:", err);
    res.status(500).json({ message: "Server error" });
  }
});


app.put("/api/employeelist", async (req, res) => {
  try {
    const { _id, name, location, position, salary } = req.body;
    if (!_id) {
      return res.status(400).json({ message: "Employee ID is required" });
    }

    const updatedEmployee = await Employee.findByIdAndUpdate(
      _id,
      { name, location, position, salary },
      { new: true, runValidators: true }
    );

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json(updatedEmployee);
  } catch (err) {
    console.error("Error updating employee:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/*", function (req, res) {
  res.sendFile(path.join(__dirname + "/dist/FrontEnd/index.html"));
});

app.listen(3000, () => {
  console.log("🚀 Server running on port 3000");
});
