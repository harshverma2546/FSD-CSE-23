
const mongoose = require("mongoose");
const Student = require("../models/Student");

// POST - Add new student
exports.createStudent = async (req, res) => {
    try {
        const { name, email, age, course } = req.body;

        const existingStudent = await Student.findOne({
            email: email?.trim().toLowerCase()
        });

        if (existingStudent) {
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        const student = await Student.create({
            name,
            email,
            age,
            course
        });

        res.status(201).json({
            message: "Student created successfully",
            student
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// GET - Get all students with optional minAge filter
exports.getAllStudents = async (req, res) => {
    try {
        const filter = {};

        if (req.query.minAge !== undefined) {
            const minAge = Number(req.query.minAge);

            if (!Number.isFinite(minAge)) {
                return res.status(400).json({
                    message: "minAge must be a valid number"
                });
            }

            filter.age = { $gte: minAge };
        }

        const students = await Student.find(filter);

        res.status(200).json({
            count: students.length,
            students
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch students",
            error: error.message
        });
    }
};

// GET - Get student by ID
exports.getStudentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json(student);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch student",
            error: error.message
        });
    }
};

// PUT - Update student details
exports.updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, age, course } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        const allowedFields = ["name", "email", "age", "course"];

        const updateData = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "Please provide details to update"
            });
        }

        if (updateData.email) {
            updateData.email = updateData.email.trim().toLowerCase();
        }

        const student = await Student.findByIdAndUpdate(
            id,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student updated successfully",
            student
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Unable to update student",
            error: error.message
        });
    }
};

// DELETE - Delete student
exports.deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        const student = await Student.findByIdAndDelete(id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully",
            student
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete student",
            error: error.message
        });
    }
};
s