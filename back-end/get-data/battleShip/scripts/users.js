async function loadUsers() {
    const response = await getUsers()
    const table =await createListForEntity("resident", global.battleShipUser, response.users, true, true,  async (entity) =>{
        localStorage.setItem("usernameID", entity.username);
        localStorage.setItem("entityType",global.battleShipUser)
        localStorage.setItem("longUserID", entity.id);
        window.location.assign("dashboard.html");
    } ) 
    let body_pane = document.getElementById('body_pane');
    body_pane.innerHTML = '';
    body_pane.appendChild(table);
 }