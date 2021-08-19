$(document).ready(function () {
    document.getElementById('login').addEventListener('click',async (event)=>{
        try{
            const response = await login(document.getElementById('logintype').value, 
            document.getElementById('username').value, 
            document.getElementById('password').value)
            console.log(response)
            if(response.user){
                localStorage.setItem('userType',document.getElementById('logintype').value)
                localStorage.setItem('username', response.user.first_name + " " + response.user.last_name)
                localStorage.setItem('lastName', response.user.last_name);
                localStorage.setItem('userID', response.user.id)  
                location.href = "../html/profiles.html"
            }
            else{
                alert("Error occured during Login. Please verify the username and password")
            }
        }catch(e){
            alert(e.message)
        }
    })
})

