$(document).ready(function () {
    document.getElementById('login').addEventListener('click',async (event)=>{
        try{
            const response = await login(document.getElementById('logintype').value, 
            document.getElementById('username').value, 
            document.getElementById('password').value)
            location.href = "../html/profiles.html"
            console.log(response)
            console.log(response.user)
            localStorage.setItem('username', response.user.first_name + " " + response.user.last_name)
            localStorage.setItem('lastName', response.user.last_name);
            localStorage.setItem('userID', response.user.id)           
            // localStorage.setItem('userinfo', response.user.getResidentsOfEPAU())
            // await getResidentsOfEPAU() 
        }catch(e){
            alert(e.message)
        }
    })
})

