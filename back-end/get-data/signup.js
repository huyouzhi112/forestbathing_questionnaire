var favDialog = document.getElementById('favDialog');
var loginBtn = document.getElementById('system_login_btn');
var user_type_selector = document.getElementById('user_type');
document.getElementById('affiliationBox').hidden = true
document.getElementById("filteredList").hidden = true
let affiliations;

loginBtn.addEventListener('click', function onOpen() {
    favDialog.showModal()
});

function closeDialog() {
    favDialog.close()
    document.getElementById('system_login').reset()
}

async function systemlogin(login_type,system_username,system_password){
    await login(login_type,system_username,system_password)
    affiliations = await getAffiliations()
}
user_type_selector.addEventListener('change',function showHiddenBlock(){
    if (user_type_selector.value == "admin")
        document.getElementById('affiliationBox').hidden = false
    else
        document.getElementById('affiliationBox').hidden = true
});

function showFilteredList(){
    if(affiliations && affiliations.length > 0){
        var input, filter, ul, li, a, i, txtValue;
        input = document.getElementById("affiliation");
        filter = input.value.toUpperCase();
        ul = document.getElementById("filteredList");
        ul.hidden = false
        ul.innerHTML=''
        for (i = 0; i < affiliations.length; i++) {
            if (filter && affiliations[i].affiliation_name.toUpperCase().indexOf(filter) > -1)
            {
                li = document.createElement('li');
                li.addEventListener('click',function updateValue(event){
                    console.log("event.target.innerHTML :",event.target.innerHTML)
                    let current_affiliastion = affiliations.filter(item=>item.affiliation_name == event.target.innerHTML)
                    input.value = event.target.innerHTML
                    document.getElementById('affiliationAddress').value = current_affiliastion[0].address
                    ul.hidden = true
                })
                li.innerHTML = affiliations[i].affiliation_name
                ul.appendChild(li)
            }
        }
    }
}
async function signUpUser(username, password, first_name, last_name, email, phone, unitId, user_type, afflication_name, affiliation_address) {
    let affiliation_id = null;
    if (affiliations){
        let current_affiliastion = affiliations.filter(item=>item.affiliation_name == afflication_name && item.address == affiliation_address)
        if (current_affiliastion.length > 0){
            affiliation_id = current_affiliastion[0].id
        }
    }
    await signUp(username, password, first_name, last_name, email, phone, unitId, user_type, afflication_name, affiliation_address,affiliation_id)
}
