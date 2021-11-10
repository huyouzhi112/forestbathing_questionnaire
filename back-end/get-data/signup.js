var favDialog = document.getElementById('favDialog');
var loginBtn = document.getElementById('system_login_btn');
var user_type_selector = document.getElementById('user_type');
// document.getElementById('affiliationBox').hidden = true

loginBtn.addEventListener('click', function onOpen() {
    favDialog.showModal()
});

function closeDialog() {
    favDialog.close()
    document.getElementById('system_login').reset()
}

// user_type_selector.addEventListener('change',function showHiddenBlock(){
//     if (user_type_selector.value == "admin")
//         document.getElementById('affiliationBox').hidden = false
//     else
//         document.getElementById('affiliationBox').hidden = true
// });