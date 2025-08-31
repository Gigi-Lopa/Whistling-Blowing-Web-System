let mongoose = require("mongoose")
let Schema = mongoose.Schema

let report = new Schema({
    code : {
        type: String,
        required:  true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required:  true
    },
    created_by : {
        type : String,
        required : true
    },
    departments:{
        type :  String,
        required: true
    },
    category:{
        type: String,
        required: true
    },
    location:{
        type: String, 
        required: true
    },
    incidentTime:{
        type: String, 
        required: true
    },
    incidentDate:{
        type: String, 
        required: true
    },
    status :{
        type: String,
        required : true,
        default : "pending"
    },
    attachments : {
        type : Array,
    },
    isAnon:{
        type : Boolean,
        required : true
    },
    full_name : {
        type: String,
        required : true
    },
    comments : {
        type:  Array,
    },
    attachment_type : {
        type: String,
        required: true
    }
}, {timestamps : true})

let Report  = mongoose.model("reports", report)
module.exports = Report