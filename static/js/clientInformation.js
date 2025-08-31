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
                location.replace(`/c/reports?id=${user._id}`)
            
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

function getReports(){
    fetch("/c/g/reports", {
        method:"POST",
        headers : {
            "Accept":"application/json, text/plain, */*",
            "Content-type":"application/json"
        },
        body : JSON.stringify({
            "page":{
                "page": PAGE
            },
            "client":{
                "id" : user._id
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
                                    <li><a href = "/c/view?code=${report.code}&&id=${user._id}" class = "text-center primary-text">View</a></li>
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