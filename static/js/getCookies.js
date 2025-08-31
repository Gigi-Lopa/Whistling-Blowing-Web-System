let user  = null
window.addEventListener("load", async ()=>{
      async function getCookie(name) {
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
          const [cookieName, cookieValue] = cookie.trim().split('=');
          if (cookieName === name) {
            return decodeURIComponent(cookieValue);
          }
        }
      return null;
    }
      
    let user_str = await getCookie('whistler_cookie');
    user = JSON.parse(user_str);
    if (user === null){
      window.location.href = "/c/login"
    }
})