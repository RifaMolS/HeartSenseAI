const { patientregModel, doctorModel, labModel, loginModel, appointmentModel, notificationModel, prescriptionModel, healthRecordModel, labTestModel, inventoryModel } = require('../model/heartmodel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fetch = (...args) => import('node-fetch').then(({ default: f }) => f(...args));

exports.seedAdmin = async () => {
    console.log("Seeding admin check started...");
    try {
        const adminEmail = 'admin@gmail.com';
        const admin = await loginModel.findOne({ email: adminEmail });
        const hashedPassword = await bcrypt.hash('admin', 10);

        if (!admin) {
            console.log("Admin not found, creating new admin...");
            const newAdmin = new loginModel({
                email: adminEmail,
                password: hashedPassword,
                role: 'admin',
                regType: 'admin'
            });
            await newAdmin.save();
            console.log("Admin seeded successfully");
        } else {
            console.log("Admin found in DB. Checking if password is hashed...");
            const isHashed = admin.password.startsWith('$2b$') || admin.password.startsWith('$2a$');
            console.log("Is password hashed?", isHashed);
            console.log("Has regType?", !!admin.regType);

            if (!isHashed || !admin.regType) {
                console.log("Updating admin password and regType...");
                admin.password = hashedPassword;
                admin.regType = 'admin';
                admin.role = 'admin';
                await admin.save();
                console.log("Admin record updated with hashed password and required fields");
            } else {
                console.log("Admin already properly configured.");
            }
        }
    } catch (error) {
        console.log("Error seeding admin:", error);
    }
};

exports.register = async (req, res) => {
    console.log("Registration request body:", req.body);
    try {
        const {
            name, address, phone, gender, email, password, role,
            age, qualification, specialization, experience, labname, licenseno
        } = req.body;

        const existingUser = await loginModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        let regRecord;
        const userRole = role || 'patient';

        if (userRole === 'patient') {
            regRecord = new patientregModel({ name, address, phone, age, gender });
        } else if (userRole === 'doctor') {
            regRecord = new doctorModel({ name, address, phone, gender, qualification, specialization, experience });
        } else if (userRole === 'lab') {
            regRecord = new labModel({ name, labname, licenseno, phone, address });
        } else {
            return res.status(400).json({ message: "Invalid role" });
        }

        console.log("Saving registration record...");
        const savedReg = await regRecord.save();
        console.log("Registration record saved:", savedReg._id);

        console.log("Hashing password...");
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log("Creating login record...");
        const newLogin = new loginModel({
            email,
            password: hashedPassword,
            role: userRole,
            regid: savedReg._id,
            regType: userRole
        });

        console.log("Saving login record...");
        await newLogin.save();
        console.log("Login record saved.");
        res.status(201).json({ message: "Registration successful" });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.login = async (req, res) => {
    console.log("Login attempt for email:", req.body.email);
    try {
        const { email, password } = req.body;

        const user = await loginModel.findOne({ email }).populate('regid');
        if (!user) {
            console.log("Login failed: User not found");
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        console.log("Password match result:", isMatch);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        // Check for Admin Approval if user is a doctor or lab
        if (user.role === 'doctor' || user.role === 'lab') {
            if (user.regid && user.regid.status !== 'Approved') {
                return res.status(403).json({ message: "Account pending approval from Admin" });
            }
        }

        const token = jwt.sign({ id: user._id, role: user.role }, "secret_key", { expiresIn: "1h" });

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                name: user.regid ? user.regid.name : 'Admin'
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getDoctors = async (req, res) => {
    try {
        // Fetch login records for doctors and populate their registration details
        const doctorLogins = await loginModel.find({ role: 'doctor' }).populate('regid');

        // Transform the data for the frontend
        const results = doctorLogins
            .filter(doc => doc.regid) // Safety check: ensure regid is populated
            .map(doc => ({
                _id: doc.regid._id, // Internal ID of the registration record
                login_id: doc._id,   // Login ID used for booking
                name: doc.regid.name,
                specialization: doc.regid.specialization,
                status: doc.regid.status
            })).filter(doc => doc.status === 'Approved'); // Only show approved doctors

        res.status(200).json(results);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

// DOCTOR AVAILABILITY & NOTIFICATIONS

const generateSlots = (start, end, interval) => {
    const slots = [];
    let current = new Date(`2000-01-01T${start}`);
    const endTime = new Date(`2000-01-01T${end}`);

    while (current < endTime) {
        slots.push(current.toTimeString().slice(0, 5));
        current.setMinutes(current.getMinutes() + interval);
    }
    return slots;
};

exports.setAvailability = async (req, res) => {
    try {
        const { loginId, date, startTime, endTime } = req.body;
        const doctorLogin = await loginModel.findById(loginId).populate('regid');
        if (!doctorLogin || !doctorLogin.regid) return res.status(404).json({ message: "Doctor not found" });

        const doctor = await doctorModel.findById(doctorLogin.regid._id);

        // Generate 30-minute slots
        const newSlots = generateSlots(startTime, endTime, 30);

        let addedCount = 0;
        newSlots.forEach(time => {
            // Check if slot already exists
            const exists = doctor.availability.some(s => s.date === date && s.time === time);
            if (!exists) {
                doctor.availability.push({ date, time, isBooked: false });
                addedCount++;
            }
        });

        await doctor.save();

        res.status(200).json({ message: `${addedCount} slots added successfully`, availability: doctor.availability });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getAvailability = async (req, res) => {
    try {
        const { loginId } = req.params;
        const doctorLogin = await loginModel.findById(loginId).populate('regid');
        if (!doctorLogin || !doctorLogin.regid) return res.status(404).json({ message: "Doctor not found" });

        const doctor = await doctorModel.findById(doctorLogin.regid._id);
        // Sort availability by date and time
        const sortedAvailability = doctor.availability.sort((a, b) => {
            if (a.date === b.date) return a.time.localeCompare(b.time);
            return a.date.localeCompare(b.date);
        });
        res.status(200).json(sortedAvailability);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.deleteAvailability = async (req, res) => {
    try {
        const { loginId, slotId } = req.body;
        const doctorLogin = await loginModel.findById(loginId).populate('regid');
        if (!doctorLogin || !doctorLogin.regid) return res.status(404).json({ message: "Doctor not found" });

        const doctor = await doctorModel.findById(doctorLogin.regid._id);
        const slot = doctor.availability.id(slotId);

        if (!slot) return res.status(404).json({ message: "Slot not found" });

        if (slot.isBooked) {
            // Find the appointment and cancel it
            const appointment = await appointmentModel.findOne({
                doctor_id: loginId,
                date: slot.date,
                time: slot.time,
                status: 'Pending'
            });

            if (appointment) {
                appointment.status = 'Cancelled';
                await appointment.save();

                // Notify Patient
                const notification = new notificationModel({
                    userId: appointment.patient_id,
                    message: `Dr. ${doctor.name} has cancelled the appointment on ${slot.date} at ${slot.time}. Please reschedule.`,
                    type: 'warning'
                });
                await notification.save();
            }
        }

        // Use pull method on the subdocument array to remove the slot
        doctor.availability.pull({ _id: slotId });
        await doctor.save();

        res.status(200).json({ message: "Slot removed and patients notified if necessary." });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

// DOCTOR PROFILE MANAGEMENT
exports.getDoctorProfile = async (req, res) => {
    try {
        const { loginId } = req.params;
        const login = await loginModel.findById(loginId).populate('regid');
        if (!login) return res.status(404).json({ message: "User not found" });

        res.status(200).json({
            email: login.email,
            ...login.regid._doc
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.updateDoctorProfile = async (req, res) => {
    try {
        const { loginId, ...updateData } = req.body;
        const login = await loginModel.findById(loginId);
        if (!login) return res.status(404).json({ message: "User not found" });

        await doctorModel.findByIdAndUpdate(login.regid, updateData);
        res.status(200).json({ message: "Profile updated successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.bookAppointment = async (req, res) => {
    try {
        const { patient_id, doctor_id, date, time, reason } = req.body;

        // 1. Get the Doctor's Registration ID from the Login ID
        const doctorLogin = await loginModel.findById(doctor_id);
        if (!doctorLogin || !doctorLogin.regid) return res.status(404).json({ message: "Doctor not found" });

        // 2. Atomic Update: Find the doctor AND the specific unbooked slot, then lock it.
        // This prevents race conditions where two people book the same slot at the same time.
        const updatedDoctor = await doctorModel.findOneAndUpdate(
            {
                _id: doctorLogin.regid,
                availability: {
                    $elemMatch: { date: date, time: time, isBooked: false }
                }
            },
            {
                $set: { "availability.$.isBooked": true }
            },
            { new: true }
        );

        if (!updatedDoctor) {
            return res.status(400).json({ message: "Slot is no longer available. Please choose another." });
        }

        // 3. Create Appointment Record
        const newAppointment = new appointmentModel({
            patient_id,
            doctor_id,
            date,
            time,
            reason
        });

        await newAppointment.save();
        res.status(201).json({ message: "Appointment booked successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};


exports.getPatientAppointments = async (req, res) => {
    try {
        const { patient_id } = req.params;
        const appointments = await appointmentModel.find({ patient_id });

        const results = await Promise.all(appointments.map(async (app) => {
            const doctorLogin = await loginModel.findById(app.doctor_id).populate('regid');
            return {
                ...app._doc,
                doctorName: doctorLogin && doctorLogin.regid ? doctorLogin.regid.name : 'Unknown Doctor'
            };
        }));

        res.status(200).json(results);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getDoctorAppointments = async (req, res) => {
    try {
        const { loginId } = req.params;
        const appointments = await appointmentModel.find({ doctor_id: loginId });

        const results = await Promise.all(appointments.map(async (app) => {
            const patientLogin = await loginModel.findById(app.patient_id).populate('regid');
            return {
                ...app._doc,
                patientName: patientLogin && patientLogin.regid ? patientLogin.regid.name : 'Unknown Patient',
                patientAge: patientLogin && patientLogin.regid ? patientLogin.regid.age : 'N/A',
                patientGender: patientLogin && patientLogin.regid ? patientLogin.regid.gender : 'N/A'
            };
        }));

        res.status(200).json(results);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getNotifications = async (req, res) => {
    try {
        const { userId } = req.params;
        const notifications = await notificationModel.find({ userId }).sort({ createdAt: -1 });
        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getDoctorSlots = async (req, res) => {
    try {
        const { loginId } = req.params;
        const doctorLogin = await loginModel.findById(loginId).populate('regid');
        if (!doctorLogin) return res.status(404).json({ message: "Doctor not found" });

        const doctor = await doctorModel.findById(doctorLogin.regid._id);
        // Return only unbooked slots
        const availableSlots = doctor.availability
            .filter(slot => !slot.isBooked)
            .sort((a, b) => {
                if (a.date === b.date) return a.time.localeCompare(b.time);
                return a.date.localeCompare(b.date);
            });
        res.status(200).json(availableSlots);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { appointmentId, status } = req.body;
        const updatedAppointment = await appointmentModel.findByIdAndUpdate(
            appointmentId,
            { status },
            { new: true }
        );

        if (!updatedAppointment) return res.status(404).json({ message: "Appointment not found" });

        // Notify patient about approval or rejection
        try {
            const doctorLogin = await loginModel.findById(updatedAppointment.doctor_id).populate('regid');
            const doctorName = doctorLogin?.regid?.name || 'Your Doctor';

            let message = '';
            let type = 'info';

            if (status === 'Approved') {
                message = `Your appointment with Dr. ${doctorName} on ${updatedAppointment.date} at ${updatedAppointment.time} has been APPROVED. Please be ready — your doctor will start the consultation soon.`;
                type = 'success';
            } else if (status === 'Rejected') {
                message = `Your appointment with Dr. ${doctorName} on ${updatedAppointment.date} at ${updatedAppointment.time} was not accepted. Please book another available slot.`;
                type = 'warning';
            } else if (status === 'Completed') {
                message = `Your consultation with Dr. ${doctorName} is now complete. Please check your Prescriptions and Health Records sections for the full report.`;
                type = 'success';
            }

            if (message) {
                await new notificationModel({ userId: updatedAppointment.patient_id, message, type }).save();
            }
        } catch (notifErr) {
            console.error("Notification error (non-fatal):", notifErr.message);
        }

        res.status(200).json({ message: `Appointment ${status}`, appointment: updatedAppointment });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
};


// Admin Controllers
exports.getAllDoctors = async (req, res) => {
    try {
        const doctors = await doctorModel.find();
        res.status(200).json(doctors);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.updateDoctorStatus = async (req, res) => {
    try {
        const { id, status } = req.body;
        await doctorModel.findByIdAndUpdate(id, { status });
        res.status(200).json({ message: `Doctor status updated to ${status}` });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getAllLabs = async (req, res) => {
    try {
        const labs = await labModel.find();
        res.status(200).json(labs);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getApprovedLabs = async (req, res) => {
    try {
        const labLogins = await loginModel.find({ role: 'lab' }).populate('regid');
        const results = labLogins
            .filter(lab => lab.regid && lab.regid.status === 'Approved')
            .map(lab => ({
                _id: lab.regid._id,
                login_id: lab._id,
                name: lab.regid.name,
                labname: lab.regid.labname,
                status: lab.regid.status
            }));
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.updateLabStatus = async (req, res) => {
    try {
        const { id, status } = req.body;
        await labModel.findByIdAndUpdate(id, { status });
        res.status(200).json({ message: `Lab status updated to ${status}` });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getAllPatients = async (req, res) => {
    try {
        const patients = await patientregModel.find();
        res.status(200).json(patients);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// DOCTOR - PRESCRIPTIONS
exports.addPrescription = async (req, res) => {
    try {
        const { doctor_id, patient_id, appointment_id, medicines, instructions, date } = req.body;
        const newPrescription = new prescriptionModel({
            doctor_id, patient_id, appointment_id, medicines, instructions, date
        });
        await newPrescription.save();

        const doctorLogin = await loginModel.findById(doctor_id).populate('regid');
        const doctorName = doctorLogin && doctorLogin.regid ? doctorLogin.regid.name : 'Doctor';

        // Notify Patient
        const notification = new notificationModel({
            userId: patient_id,
            message: `Step 4 — Final Prescription: Your medical prescription and final instructions have been issued by Dr. ${doctorName}. You can now view and download them from your dashboard.`,
            type: 'success'
        });
        await notification.save();

        res.status(201).json({ message: "Prescription created successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getDoctorPrescriptions = async (req, res) => {
    try {
        const { doctor_id } = req.params;
        const prescriptions = await prescriptionModel.find({ doctor_id }).populate('patient_id');
        // Manually populate patient details from the populated login
        const results = await Promise.all(prescriptions.map(async (p) => {
            const patientLogin = await loginModel.findById(p.patient_id).populate('regid');
            return {
                ...p._doc,
                patientName: patientLogin && patientLogin.regid ? patientLogin.regid.name : 'Unknown'
            };
        }));
        res.status(200).json(results);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

// DOCTOR - HEALTH RECORDS
exports.addHealthRecord = async (req, res) => {
    try {
        const { doctor_id, patient_id, appointment_id, symptoms, diagnosis, notes, date } = req.body;
        const newRecord = new healthRecordModel({
            doctor_id, patient_id, appointment_id, symptoms, diagnosis, notes, date
        });
        await newRecord.save();

        const doctorLogin = await loginModel.findById(doctor_id).populate('regid');
        const doctorName = doctorLogin && doctorLogin.regid ? doctorLogin.regid.name : 'Doctor';

        const notification = new notificationModel({
            userId: patient_id,
            message: `Step 1 — Clinical Diagnosis: Dr. ${doctorName} has updated your health records with their initial findings. Diagnosis: ${diagnosis}`,
            type: 'info'
        });
        await notification.save();

        res.status(201).json({ message: "Health record added successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getDoctorHealthRecords = async (req, res) => {
    try {
        const { doctor_id } = req.params;
        const records = await healthRecordModel.find({ doctor_id });
        const results = await Promise.all(records.map(async (r) => {
            const patientLogin = await loginModel.findById(r.patient_id).populate('regid');
            return {
                ...r._doc,
                patientName: patientLogin && patientLogin.regid ? patientLogin.regid.name : 'Unknown'
            };
        }));
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// DOCTOR - LAB TESTS
exports.assignLabTest = async (req, res) => {
    try {
        const { doctor_id, patient_id, testName, appointment_id, lab_id } = req.body;
        const testPayload = { doctor_id, patient_id, testName, appointment_id };
        if (lab_id) testPayload.lab_id = lab_id;
        const newTest = new labTestModel(testPayload);
        await newTest.save();

        const doctorLogin = await loginModel.findById(doctor_id).populate('regid');
        const doctorName = doctorLogin && doctorLogin.regid ? doctorLogin.regid.name : 'Doctor';

        let labName = 'Lab';
        if (lab_id) {
            const lab = await labModel.findById(lab_id); // labModel stores lab details directly? Wait, let's check labModel.
            // labModel is "lab" schema.
            // But wait, the lab_id in request likely refers to the Login ID of the lab? Or the Lab Record ID?
            // In frontend, I'll probably list available labs.
            // Let's assume lab_id is the _id from labModel (the document in 'labs' collection).
            // BUT labTestSchema has `lab_id: { type: mongoose.Schema.Types.ObjectId, ref: 'login' }`.
            // The `getAllLabs` returns documents from `labModel`. These documents are NOT `login` documents.
            // The `labModel` schema has `role: 'lab'`, but it is the registration details.
            // The `login` model has `regType: 'lab'` and `regid: ref to labModel`.
            // So if I assign a lab, I should probably save the LOGIN ID of the lab so that the Lab Dashboard (which uses Login ID) can find it.
            // This is tricky.
            // When I register a lab, I create a `labModel` document AND a `loginModel` document.
            // `getAllLabs` returns `labModel` documents.
            // I need to find the corresponding `loginModel` document for the selected `labModel` document ID.

            // Let's first retrieve the lab reg record.
            const labReg = await labModel.findById(lab_id);
            if (labReg) {
                labName = labReg.labname;
                // Wait, I need the LOGIN id to save in labTest.lab_id (ref: 'login').
                const labLogin = await loginModel.findOne({ regid: lab_id });
                if (labLogin) {
                    newTest.lab_id = labLogin._id; // Update the lab_id with the login id
                    await newTest.save();

                    // Notify Lab
                    const labNotification = new notificationModel({
                        userId: labLogin._id,
                        message: `New test request: ${testName} for patient ID: ${patient_id}`,
                        type: 'info'
                    });
                    await labNotification.save();
                }
            }
        }

        let patientMessage = `Step 2 — Lab Diagnostics: Dr. ${doctorName} has requested a "${testName}" test for you at ${labName}. Please visit the lab at your earliest convenience for sample collection.`;
        if (labName === 'Lab') {
            patientMessage = `Step 2 — Lab Diagnostics: Dr. ${doctorName} has requested a "${testName}" test. Please visit your "Lab Reports" dashboard to select a preferred diagnostic laboratory.`;
        }

        const notification = new notificationModel({
            userId: patient_id,
            message: patientMessage,
            type: 'info'
        });
        await notification.save();

        res.status(201).json({ message: "Lab test assigned successfully" });
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Server Error" });
    }
};

exports.patientChooseLab = async (req, res) => {
    try {
        const { testId, lab_id, patient_id } = req.body;
        const test = await labTestModel.findById(testId);
        if (!test) return res.status(404).json({ message: "Test not found" });

        if (lab_id) {
            const labReg = await labModel.findById(lab_id);
            if (labReg) {
                const labName = labReg.labname;
                const labLogin = await loginModel.findOne({ regid: lab_id });
                if (labLogin) {
                    test.lab_id = labLogin._id;
                    await test.save();

                    // Notify Lab
                    const labNotification = new notificationModel({
                        userId: labLogin._id,
                        message: `New test request: ${test.testName} for patient ID: ${test.patient_id}`,
                        type: 'info'
                    });
                    await labNotification.save();

                    // Notify Patient
                    const patientNotification = new notificationModel({
                        userId: patient_id,
                        message: `You successfully chose ${labName} for your ${test.testName} test.`,
                        type: 'success'
                    });
                    await patientNotification.save();

                    return res.status(200).json({ message: "Lab selected successfully" });
                }
            }
        }
        res.status(400).json({ message: "Invalid Lab selection" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getDoctorLabTests = async (req, res) => {
    try {
        const { doctor_id } = req.params;
        const tests = await labTestModel.find({ doctor_id });
        const results = await Promise.all(tests.map(async (t) => {
            const patientLogin = await loginModel.findById(t.patient_id).populate('regid');
            return {
                ...t._doc,
                patientName: patientLogin && patientLogin.regid ? patientLogin.regid.name : 'Unknown'
            };
        }));
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// LAB DASHBOARD - TASKS
exports.getLabTasks = async (req, res) => {
    try {
        const { lab_id } = req.params;
        const tasks = await labTestModel.find({ lab_id }).sort({ createdAt: -1 });

        const results = await Promise.all(tasks.map(async (t) => {
            const patientLogin = await loginModel.findById(t.patient_id).populate('regid');
            const doctorLogin = await loginModel.findById(t.doctor_id).populate('regid');
            return {
                ...t._doc,
                patientName: patientLogin && patientLogin.regid ? patientLogin.regid.name : 'Unknown',
                patientAge: patientLogin && patientLogin.regid ? patientLogin.regid.age : 'Unknown',
                doctorName: doctorLogin && doctorLogin.regid ? doctorLogin.regid.name : 'Unknown',
            };
        }));
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.completeLabTask = async (req, res) => {
    try {
        const { testId, result, parameters } = req.body;
        let reportFile = null;

        if (req.files && req.files.report) {
            const file = req.files.report;
            const fileName = `report_${testId}_${Date.now()}_${file.name}`;
            const uploadPath = `./asset/reports/${fileName}`;

            const fs = require('fs');
            if (!fs.existsSync('./asset/reports')) {
                fs.mkdirSync('./asset/reports', { recursive: true });
            }

            await file.mv(uploadPath);
            reportFile = `/reports/${fileName}`;
        }

        const parsedParameters = parameters ? JSON.parse(parameters) : [];

        const updatedTest = await labTestModel.findByIdAndUpdate(testId, {
            status: 'Completed',
            result: result,
            parameters: parsedParameters,
            reportFile: reportFile,
            reportDate: new Date().toISOString().split('T')[0]
        }, { new: true });

        if (updatedTest) {
            const notification = new notificationModel({
                userId: updatedTest.patient_id,
                message: `Lab Results Ready: Your "${updatedTest.testName}" results have been submitted by the lab. Your doctor will now perform the AI Heart Disease Risk Analysis (Step 3). Stay tuned for your results.`,
                type: 'success'
            });
            await notification.save();

            // Also notify the doctor that lab results are ready
            await new notificationModel({
                userId: updatedTest.doctor_id,
                message: `Lab results for patient (Test: ${updatedTest.testName}) are now available. You can proceed with the AI Risk Analysis in the Consultation Room.`,
                type: 'info'
            }).save();
        }

        res.status(200).json({ message: "Lab Test Completed with structured report" });
    } catch (error) {
        console.error("Error completing lab task:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

// PATIENT - GETTERS
exports.getPatientPrescriptions = async (req, res) => {
    try {
        const { patient_id } = req.params;
        const prescriptions = await prescriptionModel.find({ patient_id });
        const results = await Promise.all(prescriptions.map(async (p) => {
            const doctorLogin = await loginModel.findById(p.doctor_id).populate('regid');
            return {
                ...p._doc,
                doctorName: doctorLogin && doctorLogin.regid ? doctorLogin.regid.name : 'Unknown Doctor'
            };
        }));
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getPatientHealthRecords = async (req, res) => {
    try {
        const { patient_id } = req.params;
        const records = await healthRecordModel.find({ patient_id });
        const results = await Promise.all(records.map(async (r) => {
            const doctorLogin = await loginModel.findById(r.doctor_id).populate('regid');
            return {
                ...r._doc,
                doctorName: doctorLogin && doctorLogin.regid ? doctorLogin.regid.name : 'Unknown Doctor'
            };
        }));
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getPatientLabTests = async (req, res) => {
    try {
        const { patient_id } = req.params;
        const tests = await labTestModel.find({ patient_id });
        const results = await Promise.all(tests.map(async (t) => {
            const doctorLogin = await loginModel.findById(t.doctor_id).populate('regid');
            return {
                ...t._doc,
                doctorName: doctorLogin && doctorLogin.regid ? doctorLogin.regid.name : 'Unknown Doctor'
            };
        }));
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// Lab Inventory Methods
exports.getInventory = async (req, res) => {
    try {
        const inventory = await inventoryModel.find({ lab_id: req.params.lab_id }).sort({ createdAt: -1 });
        res.status(200).json(inventory);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

exports.addInventory = async (req, res) => {
    try {
        const { lab_id, type, tag, name, category, quantity, status, dateField } = req.body;
        const newItem = new inventoryModel({ lab_id, type, tag, name, category, quantity, status, dateField });
        await newItem.save();
        res.status(201).json({ message: "Item added successfully", item: newItem });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

exports.deleteInventory = async (req, res) => {
    try {
        await inventoryModel.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Item deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

exports.updateInventoryStatus = async (req, res) => {
    try {
        const { id, status } = req.body;
        const updated = await inventoryModel.findByIdAndUpdate(id, { status }, { new: true });
        res.status(200).json({ message: "Status updated", item: updated });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

exports.getAIprediction = async (req, res) => {
    const { appointmentId } = req.params;
    console.log("AI Prediction requested for appointment:", appointmentId);

    try {
        // 1. Aggregate Patient Clinical Data
        const appointment = await appointmentModel.findById(appointmentId);
        if (!appointment) return res.status(404).json({ message: "Appointment not found" });

        // patient_id in appointment is a LOGIN ID → must populate regid for age/gender
        const patientLogin = await loginModel.findById(appointment.patient_id).populate('regid');
        if (!patientLogin || !patientLogin.regid) {
            return res.status(404).json({ message: "Patient record not found" });
        }
        const patient = patientLogin.regid; // has .age, .gender

        const labTest = await labTestModel.findOne({ appointment_id: appointmentId, status: 'Completed' });
        if (!labTest) return res.status(400).json({ message: "Lab test not completed yet. Please wait for the lab to upload results." });

        // 2. Map lab parameters to UCI Heart Disease Feature Set
        const params = {};
        (labTest.parameters || []).forEach(p => {
            // Normalise: lowercase & strip extra spaces for robust key matching
            const key = (p.name || '').toLowerCase().trim();
            params[key] = parseFloat(p.value) || 0;
        });

        console.log("Parsed lab parameters:", params);

        // UCI Feature Map — supports common clinical naming conventions
        const features = {
            age:       parseInt(patient.age)                                                || 45,
            sex:       patient.gender?.toLowerCase() === 'male'                             ?  1 : 0,
            cp:        params['chest pain type']   || params['cp']                          ||  0,
            trestbps:  params['resting blood pressure'] || params['trestbps'] || params['bp'] || 120,
            chol:      params['cholesterol']       || params['chol']                        || 200,
            fbs:       params['fasting blood sugar'] || params['fbs']                       ||  0,
            restecg:   params['resting ecg']       || params['restecg']                     ||  0,
            thalach:   params['max heart rate']    || params['thalach'] || params['heart rate'] || 150,
            exang:     params['exercise angina']   || params['exang']                       ||  0,
            oldpeak:   params['st depression']     || params['oldpeak']                     ||  0,
            slope:     params['slope']                                                      ||  1,
            ca:        params['ca']                || params['vessels'] || params['blocked vessels'] || 0,
            thal:      params['thal']              || params['thalassemia']                 ||  2
        };

        console.log("Mapped UCI ML Features:", features);

        // 3. Proxy to Flask ML Service on port 5001
        const flaskResponse = await fetch('http://localhost:5001/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ features })
        });

        const mlData = await flaskResponse.json();
        console.log("Flask ML Response:", mlData);

        if (!flaskResponse.ok) {
            return res.status(flaskResponse.status).json({ message: "ML Service Error", details: mlData });
        }

        res.status(200).json(mlData);

        // Notify patient about the AI result (fire-and-forget after response)
        try {
            const riskMessage = mlData.risk_level || mlData.prediction || 'completed';
            await new notificationModel({
                userId: appointment.patient_id,
                message: `Step 3 — AI Analysis: Your Heart Disease Risk Assessment is complete. Result: "${riskMessage}" (Risk Score: ${mlData.risk_score}%). Your doctor is now reviewing these findings before issuing your prescription.`,
                type: mlData.prediction === 'Heart Disease Risk' ? 'warning' : 'success'
            }).save();
        } catch (notifErr) {
            console.error("AI notification error (non-fatal):", notifErr.message);
        }

    } catch (error) {
        console.error("AI Prediction Error:", error);
        res.status(500).json({
            message: "AI Integration Error — ensure the ML service is running on port 5001.",
            error: error.message
        });
    }
};

// DOCTOR - START CONSULTATION (notify patient)
exports.startConsult = async (req, res) => {
    try {
        const { appointmentId } = req.body;

        const appointment = await appointmentModel.findById(appointmentId);
        if (!appointment) return res.status(404).json({ message: "Appointment not found" });

        const doctorLogin = await loginModel.findById(appointment.doctor_id).populate('regid');
        const doctorName = doctorLogin?.regid?.name || 'Your Doctor';

        // Notify the patient
        await new notificationModel({
            userId: appointment.patient_id,
            message: `Dr. ${doctorName} has STARTED your consultation! Step 1 is now in progress: your doctor is recording your symptoms and diagnosis. Please stay available for lab test instructions that may follow.`,
            type: 'info'
        }).save();

        res.status(200).json({ message: "Consultation started. Patient notified." });
    } catch (error) {
        console.error("startConsult error:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

// Get patient contact details by login ID (for Doctor's Patient Registry)
exports.getPatientContactById = async (req, res) => {
    try {
        const { patient_id } = req.params;
        const loginDoc = await loginModel.findById(patient_id).populate('regid');
        if (!loginDoc) return res.status(404).json({ message: "Patient not found" });

        const regData = loginDoc.regid;
        res.status(200).json({
            name: regData ? regData.name : 'N/A',
            phone: regData ? regData.phone : 'N/A',
            email: loginDoc.email,
            address: regData ? regData.address : 'N/A',
            age: regData ? regData.age : 'N/A',
            gender: regData ? regData.gender : 'N/A'
        });
    } catch (error) {
        console.error("getPatientContactById error:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

