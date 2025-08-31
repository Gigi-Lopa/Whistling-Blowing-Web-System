let Blower = require("../Models/Blowers")
const bcrypt = require('bcrypt');
const Keys = require("../Models/Keys");
const Report = require("../Models/Reports");
let fs = require("fs");
const Admin = require("../Models/Admin");
let dateFNS = require("date-fns")

async function genCode(length = 5){
    const characters ='ABCDEFGHIJKLMNOPQRSTUVXWYZ1234567890';
    let result = '';
    const charactersLength = characters.length;
    for ( let i = 0; i < length; i++ ) { 
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result
}
async function hashString(string_) {
    try {
      const salt = await bcrypt.genSalt(10);
      const string = await bcrypt.hash(string_, salt);
      return string;
    } catch (error) {
      console.error(error);
    }
}
async function createAdmin(user){
    return new Promise(async (resolve, reject) => {
        let pass_ = await hashString(user.password)

        let admin = new Admin({
            username: user.username,
            email : user.email,
            password :  pass_
        })
    
        admin.save()
        .then(async(admin_)=>{
            let key = await genCode(length = 16)
            let new_key = new Keys({
                created_by : admin_._id,
                API_KEY : key,
                role : "admin"
            })
            new_key.save();
            resolve({
                name : admin.username,
                key : key,
                _id: admin_._id, 
                isError: false
            })
        })     
        .catch(err=>{
            console.log(err)
            resolve({
                isError: true
            })
        })
    })   
}
async function comparePasswords(plainPassword, hashedPassword) {
    try {
      const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
      return isMatch;
    } catch (error) {
        return false
    }
}
async function addBlower(user){
    return new Promise(async (resolve, reject) => {
        let pass_ = await hashString(user.password)
        console.log(pass_)

        let blower = new Blower({
            full_name: user.full_name,
            email : user.email,
            password :  pass_
        })
    
        blower.save()
        .then(async(user_)=>{
            let key = await genCode(length = 16)
            let new_key = new Keys({
                created_by : user_._id,
                API_KEY : key,
                role : "blower"
            })
            new_key.save();
            resolve({
                name : user.full_name,
                key : key,
                _id: user_._id, 
                isError: false
            })
        })     
        .catch(err=>{
            console.log(err)
            resolve({
                isError: true
            })
        })
    })
}
async function blowerLogin(credentials){
    return new Promise(async (resolve, reject) => {
        let account = await Blower.findOne({
            email: credentials.email
        })
        
        if(account !=null){
            let isPassword =  await comparePasswords(credentials.password, account.password)
            let key  =  await Keys.findOne({created_by: account._id});
            if(isPassword){
                resolve({
                    isAccount: true, 
                    isError: false,
                    _id: account._id,
                    name : account.full_name,
                    key : key.API_KEY
                })
            }
            else{
                resolve({
                    isAccount: false,
                    isError: false
                })
            }
        }
        else{
            resolve({
                isAccount: false,
                isError: false
            })
        }
    })
}
async function adminLogin(credentials){
    return new Promise(async (resolve, reject) => {
        let account = await Admin.findOne({
            username: credentials.username
        })
        
        if(account !=null){
            let isPassword =  await comparePasswords(credentials.password, account.password)
            let key  =  await Keys.findOne({created_by: account._id});
            if(isPassword){
                resolve({
                    isAccount: true, 
                    isError: false,
                    _id: account._id,
                    name : account.username,
                    key : key.API_KEY
                })
            }
            else{
                resolve({
                    isAccount: false,
                    isError: false
                })
            }
        }
        else{
            resolve({
                isAccount: false,
                isError: false
            })
        }
    })   
}
async function saveReport(report){
    return new Promise(async (resolve, reject) => {
        let report_code = await genCode(5)
        let newReport =  new Report({
            code: report_code,
            title :  report.title,
            description :  report.description,
            created_by : report.created_by,
            departments :  report.department,
            category : report.category,
            location : report.location,
            incidentDate : report.date,
            incidentTime : report.time,
            isAnon : report.isanon,
            full_name: report.name,
            attachments : report.fileName,
            attachment_type : report.attachment_type
        })
        
        newReport.save()
        .then(response=>{
            resolve({
                isError :  false,
                isReport :  true
            })
        })
        .catch(error=>{
            console.log(error)
            resolve({
                isError :  true,
                isReport :  false
            })
        })
    })
}
async function clientGetReports(id, startIndex, endIndex){
    return new Promise(async(resolve, reject) => {
        await Report.find({
            created_by : id
        })
        .then(reports=>{
            let reports_ = []
            Array.from(reports).reverse().forEach(report=>{
                reports_.push({
                    code : report.code,
                    title : report.title,
                    description : report.description,
                    category : report.category,
                    attachment_type: report.attachment_type,
                    status: report.status,
                    department : report.departments
                })
            })
    
            resolve({
                reports : reports_,
                isError : false
            })
        })
        .catch((err)=>{
            console.log(err)
            resolve({
                isError : true
            })
        })
    })
}
async function adminGetReports(startIndex, endIndex){
    return new Promise(async(resolve, reject) => {
        await Report.find()
        .then(reports=>{
            let reports_ = []
            Array.from(reports).reverse().forEach(report=>{
                reports_.push({
                    created_by : report.full_name,
                    isAnon: report.isAnon,
                    code : report.code,
                    title : report.title,
                    description : report.description,
                    category : report.category,
                    attachment_type: report.attachment_type,
                    status: report.status,
                    department : report.departments
                })
            })
    
            resolve({
                reports : reports_,
                isError : false
            })
        })
        .catch((err)=>{
            console.log(err)
            resolve({
                isError : true
            })
        })
    })
}
async function deleteReport(code){
    return new Promise(async(resolve, reject) => {
        await Report.findOne({
            code :  code
        })
        .then(report=>{
            Array.from(report.attachments).forEach((file=>{
                fs.unlink(`./uploads/${file}`,(err)=>{err? console.log(err) :null})
            }))
            Report.findByIdAndDelete(report._id)
            .then(()=>{
                resolve({
                    isDeleted : true,
                    isError : false
                })
            })
            .catch(err=>{
                console.log(err)
                resolve({
                    isDeleted : false,
                    isError : true
                })
            })
        })  
    })
}
async function getReport(code){
    return new Promise(async(resolve, reject) => {
        await Report.findOne({
            code: code
        })
        .then(async report=>{
            if(report != null){
                 resolve({
                    isError : false,
                    reportFile : {
                    code : report.code,
                    title : report.title,
                    description: report.description,
                    status : report.status,
                    attachments : Array.from(report.attachments),
                    attachment_type : report.attachment_type,
                    date : report.incidentDate,
                    time : report.incidentTime,
                    isAnun : report.isAnon,
                    location : report.location,
                    department : report.departments,
                    category : report.category,
                    name : report.full_name,
                    createdAt : report.createdAt ,
                    comments : report.comments,
                    updatedAt : report.updatedAt

                }
                })
            }
        })
        .catch((err)=>{
            console.log(err)
            resolve({
                isError : true,
                reportFile :{}
            })
        })  
    })

}
async function adminDashboard(){
    return new Promise(async (resolve, reject) => {
       try{
            let currentDate = new Date();
            const timeZone = 'Africa/Harare';
            const formattedDate = new Intl.DateTimeFormat('en-US', { timeZone }).format(currentDate);
            let fd_ = dateFNS.format(formattedDate,"yyyy-MM-dd")
            let Dates = [fd_];
        
            for (let i = 0; i < 9; i++) {
                let prevDate = dateFNS.subDays(fd_, i + 1);
                let formattedDate_ = dateFNS.format(prevDate, 'yyyy-MM-dd');
                Dates.push(formattedDate_);
            }
            Dates = Dates.reverse()
            async function getreportCounts() {
                let reportCounts = [];
                for (let i = 0; i < Dates.length; i++) {
                    let startOfDay = dateFNS.startOfDay(new Date(Dates[i])); // Set the time to the beginning of the day
                    let endOfDay = dateFNS.endOfDay(new Date(Dates[i]));     // Set the time to the end of the day
            
                    let count = await Report.countDocuments({
                        createdAt: { $gte: startOfDay, $lte: endOfDay }
                    });
                    reportCounts.push(count);
                }
                return reportCounts
            }
            let reportCounts = await getreportCounts()
            let allReports = await Report.find().count()
            let reportsOnInvestigations = await Report.find({status:"investigation"}).count()
            let pendingReports = await Report.find({status : "pending"}).count()
            let closedReports = await Report.find({status : "closed"}).count()
            let numberOfClients = await Blower.find().countDocuments()

            await Report.find()
            .then(async reports=>{
                reports= reports.reverse()
                let reports_ = []
                
                reports.slice(0,3).forEach(r=>{
                    reports_.push({
                        code : r.code,
                        title: r.title,
                        createdAt : r.createdAt,
                        status: r.status
                    })
                })
                resolve({
                    reportsDates : {
                        reportCounts :  reportCounts,
                        reportDates  : Dates
                    },
                    numberedStats : {
                        allReports,
                        reportsOnInvestigations,
                        pendingReports,
                        closedReports,
                        numberOfClients
                    },
                    reports : reports_
                })
            })
        }
        catch{
            resolve({
                isError : true
            })
        }
        
    })
}
async function whistlerDashboard(id){
    return new Promise(async (resolve, reject) => {
       try{
            let currentDate = new Date();
            const timeZone = 'Africa/Harare';
            const formattedDate = new Intl.DateTimeFormat('en-US', { timeZone }).format(currentDate);
            let fd_ = dateFNS.format(formattedDate,"yyyy-MM-dd")
            let Dates = [fd_];
            let date_ =[]
            
            for (let i = 0; i < 9; i++) {
                let prevDate = dateFNS.subDays(fd_, i + 1);
                let formattedDate_ = dateFNS.format(prevDate, 'yyyy-MM-dd');
                Dates.push(formattedDate_);
            }
            Dates = Dates.reverse()
            async function getreportCounts() {
                let reportCounts = [];
                for (let i = 0; i < Dates.length; i++) {
                    let startOfDay = dateFNS.startOfDay(new Date(Dates[i])); // Set the time to the beginning of the day
                    let endOfDay = dateFNS.endOfDay(new Date(Dates[i]));     // Set the time to the end of the day
                    

                    let count = await Report.find({created_by: id}).countDocuments({
                        createdAt: { $gte: startOfDay, $lte: endOfDay }
                    });
                    reportCounts.push(count);
                    date_.push(startOfDay.toDateString())
                }
                return reportCounts
            }
            let reportCounts = await getreportCounts()
            let allReports = await Report.find({created_by : id}).count()
            let reportsOnInvestigations = await Report.find({created_by : id,status:"investigation"}).count()
            let pendingReports = await Report.find({created_by : id,status : "pending"}).count()
            let closedReports = await Report.find({created_by : id,status : "closed"}).count()

            await Report.find({created_by : id})
            .then(async reports=>{
                reports= reports.reverse()
                let reports_ = []
                
                reports.slice(0,3).forEach(r=>{
                    reports_.push({
                        code : r.code,
                        title: r.title,
                        createdAt : r.createdAt,
                        status: r.status,
                        id_ :  id
                    })
                })
                resolve({
                    reportsDates : {
                        reportCounts :  reportCounts,
                        reportDates  : date_
                    },
                    numberedStats : {
                        allReports,
                        reportsOnInvestigations,
                        pendingReports,
                        closedReports,
                    },
                    id : id,
                    reports : reports_
                })
            })
        }
        catch{
            resolve({
                isError : true
            })
        }
        
    })
}
async function changeStatus(status, code){
return new Promise(async(resolve, reject) => {
    await Report.findOneAndUpdate({
        code : code
    }, {
        $set:{
            status : status
        }
    })
    .then(report=>{
        resolve({
            isError: false,
            isChanged :  true
        })
    })
    .catch(err=>{
        resolve({
            isError: true,
            isChanged : false
        })
    })
})
}
async function saveComment(comment,code){
    return new Promise(async(resolve, reject) => {
        let report = await  Report.findOne({code : code})
        if(report){
            await Report.findOneAndUpdate({
                code :code
            }, {
                $set:{
                    comments : [...report.comments, {
                        comment: comment.comment,
                        from: comment.from
                    }]
                }
            })
            .then(bll=>{
                resolve({
                    isError : false
                })
            })
            .catch(err=>{
                console.log(err)
                resolve({
                    isError : false
                })
            })
        }
    })
}
async function searchReport(search) {
    return new Promise(async (resolve, reject) => {
        try {
            const results = await Report.find({
                $or: [
                    { code: { $regex: search, $options: "i" } },
                    { title: { $regex: search, $options: "i" } }
                ]
            }).limit(3); 

           resolve({
                isError: false,
                results: results
            });
        } catch (err) {
            console.error(err);
            resolve({
                isError: true,
                results: []
            });
        }
    });
}

let Utils = {
    adminLogin,
    getReport,
    addBlower,
    blowerLogin,
    saveReport,
    clientGetReports,
    createAdmin,
    deleteReport,
    adminDashboard,
    adminGetReports,
    whistlerDashboard,
    changeStatus,
    saveComment,
    searchReport,
}

module.exports = Utils