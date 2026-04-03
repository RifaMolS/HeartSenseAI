const mongoose = require('mongoose');

const loginSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    regid: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "regType"
    },
    role: {
        type: String,
        enum: ['patient', 'doctor', 'admin', 'lab'],
        required: true
    },
    regType: {
        type: String,
        enum: ['admin', 'patient', 'doctor', 'lab'],
        required: true
    }
}, { timestamps: true });
const loginModel = mongoose.model('login', loginSchema);

const patientregSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    phone: {
        type: Number,
        required: true
    },
    age: {
        type: Number,
        required: true
    },
    gender: {
        type: String,
        required: true
    },
    role: {
        type: String,
        default: 'patient'
    }
}, { timestamps: true });
const patientregModel = mongoose.model('patient', patientregSchema);

const doctorregSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    phone: {
        type: Number,
        required: true
    },
    gender: {
        type: String,
        required: true
    },
    qualification: {
        type: String,
        required: true
    },
    specialization: {
        type: String,
        required: true
    },
    experience: {
        type: String,
        required: true
    },
    role: {
        type: String,
        default: 'doctor'
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    },
    availability: [{
        date: { type: String, required: true },
        time: { type: String, required: true },
        isBooked: { type: Boolean, default: false }
    }]
}, { timestamps: true });
const doctorModel = mongoose.model("doctor", doctorregSchema)

const labregSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    labname: {
        type: String,
        required: true
    },
    licenseno: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    role: {
        type: String,
        default: 'lab'
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    }
}, { timestamps: true })

const labModel = mongoose.model("lab", labregSchema)

const appointmentSchema = new mongoose.Schema({
    patient_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login', required: true },
    doctor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login', required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, default: 'Pending' }, // Pending, Approved, Rejected, Completed, Cancelled
    reason: { type: String },
    createdAt: { type: Date, default: Date.now }
});
const appointmentModel = mongoose.model('appointment', appointmentSchema);

const notificationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'login', required: true },
    message: { type: String, required: true },
    type: { type: String, default: 'info' }, // info, warning, error
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});
const notificationModel = mongoose.model('notification', notificationSchema);

const prescriptionSchema = new mongoose.Schema({
    doctor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login', required: true },
    patient_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login', required: true },
    appointment_id: { type: mongoose.Schema.Types.ObjectId, ref: 'appointment' },
    medicines: [{
        name: String,
        dosage: String,
        frequency: String,
        duration: String
    }],
    instructions: String,
    date: { type: String, required: true }
}, { timestamps: true });
const prescriptionModel = mongoose.model('prescription', prescriptionSchema);

const healthRecordSchema = new mongoose.Schema({
    patient_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login', required: true },
    doctor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login', required: true },
    appointment_id: { type: mongoose.Schema.Types.ObjectId, ref: 'appointment' },
    symptoms: { type: String, required: true },
    diagnosis: { type: String, required: true },
    notes: String,
    date: { type: String, required: true }
}, { timestamps: true });
const healthRecordModel = mongoose.model('healthRecord', healthRecordSchema);

const labTestSchema = new mongoose.Schema({
    patient_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login', required: true },
    doctor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login', required: true },
    testName: { type: String, required: true },
    appointment_id: { type: mongoose.Schema.Types.ObjectId, ref: 'appointment' },
    lab_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login' },
    status: { type: String, enum: ['Pending', 'Completed'], default: 'Pending' },
    result: String,
    parameters: [{
        name: String,
        value: String,
        unit: String
    }],
    reportFile: String,
    reportDate: String
}, { timestamps: true });
const labTestModel = mongoose.model('labTest', labTestSchema);

const inventorySchema = new mongoose.Schema({
    lab_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login', required: true },
    type: { type: String, enum: ['reagent', 'equipment'], required: true },
    tag: { type: String, required: true }, 
    name: { type: String, required: true },
    category: { type: String }, 
    quantity: { type: String }, 
    status: { type: String, required: true },
    dateField: { type: String } 
}, { timestamps: true });
const inventoryModel = mongoose.model('inventory', inventorySchema);

module.exports = { patientregModel, doctorModel, labModel, loginModel, appointmentModel, notificationModel, prescriptionModel, healthRecordModel, labTestModel, inventoryModel };
