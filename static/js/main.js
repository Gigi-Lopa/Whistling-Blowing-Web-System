function openTab(evt, tabName) {
    var i, tabContent, tabButtons;
    tabContent = document.getElementsByClassName("tab-content");
    for (i = 0; i < tabContent.length; i++) {
      tabContent[i].style.display = "none";
    }
    tabButtons = document.getElementsByClassName("tab-button");
    for (i = 0; i < tabButtons.length; i++) {
      tabButtons[i].className = tabButtons[i].className.replace(" active", "");
    }
    document.getElementById(tabName).style.display = "block";
    evt.currentTarget.className += " active";
}

document.getElementById("tab1").style.display = "block";
document.getElementsByClassName("tab-button")[0].className += " active";

function closeOverlay(){
    document.querySelector("#add-report-overlay").classList.add("hidden")
}
function openOverlay(){
    document.querySelector("#add-report-overlay").classList.remove("hidden")
    SetupAudio();
}

let MIC_BTN = document.querySelector("#mic")
let PLAYBACK = document.querySelector(".playback")
let DRAG_ZONE  = document.querySelector("#drag-zone")
let CORRUPTION_AUDIO = null
let DRAGGED_FILES = []
let DRAGGED_FILES_NAMES = []
let filecode = ""
let canAudioRecord = false
let isAudioRecording = false
let audioRecorder = null
let audioChunks = []
let audio_file_name = ""

async function genCode(length = 5){
    const characters ='ABCDEFGHIJKLMNOPQRSTUVXWYZ1234567890';
    let result = '';
    const charactersLength = characters.length;
    for ( let i = 0; i < length; i++ ) { 
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result
}

DRAG_ZONE.addEventListener("dragover", (e)=>{
    e.preventDefault()
    DRAG_ZONE.querySelector(".drag-con").classList.add("hidden")
    DRAG_ZONE.querySelector(".dragging").classList.remove("hidden")

})
DRAG_ZONE.addEventListener("drop", async(e)=>{
    await e.preventDefault()

    let isValid = false
    filecode = await genCode(5)

    for(let file of e.dataTransfer.files){
        let type = file.type.split("/")[0]
        if(type === "image" || type === "video"){            
            isValid= true
            DRAGGED_FILES_NAMES.push(`${filecode}_${file.name}`)
        }
        else {
            isValid = false
            DRAG_ZONE.querySelector(".dragging").classList.add("hidden")
            DRAG_ZONE.querySelector(".drag-con").classList.remove("hidden")
            alert("Unsupported File. Video or Photo only")
            break
        }
    }
    if(isValid){
        DRAG_ZONE.querySelector(".dragging").innerHTML = `
        ${e.dataTransfer.files.length} file(s) uploaded.
        `
        DRAGGED_FILES = e.dataTransfer.files;
    }

})

MIC_BTN.addEventListener("click",async()=>{
    if (!canAudioRecord) return;

    isAudioRecording = !isAudioRecording;

    if(isAudioRecording){
        audioRecorder.start();
        MIC_BTN.classList.add("aud-recording");
    }
    else{
        audioRecorder.stop()
        MIC_BTN.classList.remove("aud-recording");
    }
})

function encodeToMp3(blob) {
    var mp3Encoder = new lamejs.Mp3Encoder(1, 44100, 128); // Mono, 44.1kHz, 128kbps
    var sampleBlockSize = 1152; // Magic number for PCM audio
    var leftData = new Int16Array(blob);
    var mp3Data = [];
    var mp3buf;

    for (var i = 0; i < leftData.length; i += sampleBlockSize) {
        var leftChunk = leftData.subarray(i, i + sampleBlockSize);
        mp3buf = mp3Encoder.encodeBuffer(leftChunk);
        if (mp3buf.length > 0) {
            mp3Data.push(mp3buf);
        }
    }

    mp3buf = mp3Encoder.flush(); // finish writing mp3

    if (mp3buf.length > 0) {
        mp3Data.push(mp3buf);
    }

    return new Blob(mp3Data, { type: 'audio/mp3' });
}


function audioStream(stream){
    audioRecorder =  new MediaRecorder(stream);

    audioRecorder.ondataavailable = e =>{
        audioChunks.push(e.data)
    }
    audioRecorder.onstop = e=>{
        let blob = new Blob(audioChunks, {type : "audio/ogg; codecs=opus"})
        
        audioChunks =[]
        let audio_link = window.URL.createObjectURL(blob)
        PLAYBACK.src = audio_link

        CORRUPTION_AUDIO = blob

        //CREATE NEW FILE
        audio_file_name = `${Date.now()}.ogg`
        let audio_file = new File([CORRUPTION_AUDIO], audio_file_name)
        let audio_input = document.querySelector("#audio_file")
        
        let data_transfer = new DataTransfer();
        data_transfer.items.add(audio_file);

        audio_input.files = data_transfer.files
    }
    canAudioRecord = true
}

function SetupAudio(){
    if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
        navigator.mediaDevices
        .getUserMedia({
            audio: true
        })
        .then(audio_stream=>{
            audioStream(audio_stream);
        })
        .catch(err=> console.log(err))
    }
}

