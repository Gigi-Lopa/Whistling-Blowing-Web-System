console.log()
let SEARCH_BAR_CONTAINER =  document.querySelector(".search-bar-container");
let SEARCH_RESULTS = SEARCH_BAR_CONTAINER.querySelector(".search-results");
let searchBar = SEARCH_BAR_CONTAINER.querySelector(".search-bar").querySelector("input")

searchBar.addEventListener("input", ()=>{
    if(searchBar.value.length != 0){
        SEARCH_RESULTS.classList.remove("hidden")
        fetch("/search?s="+searchBar.value)
        .then((response=> response.json()))
        .then(response =>{
            if(response.status === "ok"){
                $(SEARCH_RESULTS).empty()
                for (let result of response.results){
                    let link= location.href.includes("/c/") ? 
                    `/c/view?code=${result.code}&&id=${user._id}` :
                    `/a/view?code=${result.code}`                
            
                    $(SEARCH_RESULTS).append(
                        `
                        <div class="result">
                            <h5><a href="${link}">${result.code}</a></h5>
                            <p>${result.title}</p>
                        </div>
                        `
                    )
                }
            }
        })
        .catch(err=>{
            console.log(err)
        })
    }else{
        SEARCH_RESULTS.classList.add("hidden")
    }
})