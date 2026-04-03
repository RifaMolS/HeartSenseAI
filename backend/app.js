const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const database = require("./config/database");
var fileupload = require("express-fileupload");
var heartRouter = require('./routes/heartroutes')
var session = require("express-session")
const app = express();
const PORT = 5000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());
app.use(fileupload());
app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: true,
}))
app.use(express.static('asset'))
database().then(() => {
    const heartController = require("./controller/heartcontroller");
    heartController.seedAdmin();
});
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

console.log("Registered routes in heartRouter:");
heartRouter.stack.forEach(r => {
    if (r.route && r.route.path) {
        console.log(`- ${Object.keys(r.route.methods).join(',').toUpperCase()} /heart${r.route.path}`);
    }
});

app.use("/heart", heartRouter)

app.use((req, res) => {
    console.log(`404 at ${req.url}`);
    res.status(404).json({ message: "Route not found" });
});

// Seeding handled after DB connection

app.listen(PORT, () => {
    console.log("Server running on port " + PORT);
    console.log("Backend updated and restarted.");
});