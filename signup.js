var favDialog = document.getElementById('favDialog');
var loginBtn = document.getElementById('system_login_btn');
var user_type_selector = document.getElementById('user_type');
document.getElementById('affiliationBox').hidden = true
document.getElementById("filteredList").hidden = true
let tableId = "affiliationTable"
let affiliations;

loginBtn.addEventListener('click', function onOpen() {
    document.getElementById('affiliationList').hidden = true
    favDialog.showModal()
});

function closeDialog() {
    favDialog.close()
    document.getElementById('loginSection').hidden = false
    document.getElementById('affiliationList').hidden = true
    document.getElementById('system_login').reset()
}

async function systemlogin(login_type,system_username,system_password){
    const response = await login(login_type,system_username,system_password)
    if(response.success){
        affiliations = await getAffiliations()
        document.getElementById('loginSection').hidden = true
        document.getElementById('affiliationList').hidden = false
        tableCreation(affiliations)
    }
    
}
async function addAffilication(name, address){
    let affiliation = {
        affiliation_name: name,
        address: address
    }
    await createAffiliation(affiliation)
    affiliations = await getAffiliations()
    tableCreation(affiliations)
    document.getElementById('add_affiliation').reset()
}
function tableCreation(affiliations) {

    var body = document.getElementById('affiliationList')
    var remove_element = document.getElementById(tableId)
    if(remove_element)
        remove_element.parentElement.removeChild(remove_element)
    var tbl = document.createElement("table");
    tbl.id = tableId
    tbl.style.width = '100%';
    tbl.style.maxHeight = '200px'
    tbl.style.display = 'block'
    tbl.style.overflowY = 'auto'
    tbl.setAttribute('border', '1');
    var tblBody = document.createElement("tbody");
    var header = document.createElement("tr");
    header.appendChild(createTableElement("th","Affiliation Name"))
    header.appendChild(createTableElement("th","Affiliation Address"))
    tblBody.appendChild(header);
    for (var j = 0; j < affiliations.length; j++) {
        var row = document.createElement("tr");
        row.appendChild(createTableElement("td",affiliations[j].affiliation_name))
        row.appendChild(createTableElement("td",affiliations[j].address))
        tblBody.appendChild(row);
    }
  
    tbl.appendChild(tblBody);
    body.appendChild(tbl);
  }

function createTableElement(cell_type,text){
    var cell = document.createElement(cell_type);
    cell.innerHTML = text
    return cell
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
    if(!affiliation_id && user_type === global.admin)
        alert("Affiliation Does not exit")
    else
        await signUp(username, password, first_name, last_name, email, phone, unitId, user_type, afflication_name, affiliation_address,affiliation_id)
}
