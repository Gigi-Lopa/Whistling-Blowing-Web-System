let mongoose = require("mongoose")
let Schema = mongoose.Schema

let admin = new Schema({
    username : {
        type: String,
        required : true
    },
    email: {
        type : String,
        required: true
    },
    password: {
        type: String,
        required:  true
    },
    role:{
        type: String,
        default: "admin"
    }
}, {timestamps : true})

let Admin = mongoose.model("Admin", admin)
module.exports = Admin;
