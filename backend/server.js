const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected Successfully!"))
    .catch((error) => console.log("MongoDB Error:", error));

// Booking Schema
const bookingSchema = new mongoose.Schema({
    name: String,
    email: String,
    phone: String,
    destination: String,
    date: String,
    travellers: Number,
    specialRequests: String
});

const Booking = mongoose.model("Booking", bookingSchema);

// Home Route
app.get("/", (req, res) => {
    res.send("TripMate Backend is Running!");
});

// Save Booking
app.post("/api/bookings", async (req, res) => {
    try {
        const booking = new Booking(req.body);
        await booking.save();

        res.status(201).json({
            message: "Booking saved successfully!",
            booking: booking
        });

    } catch (error) {
        res.status(500).json({
            message: "Booking failed",
            error: error.message
        });
    }
});

// Get All Bookings
app.get("/api/bookings", async (req, res) => {
    try {
        const bookings = await Booking.find();
        res.json(bookings);

    } catch (error) {
        res.status(500).json({
            message: "Could not fetch bookings"
        });
    }
});

// Start Server
app.listen(process.env.PORT || 5000, () => {
    console.log("TripMate server running on port 5000");
});
