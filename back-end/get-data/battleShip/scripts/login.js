$(document).ready(function () {
    document.getElementById('login').addEventListener('click', async (event) => {
        try {
            let userType = document.getElementById('logintype').value
            const response = await login(userType,
                document.getElementById('username').value,
                document.getElementById('password').value)
            if (response.user) {
                localStorage.setItem('userType', userType)
                localStorage.setItem('username', response.user.username)
                localStorage.setItem('userID', response.user.id)
                if(userType == 'user'){
                    localStorage.setItem("usernameID", response.user.username);
                    localStorage.setItem("entityType",global.battleShipUser)
                    localStorage.setItem("longUserID", response.user.id);
                    location.href = "../html/dashboard.html"
                }
                else 
                    location.href = "../html/index.html"
            }
            else {
                alert("Error occured during Login. Please verify the username and password")
            }
        } catch (e) {
            alert(e.message)
        }
    })
})