// UPLOAD REPORTS
let AUDIO_FORM  = document.querySelector("#audio-form");
let MEDIA_FORM = document.querySelector("#media-form");
let TXT_FORM = document.querySelector("#text-form");

AUDIO_FORM.addEventListener("submit", (e)=>{
    e.preventDefault()

    if (e.target.pre_audio.files.length != 0){
        let formData =  new FormData()
        formData.append("file", e.target.pre_audio.files[0])
        AUDIO_FORM.querySelector("button[type='submit']").disabled = true
        //post AUDIO FILE
        fetch("/u/file", {
            method : "POST",
            body: formData
        })
        .then(response=> response.json())
        .then(response=>{
            if(response.status === "ok"){
                fetch("/u/report", {
                    method : "POST",
                    headers : {
                        "Accept":"application/json, text/plain, */*",
                        "Content-type":"application/json"
                    },
                    body :JSON.stringify({
                        report : {
                            fileName : [ e.target.pre_audio.files[0].name],
                            title : e.target.title.value,
                            description : e.target.description.value,
                            department : e.target.department.value,
                            category : e.target.category.value,
                            location   : e.target.location.value,
                            date : e.target.date.value,
                            time : e.target.time.value,
                            isanon : e.target.isanon.value === "yes" ? true : false,
                            created_by : user._id,
                            name : user.name,
                            attachment_type : "audio"
                        },
                        auth : {
                            key : user.key
                        }
                    })
                })
                .then(response_=>response_.json())
                .then(response =>{
                    if(response.status ==="ok"){
                        AUDIO_FORM.querySelector(".rs").classList.remove("hidden")
                        setTimeout(()=>{
                            AUDIO_FORM.querySelector(".rs").classList.add("hidden")
                            closeOverlay()
                            location.reload()
                        },3500)
                    }else{
                        AUDIO_FORM.querySelector(".re").classList.remove("hidden")
                        setTimeout(()=>{
                            AUDIO_FORM.querySelector(".re").classList.add("hidden")
                        },3500)
                    }
                })
                .catch(error =>{
                    console.log(error)
                    AUDIO_FORM.querySelector(".re").classList.remove("hidden")
                    setTimeout(()=>{
                        AUDIO_FORM.querySelector(".re").classList.add("hidden")
                    },3500)
                })
                .finally(()=>{
                    AUDIO_FORM.querySelector("button[type='submit']").disabled = false
                })
            }
        })
        .catch(error=>{
            console.log(error)
        })
    }
})

