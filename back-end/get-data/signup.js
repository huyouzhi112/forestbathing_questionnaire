var favDialog = document.getElementById('favDialog');
var loginBtn = document.getElementById('system_login_btn')

loginBtn.addEventListener('click', function onOpen() {
    favDialog.showModal()
});

function closeDialog() {
    favDialog.close()
    document.getElementById('system_login').reset()
}