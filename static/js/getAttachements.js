let code  = ""

$(document).ready(()=>{
    code = document.title

   function getAttachments(){

        fetch("/g/attachments?code="+ code)
        .then(response=>response.json())
        .then(response=>{
            if(response.status === "ok"){
                document.querySelector(".no-media").classList.remove("hidden")
                if(response.attchment_type = "media"){

                }
                else if(response.attchment_type = "audio" ){

                }else{

                }
            }
        })
        .catch(err=>{
            console.log(err)
        })
    }
})
