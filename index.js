const {check, validationResult, body } =  require("express-validator")
const exphbs = require('express-handlebars');
const body_parser = require("body-parser")
const mongoose =  require("mongoose")
const express = require("express")
const multer = require("multer")
const path = require("path")
let cors = require('cors');
const Middleware = require("./Utils/middleswares");
let utils = require("./Utils/utils");
const Utils = require("./Utils/utils");
let app = express()
let Handlebars = require("handlebars")

app.engine('.hbs', exphbs.engine({ extname: '.hbs', defaultLayout: null, layoutsDir: 'views/',}));
app.set('view engine', 'hbs');

const urlenCoded = body_parser.urlencoded({extended: true})
app.use(body_parser.json());

app.use(express.static('static')); 
app.use(express.static('uploads'));
express.static.mime.define({
    'audio/ogg': ['ogg']
  });

app.use("/css",express.static(__dirname+"static/css"))
app.use("/js",express.static(__dirname+"static/js"))
app.use("/fonts",express.static(__dirname+"static/fonts"))
app.use('/uploads', express.static(__dirname+'uploads/'))


const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); 
    },
    filename: function (req, file, cb) {
        cb(null, `${file.originalname}`);
    },
});

const multi_storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); 
    },
    filename: function (req, file, cb) {
        cb(null, `${req.body.filecode}_${file.originalname}`);
    },
});


const upload = multer({ storage: storage });
const multi_upload =  multer({storage : multi_storage})

Handlebars.registerHelper('equal', function (a, b){
    if(a === b ){
        return true
    }
    else{
        return false
    }
});

mongoose.connect("mongodb://127.0.0.1:27017/whistleblower_platform")
.then(()=>{
    app.listen(3000, ()=>{console.log("App running on http://localhost:3000")})
})

app.get("/", (request, response)=>{
    response.render("index", {
        "Message": "Hello world"
    })
})

// CLIENT VIEWS
app.get("/c/login", (req, res)=>{
    res.render("client/login")
})
app.get("/c/signin", (req, res)=>{
    res.render("client/create")
})
app.get("/c/dashboard", async(req, res)=>{
    let id = req.query.id
    let whistlerDashboard =  await utils.whistlerDashboard(id)
    res.render("client/dashboard", whistlerDashboard)
})
app.get("/c/reports", (req,res)=>{
    let id =  req.query.id
    res.render("client/reports", {
        id: id
    })
})
app.get("/c/view", async (req, res)=>{
    let code = req.query.code
    let report = await utils.getReport(code);
    
    res.render("client/report", {
        isError :  report.isError,
        report : report.reportFile,
        id :  req.query.id
    })    
})
app.post("/c/create", urlenCoded, Middleware.isEmail, async(req, res)=>{
    let blower = req.body.blower    
    let user =  await utils.addBlower(blower)
    if (user.isError){
        res.status(500).json({
            code : 500,
            status : "err",
            message: "Error occured creating account"
        })
    }
    else{
        res.status(200).json({
            code : 200,
            status : "ok",
            message: "Account created successfully",
            _id: user._id,
            key : user.key,
            name : user.name
        })   
    }
})
app.post("/c/login", urlenCoded, async(req, res)=>{
    let credentials = req.body.credentials
    let isAccount = await utils.blowerLogin(credentials)

    if(isAccount.isError){
        res.status(500).json({
            code : 500,
            status : "err",
            message: "Error occured signing in account"
        })
    }
    else if (isAccount.isAccount == false){
        res.status(200).json({
            code : 200,
            status :"invalid",
            message: "Log in unsuccessfully"
        })          
    }
    else if (!isAccount.isError && isAccount.isAccount){
        res.status(200).json({
            code : 200,
            status : "ok",
            message: "Log in successfully",
            _id:  isAccount._id,
            name : isAccount.name,
            key : isAccount.key
        })   
    }
})
app.post("/u/report", urlenCoded, Middleware.isAuth, async(req, res)=>{
    let report = req.body.report

    let isSaved = await Utils.saveReport(report)
    if(isSaved.isReport){
        res.status(200).json({
            status : "ok",
            message : "Report saved Successfully"
        })
    }else{
        res.status(500).json({
            status : "bad",
            message : "Report not saved."
        })
    }
})
app.post("/c/g/reports", Middleware.isAuth, async(req, res)=>{
    let PAGE = parseInt(req.body.page.page)
    let LIMIT = 10
    let startIndex = (PAGE - 1) * LIMIT;
    let endIndex = LIMIT + startIndex;

    let reports = await utils.clientGetReports(req.body.client.id, startIndex, endIndex)
    if (reports.isError){
        res.status(500).json({
            status : "bad",
            message : "An error occured."
        })
    }
    else{
        res.status(200).json({
            status : "ok",
            message : "All reports pulled.",
            reports : reports.reports
        })
    }
})
app.post("/d/report", Middleware.isAuth, async(req, res)=>{
    let code  = req.body.report.code

    let isDeleted = await utils.deleteReport(code)
    if(isDeleted.isError){
        res.status(500).json({
            status : "bad",
            isDeleted : false,
            message : "An error occured."
        })
    }else{
        res.status(200).json({
            status : "ok",
            message : "Report Deleted",
            isDeleted : true
        })
    }
})
app.post("/u/file",upload.single("file"), (req, res)=>{
    res.status(200).json({
        status : "ok",
        "Message" : "File saved successfully"
    })
})
app.post("/u/files", multi_upload.array("files"), (req, res)=>{
    res.status(200).json({
        status : "ok",
        "Message" : "File saved successfully"
    })
})
app.get('/stream/:file', (req, res) => {
    const file = req.params.file;
    const filePath = path.join(__dirname, 'uploads', file);

    res.sendFile(filePath);
});

