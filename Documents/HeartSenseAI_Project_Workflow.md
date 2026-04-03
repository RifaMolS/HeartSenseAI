# HeartSense AI - Project Workflow Document

HeartSense AI is an advanced healthcare management system designed to monitor heart health, predict diseases using AI, and streamline the interaction between patients, doctors, and laboratories.

---

## 1. General System Architecture
The system follows a role-based access control (RBAC) model with four primary stakeholders:

*   **Patient:** End-user seeking health monitoring and consultation.
*   **Doctor:** Medical professional providing consultations and prescriptions.
*   **Laboratory (Lab):** Diagnostic center conducting tests.
*   **Admin:** System administrator managing users and data integrity.

---

## 2. User Onboarding Workflow
1.  **Registration:** Users select their role and provide necessary details. Doctors and Labs must upload professional credentials.
2.  **Approval Process:** Admin reviews Doctor and Lab applications. Profiles remain "Pending" until approved.
3.  **Authentication:** Secure login using email and hashed passwords. Users are redirected to their specific dashboards.

---

## 3. Patient Workflow (The Core Journey)
1.  **Dashboard:** View health summary and recent activity.
2.  **AI Prediction:** Users enter cardiovascular parameters (Age, Blood Pressure, Cholesterol, etc.) to get an instant AI-driven heart disease risk assessment.
3.  **Find & Book:** Search for specialized doctors and book available time slots.
4.  **Consultation:** Attend sessions and receive digital prescriptions.
5.  **Lab Tests:** View tests assigned by the doctor and find nearby labs to fulfill them.
6.  **Reports & History:** Access all past medical history, prescriptions, and lab results in one place.

---

## 4. Doctor & Lab Workflow

### For Doctors:
*   Set and manage daily availability slots.
*   View and manage patient appointments.
*   Review patient history and AI prediction results during consultation.
*   Generate digital prescriptions and request necessary lab tests.

### For Labs:
*   Receive test requests from doctors.
*   Perform diagnostic tests and upload results to the system.
*   Maintain a log of completed and pending test requests.

---

## 5. Administrative Workflow
*   **User Management:** Verify credentials and approve/reject technical user profiles.
*   **System Monitoring:** Monitor appointment volumes and system health.
*   **Data Auditing:** Ensure compliance and data accuracy across all modules.

---

## 6. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js, CSS3, React Router |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (NoSQL) |
| **AI Engine** | Machine Learning Model integration |

---

*© 2026 HeartSense AI - Prepared for Project Stakeholders*
