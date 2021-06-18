async function displayAffiliations(){
    try{

        const affiliations = await getAffiliations()
        const table =await createListForEntity(global.list_id_main_affiliation, global.affiliation, affiliations, false, true, null)
        let actions = [
        ]
        
        let actionsDiv = await createAssociatedActions(global.list_id_main_affiliation, actions);
        let body_pane = document.getElementById('body_pane');
        body_pane.innerHTML = '';
        body_pane.appendChild(actionsDiv);
        body_pane.appendChild(table);
    }catch(e){
        console.log(e)
        alert("Error has occurred")
    }
}
async function createAffiliationCall(){
    try{
        let affiliation = {
            affiliation_name: document.getElementById('affiliation_name').value,
            address: document.getElementById('affiliation_address').value,
        }
        let message = await createAffiliation(affiliation)
        alert(message)
    }catch(e){
        alert(e.message)
    }

}
async function createAdminCall(){
    try{
        let admin = {
            first_name: document.getElementById('admin_first_name').value,
            last_name: document.getElementById('admin_last_name').value,
            email: document.getElementById('admin_email').value,
            username: document.getElementById('admin_username').value,
            password: document.getElementById('admin_password').value,
        }
        let message = await createAdmin(admin)
        alert(message)
    }catch(e){
        alert(e.message)
    }
}