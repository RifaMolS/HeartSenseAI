const mongoose = require('mongoose')
function database() {
    return mongoose.connect("mongodb://localhost:27017/heartdisease")
        .then(() => {
            console.log("Database connected successfully");
        }).catch(err => {
            console.log(err)
        })
}
module.exports = database