const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");   // <-- ADD THIS
const app = express();

app.use(cors());                // <-- ALLOW ALL FRONTEND REQUESTS
app.use(express.json());

const PORT = 3000;
const DB_NAME = "ClinicDB";
const COLLECTION_NAME = "300410525-varun";
const MONGO_URI = "mongodb+srv://varundhand77_db_user:VZp5PZK61ipQgPvS@cluster0.mu1n0zw.mongodb.net/?appName=Cluster0&retryWrites=true&w=majority";

mongoose.connect(MONGO_URI, {
    dbName: DB_NAME,
})
.then(() => console.log(`Connected to MongoDB Database: ${DB_NAME}`))
.catch((err) => console.error("Could not connect to MongoDB:", err));

const clinicSchema = new mongoose.Schema({
    patientName: { type: String, required: true },
    doctorAssigned: { type: String, required: true },
    diagnosis: { type: String },
});

const Clinic = mongoose.model(COLLECTION_NAME, clinicSchema);

app.get("/api/v1/patient", async (req, res) => {
    try {
        const patients = await Clinic.find();
        res.json(patients);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get("/api/v1/patient/:id", async (req, res) => {
    try {
        const patient = await Clinic.findById(req.params.id);
        if (!patient) return res.status(404).json({ message: "Patient Not Found" });
        res.json(patient);
    } catch (err) {
        if (err.kind === 'ObjectId') {
             return res.status(400).json({ message: "Invalid ID format" });
        }
        res.status(500).json({ message: err.message });
    }
});

app.post("/api/v1/patient", async (req, res) => {
    try {
        const newPatient = new Clinic({
            patientName: req.body.patientName,
            doctorAssigned: req.body.doctorAssigned,
            diagnosis: req.body.diagnosis,
        });
        const savedPatient = await newPatient.save();
        res.status(201).json(savedPatient);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.put("/api/v1/patient/:id", async (req, res) => {
    try {
        const updatedPatient = await Clinic.findByIdAndUpdate(
            req.params.id,
            {
                patientName: req.body.patientName,
                doctorAssigned: req.body.doctorAssigned,
                diagnosis: req.body.diagnosis,
            },
            { new: true, runValidators: true }
        );

        if (!updatedPatient) return res.status(404).json({ message: "Patient Not Found" });
        res.json(updatedPatient);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.delete("/api/v1/patient/:id", async (req, res) => {
    try {
        const deletedPatient = await Clinic.findByIdAndDelete(req.params.id);
        if (!deletedPatient) return res.status(404).json({ message: "Patient Not Found" });
        res.json({ message: "Patient deleted successfully!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});