MEDIA_FORM.addEventListener("submit", (e)=>{
    e.preventDefault()
    if (DRAGGED_FILES.length != 0){
        let formData =  new FormData()
        formData.append("filecode", filecode)

        Array.from(DRAGGED_FILES).forEach(file=>{
            formData.append("files", file)
        })
        MEDIA_FORM.querySelector("button[type='submit']").disabled = true

        //post AUDIO FILE
        fetch("/u/files", {
            method : "POST",
            body: formData
        })
        .then(response=> response.json())
        .then(response=>{
            if(response.status === "ok"){
                fetch("/u/report", {
                    method : "POST",
                    headers : {
                        "Accept":"application/json, text/plain, */*",
                        "Content-type":"application/json"
                    },
                    body :JSON.stringify({
                        report : {
                            fileName : DRAGGED_FILES_NAMES,
                            title : e.target.title.value,
                            description : e.target.description.value,
                            department : e.target.department.value,
                            category : e.target.category.value,
                            location   : e.target.location.value,
                            date : e.target.date.value,
                            time : e.target.time.value,
                            isanon : e.target.isanon.value === "yes" ? true : false,
                            created_by : user._id,
                            name : user.name,
                            attachment_type : "media"
                        },
                        auth : {
                            key : user.key
                        }
                    })
                })
                .then(response_=>response_.json())
                .then(response =>{
                    if(response.status ==="ok"){
                        MEDIA_FORM.querySelector(".rs").classList.remove("hidden")
                        setTimeout(()=>{
                            MEDIA_FORM.querySelector(".rs").classList.add("hidden")
                            closeOverlay()
                            location.reload()
                        },3500)
                    }else{
                        MEDIA_FORM.querySelector(".re").classList.remove("hidden")
                        setTimeout(()=>{
                            MEDIA_FORM.querySelector(".re").classList.add("hidden")
                        },3500)
                    }
                })
                .catch(error =>{
                    console.log(error)
                    MEDIA_FORM.querySelector(".re").classList.remove("hidden")
                    setTimeout(()=>{
                        MEDIA_FORM.querySelector(".re").classList.add("hidden")
                    },3500)
                })
                .finally(()=>{
                    MEDIA_FORM.querySelector("button[type='submit']").disabled = false
                })
            }
        })
        .catch(error=>{
            console.log(error)
        })
    }

})

TXT_FORM.addEventListener("submit", (e)=>{
    e.preventDefault()
    TXT_FORM.querySelector("button[type='submit']").disabled = true

    fetch("/u/report", {
        method : "POST",
        headers : {
            "Accept":"application/json, text/plain, */*",
            "Content-type":"application/json"
        },
        body :JSON.stringify({
            report : {
                fileName : [],
                title : e.target.title.value,
                description : e.target.description.value,
                department : e.target.department.value,
                category : e.target.category.value,
                location   : e.target.location.value,
                date : e.target.date.value,
                time : e.target.time.value,
                isanon : e.target.isanon.value === "yes" ? true : false,
                created_by : user._id,
                name : user.name,
                attachment_type : "text"
            },
            auth : {
                key : user.key
            }
        })
    })
    .then(response_=>response_.json())
    .then(response =>{
        if(response.status ==="ok"){
            TXT_FORM.querySelector(".rs").classList.remove("hidden")
            setTimeout(()=>{
                TXT_FORM.querySelector(".rs").classList.add("hidden")
                closeOverlay()
                location.reload()
            },3500)
        }else{
            TXT_FORM.querySelector(".re").classList.remove("hidden")
            setTimeout(()=>{
                TXT_FORM.querySelector(".re").classList.add("hidden")
            },3500)
        }
    })
    .catch(error =>{
        console.log(error)
        TXT_FORM.querySelector(".re").classList.remove("hidden")
        setTimeout(()=>{
            TXT_FORM.querySelector(".re").classList.add("hidden")
        },3500)
    })
    .finally(()=>{
        TXT_FORM.querySelector("button[type='submit']").disabled = false
    })
})
