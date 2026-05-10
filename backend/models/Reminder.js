const mongoose = require("mongoose");
const { Schema } = mongoose;

const reminderSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    medicineName: {
        type: String,
        required: true
    },
    dosage: {
        type: String,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    notes: {
        type: String,
        default: ""
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastSentDate: {
        type: Date,
        default: null
    }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model("Reminder", reminderSchema);
