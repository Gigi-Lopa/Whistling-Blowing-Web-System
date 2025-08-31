let Blower = require("../Models/Blowers")
let Keys = require("../Models/Keys")

async function isEmail(req, res, next){
    let mail_ =await Blower.findOne({
        email : req.body.blower.email
    })
    console.log(mail_)
    if(mail_ === null){
        next()
    }
    else{
        res.status(498).json({
            status: "bad",
            message: "Email in use",
            email : true
        })
    }
}

async function isAuth(req, res, next){
    let key_ = await Keys.findOne({
        API_KEY : req.body.auth.key
    })
    if(key_ != null){
        next()
    }
    else{
        res.status(400).json({
            code: 400,
            status: "err",
            isAccount : false,
            message : "Invalid Auth code"
        })
    }
}

let Middleware  = {
    isEmail,
    isAuth
}

module.exports = Middleware;