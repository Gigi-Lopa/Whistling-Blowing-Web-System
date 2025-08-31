let PAGE = 1

function openDeleteModal(code, mode){
    let modal = document.querySelector("#delete-modal")
    modal.classList.remove("hidden")

    modal.querySelector("#modal-delete").addEventListener("click", ()=>{
        modal.querySelector("#modal-delete").disabled = true;

        fetch("/d/report",{
            method : "POST",
            headers : {
                "Accept":"application/json, text/plain, */*",
                "Content-type":"application/json"
            },
            body : JSON.stringify({
                auth:{
                    key :user.key
                },
                report :{
                    code: code
                }
            })
        })
        .then(res=>res.json())
        .then(res=>{
            console.log(res)
            if(res.status === "ok"){
                mode === "reports" ?
                location.reload(): 
                location.replace("/a/reports")
            
            }else{
                alert("An error occured")
            }
        })
        .catch(err=>{
            console.log(err)
            alert("An error occured")
        })
        .finally(()=>{
            modal.querySelector("#modal-delete").disabled =false
        })
    })

    modal.querySelector("#modal-cancel").addEventListener("click", ()=>{
        modal.classList.add("hidden")
    })
}
function saveComment(code){
    let comment = document.querySelector("#comment").value
    if(comment.length != 0){
        document.querySelector("#saveComment").disabled = true
        fetch("/a/s/comment",{
            method : "POST",
            headers : {
                "Accept":"application/json, text/plain, */*",
                "Content-type":"application/json"
            },
            body : JSON.stringify({
                auth:{
                    key :user.key
                },
                report : {
                    comment : comment,
                    code  : code,
                    from: user.name
                }
            })
        })
        .then(res=>res.json())
        .then(res=>{
            if(res.status === "ok"){
                document.querySelector("#comment").value = ""
                document.querySelector("#alert-comment").classList.remove("hidden")
                setTimeout(()=>{
                    document.querySelector("#alert-comment").classList.add("hidden")
                },3500)
            }else{
                document.querySelector("#alert-comment-err").classList.remove("hidden")
                setTimeout(()=>{
                    document.querySelector("#alert-comment-err").classList.add("hidden")
                },3500)
            }
        })  
        .catch(err=>{
            console.log(err)
            document.querySelector("#alert-comment-err").classList.remove("hidden")
            setTimeout(()=>{
                document.querySelector("#alert-comment-err").classList.add("hidden")
            },3500)
        })
        .finally(()=>{
            document.querySelector("#saveComment").disabled = false
        }) 
    }
    else{
        alert("Comment Empty")
    }
}
function getReports(){
    fetch("/a/g/reports", {
        method:"POST",
        headers : {
            "Accept":"application/json, text/plain, */*",
            "Content-type":"application/json"
        },
        body : JSON.stringify({
            "page":{
                "page": PAGE
            },
            "auth":{
                "key":user.key
            }
        })
    })
    .then(res=> res.json())
    .then(response=>{
        if(response.status === "ok"){
            document.querySelector("#user_name").innerHTML = user.name
            let TBODY = document.querySelector("#report-tbody");
            if(response.reports.length === 0){
                document.querySelector("#no-report").classList.remove("hidden")
            }else{
                response.reports.forEach(report => {
                    let description = report.description.slice(0, 20)
                    let string = `
                    <tr>
                        <td scope = "row">${report.code}</td>
                        <td>${
                            !report.isAnon ? report.created_by : "Anonymous"
                        }</td>
                        <td>${report.title}</td>
                        <td>${description} . . . . </td>
                        <td>${report.department}</td>
                        <td>${report.category}</td>
                        ${
                            report.attachment_type === "audio" ? 
                            `
                            <td>
                                <div class="att-card aud">
                                    <span class="bi bi-speaker-fill"></span> Audio
                                </div>
                            </td>
                            `
                            : report.attachment_type === "media" ?
                            `
                            <td>
                                <div class="att-card med">
                                    <span class="bi bi-youtube"></span> Media
                                </div>
                            </td>
                            `:
                            `
                            <td>
                                <div class="att-card txt">
                                    <span class="bi bi-input-cursor-text"></span> Text
                                </div>
                            </td>
                            `
                        }
                        ${
                            report.status === "pending" ? 
                            `
                            <td>
                                <div class="s-pill pill-danger">
                                    pending
                                </div>
                            </td>
                            `:  report.status === "investigation" ? 
                            `
                            <td>
                                <div class="s-pill pill-warning">
                                    investigation
                                </div>
                            </td> 
                            `:
                            `  <td>
                            <div class="s-pill pill-success">
                                closed
                            </div>
                        </td> `
                        }
                        
                        <td>
                            <span class="bi bi-three-dots-vertical more-info"></span>
                            <div class="options">
                                <ul>
                                    <li><a href = "/a/view?code=${report.code}" class = "text-center primary-text">View</a></li>
                                    <li>
                                        <button class = "btn btn-sm btn-danger" onclick = "openDeleteModal('${report.code}', 'reports');">
                                            Delete
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        </td>
                    </tr>
                    `
                    $(TBODY).append(string)
                });
            }
        }
    })
    .catch(err=>{
        console.log(err)
    })
}
function handleChangeState(state, code){
    let StatusModal = document.querySelector("#status-modal")
    StatusModal.classList.remove("hidden")

    StatusModal.querySelector("#modal-cancel")
    .addEventListener("click", ()=>{
        StatusModal.classList.add("hidden")
    })

    StatusModal.querySelector("#change-status")
    .addEventListener("click",()=>{
        StatusModal.querySelector("#change-status").disabled = true
        fetch("/c/status",{
            method : "POST",
            headers : {
                "Accept":"application/json, text/plain, */*",
                "Content-type":"application/json"
            },
            body : JSON.stringify({
                auth:{
                    key :user.key
                },
                report :{
                    status : state,
                    code: code
                }
            })
        })
        .then(res=>res.json())
        .then(res=>{
            if(res.status === "ok"){
                location.reload()
            }else{
                alert("An error occured")
            }
        })
        .catch(err=>{
            console.log(err)
        })
        .finally(()=>{
            StatusModal.querySelector("#change-status").disabled = false
        })
    })
}
document.addEventListener("DOMContentLoaded" ,()=>{
    try{
        setTimeout(()=>{
            getReports()
        },500)
    }
    catch{
        console.log("Black Screen")
    }

})

//HANDLE PAGINATION