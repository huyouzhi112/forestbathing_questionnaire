$(document).ready(function () {
    document.getElementById('login').addEventListener('click', async (event) => {
        try {
            const response = await login("admin",
                document.getElementById('username').value,
                document.getElementById('password').value)
            if (response.user) {
                localStorage.setItem('userType', "admin")
                localStorage.setItem('username', response.user.username)
                localStorage.setItem('userID', response.user.id)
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

