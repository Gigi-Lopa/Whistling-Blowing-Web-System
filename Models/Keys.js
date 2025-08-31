let mongoose = require("mongoose")
let Schema = mongoose.Schema

let keys = new Schema({
    created_by : {
        type : String,
        required : true
    },
    API_KEY: {
        type: String,
        requird : true
    },
    role: {
        type: String,
        required : true
    }
}, {timestamps : true})

let Keys  = mongoose.model("keys", keys)
module.exports = Keys