let LOGIN_FORM;
let CREATE_FORM;
let ADMIN_LOGIN_FORM

$(document).ready(()=>{
    function handleCooking(response, name){
        //DELETE COOKIE
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`
                        
        //CREATE A NEW COOKIE
        let whistler_ = {
            name : response.name,
            _id : response._id,
            key  : response.key
        }
        const expires = new Date();
        expires.setTime(expires.getTime() + (5 * 24 * 60 * 60 * 1000));

        const cookieValue = JSON.stringify(whistler_);
        const cookie = `${name}=${encodeURIComponent(cookieValue)};expires=${expires.toUTCString()};path=/`;
        document.cookie = cookie;

        name === "whistler_cookie"?
        window.location.href = `/c/dashboard?id=${response._id}` : 
        window.location.href = "/a/dashboard"
    }
    try{
        LOGIN_FORM = document.querySelector("#login-form")
        LOGIN_FORM.addEventListener("submit", (e)=>{
            e.preventDefault()
            LOGIN_FORM.querySelector("button").disabled = true
            if(LOGIN_FORM){
                fetch("/c/login", {
                    method:"POST",
                    headers : {
                        "Accept":"application/json, text/plain, */*",
                        "Content-type":"application/json"
                    },
                    body : JSON.stringify({
                        credentials: {
                            email : e.target.email.value,
                            password  : e.target.password.value
                        }
                    })
                })
                .then(res=> res.json())
                .then(response=>{
                    LOGIN_FORM.querySelector("button").disabled = false
                    if (response.status === "invalid"){
                        let ic = LOGIN_FORM.querySelector("#ic")
                        ic.classList.remove("hidden")
                        setTimeout(()=>{
                            ic.classList.add("hidden")
                        },3500)
                    }
                    else if (response.status === "ok"){
                        handleCooking(response, "whistler_cookie")
                    } 
                    else{
                        let ac = LOGIN_FORM.querySelector("#ac")
                        ac.classList.remove("hidden")
                        setTimeout(()=>{
                            ac.classList.add("hidden")
                        },3500)      
                    }
                })
                .catch(err=>{
                    LOGIN_FORM.querySelector("button").disabled = false
                    let ac = LOGIN_FORM.querySelector("#ac")
                    ac.classList.remove("hidden")
                    setTimeout(()=>{
                        ac.classList.add("hidden")
                    },3500)
                    console.log(err)
                
                })
            }
        })
     
    }
    catch{
        console.log("LOGIN NOT AVAILABLE")
    }

    try{
        ADMIN_LOGIN_FORM = document.querySelector("#login-admin-form")
        ADMIN_LOGIN_FORM.addEventListener("submit", (e)=>{
            e.preventDefault()
            ADMIN_LOGIN_FORM.querySelector("button").disabled = true
            if(ADMIN_LOGIN_FORM){
                fetch("/a/login", {
                    method:"POST",
                    headers : {
                        "Accept":"application/json, text/plain, */*",
                        "Content-type":"application/json"
                    },
                    body : JSON.stringify({
                        credentials: {
                            username : e.target.username.value,
                            password  : e.target.password.value
                        }
                    })
                })
                .then(res=> res.json())
                .then(response=>{
                    ADMIN_LOGIN_FORM.querySelector("button").disabled = false
                    if (response.status === "invalid"){
                        let ic = ADMIN_LOGIN_FORM.querySelector("#ic")
                        ic.classList.remove("hidden")
                        setTimeout(()=>{
                            ic.classList.add("hidden")
                        },3500)
                    }
                    else if (response.status === "ok"){
                        handleCooking(response, "admin_cookie")
                    } 
                    else{
                        let ac = ADMIN_LOGIN_FORM.querySelector("#ac")
                        ac.classList.remove("hidden")
                        setTimeout(()=>{
                            ac.classList.add("hidden")
                        },3500)      
                    }
                })
                .catch(err=>{
                    ADMIN_LOGIN_FORM.querySelector("button").disabled = false
                    let ac = ADMIN_LOGIN_FORM.querySelector("#ac")
                    ac.classList.remove("hidden")
                    setTimeout(()=>{
                        ac.classList.add("hidden")
                    },3500)
                    console.log(err)
                
                })
            }
        })
     
    }
    catch{
        console.log("LOGIN NOT AVAILABLE")
    }
    try{
        CREATE_FORM = document.querySelector("#create-form")
        if(CREATE_FORM){
            CREATE_FORM.addEventListener("submit", (e)=>{
                e.preventDefault()
                CREATE_FORM.querySelector("button").disabled = true
                if(e.target.password.value === e.target.confirmPassword.value){
                    fetch("/c/create", {
                        method:"POST",
                        headers : {
                            "Accept":"application/json, text/plain, */*",
                            "Content-type":"application/json"
                        },
                        body : JSON.stringify({
                            blower: {
                                full_name: e.target.full_name.value,
                                email : e.target.email.value,
                                password  : e.target.password.value
                            }
                        })
                    })
                    .then(res=> res.json())
                    .then(response=>{
                        CREATE_FORM.querySelector("button").disabled = false
                        if(response.email){
                            CREATE_FORM.querySelector("#eiu").classList.remove("hidden")
                            setTimeout(()=>{
                                CREATE_FORM.querySelector("#eiu").classList.add("hidden")
                            },3500)
                        }else{
                            if (response.status === "ok"){
                                handleCooking(response, "whistler_cookie")
                            }
                            else{
                                let ac = CREATE_FORM.querySelector("#ac")
                                ac.classList.remove("hidden")
                                setTimeout(()=>{
                                    ac.classList.add("hidden")
                                },3500)      
                            }
                        }
                    })
                    .catch(err=>{
                        CREATE_FORM.querySelector("button").disabled = false
                        let ac = CREATE_FORM.querySelector("#ac")
                        ac.classList.remove("hidden")
                        setTimeout(()=>{
                            ac.classList.add("hidden")
                        },3500)
                        console.log(err)
 
                    })
                }
                else{
                    CREATE_FORM.querySelector("#ps").classList.remove("hidden");
                    setTimeout(()=>{CREATE_FORM.querySelector("#ps").classList.add("hidden")},3500)   
                }
            })
        }
    }
    catch{
        console.log("CREATE NOT AVAILABLE")
    }
})
