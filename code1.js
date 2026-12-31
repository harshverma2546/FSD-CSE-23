const express = require("express");
const app = express();

app.use(express.json());

// Existing students data
let students = [
    { id: 1, name: "Rahul", branch: "CSE" },
    { id: 2, name: "Ravi", branch: "IT" },
    { id: 3, name: "Amit", branch: "ECE" }
];

app.get("/", (req, res) => {
    res.send("API is running");
});

// GET Operation - Display all students
app.get("/students", (req, res) => {
    res.json(students);
});

app.post("/students", (req, res) => {
    const newStudent = req.body;
    students.push(newStudent);
    res.status(201).json(newStudent);
});
