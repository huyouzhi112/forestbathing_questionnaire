async function  loginToRegister(logintype, username, password){
    const response = await login(logintype, username, password)
    console.log("response ",response)
    if (response.token){
        document.getElementById('registerForm').hidden = false
        document.getElementById('loginBlock').hidden = true
        const userIdTextEditor = document.getElementById('userId')
        userIdTextEditor.value = response.user.id
        userIdTextEditor.disabled = true

    }
}