// ADMIN VIEWS
app.get("/a/signup", (req, res)=>{
    res.render("admin/login")
})
app.get("/a/dashboard", async (req, res)=>{
    let dashboardInformation = await utils.adminDashboard();
    res.render("admin/dashboard", dashboardInformation);
})
app.get("/a/reports", (req, res)=>{
    res.render("admin/reports")
})
app.get("/a/clients", (req, res)=>{
    res.render("admin/clients")
})
app.get("/a/view", async (req, res)=>{
    let code = req.query.code
    let report = await utils.getReport(code);

    res.render("admin/report", {
        isError :  report.isError,
        report : report.reportFile
    })    
})
app.post("/a/create", urlenCoded, async(req, res)=>{
    let admin = req.body.admin
    let isAdmin = await utils.createAdmin(admin);

    if(isAdmin.isError){
        res.status(500).json({
            status: "bad",
            message : "An internal error occured"
        })
    }
    else{
        res.status(200).json({
            status: "ok",
            message : "Success",
            _id:  isAdmin._id,
            name : isAdmin.name,
            key : isAdmin.key
        })      
    }
})
app.post("/a/login", urlenCoded, async(req, res)=>{
    let credentials = req.body.credentials
    let isAccount = await utils.adminLogin(credentials)

    if(isAccount.isError){
        res.status(500).json({
            code : 500,
            status : "err",
            message: "Error occured signing in account"
        })
    }
    else if (isAccount.isAccount == false){
        res.status(200).json({
            code : 200,
            status :"invalid",
            message: "Log in unsuccessfully"
        })          
    }
    else if (!isAccount.isError && isAccount.isAccount){
        res.status(200).json({
            code : 200,
            status : "ok",
            message: "Log in successfully",
            _id:  isAccount._id,
            name : isAccount.name,
            key : isAccount.key
        })   
    }
})
app.post("/a/g/reports", Middleware.isAuth, async(req, res)=>{
    let PAGE = parseInt(req.body.page.page)
    let LIMIT = 10
    let startIndex = (PAGE - 1) * LIMIT;
    let endIndex = LIMIT + startIndex;

    let reports = await utils.adminGetReports(startIndex, endIndex)
    if (reports.isError){
        res.status(500).json({
            status : "bad",
            message : "An error occured."
        })
    }
    else{
        res.status(200).json({
            status : "ok",
            message : "All reports pulled.",
            reports : reports.reports
        })
    }
})
app.post("/c/status", Middleware.isAuth, async(req,res )=>{
    let report = req.body.report;

    let isStatusChanged = await utils.changeStatus(report.status, report.code);
    if (isStatusChanged.isError){
        res.status(500).json({
            status : "bad",
            "Message" : "Status not changed"
        })
    }
    else{
        res.status(200).json({
            status : "ok",
            "Message" : "Status changed successfully"
        })
    }
})
app.post("/a/s/comment", Middleware.isAuth, async(req, res)=>{
    let comment = req.body.report;
    let code  = req.body.report.code;

    let isSaved = await utils.saveComment(comment, code);
    if(isSaved.isError){
        res.status(500).json({
            status : "bad",
            "Message" : "comment not changed"
        })        
    }
    else{
        res.status(200).json({
            status : "ok",
            "Message" : "Comment saved"
        })
    }
})
app.get("/search", async(req, res)=>{
    let value = req.query.s

    let isSearch = await utils.searchReport(value);

    if(isSearch.isError){
        res.status(500).json({
            status : "bad",
            "Message" : "An error occured"
        })        
    }else{
        res.status(200).json({
            status : "ok",
            "Message" : "Returned Results",
            results : isSearch.results
        })        
    }
})