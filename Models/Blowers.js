let mongoose = require("mongoose")
let Schema = mongoose.Schema

let blower = new Schema({
    full_name : {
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
        default: "blower"
    }
}, {timestamps : true})

let Blower = mongoose.model("Blowers", blower)
module.exports = Blower;
