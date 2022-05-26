document.addEventListener('DOMContentLoaded', async function() {
    console.log("userType:",localStorage.getItem('userType'))
    const response = localStorage.getItem('userType') == 'admin'? await getResidentsOfAdmin():  await getResidentsOfEPAU()
    const admin_table =await createListForEntity("admin", global.admin, response.adminDetails, true, true,  async (entity) =>{
        localStorage.setItem("usernameID", "");
        localStorage.setItem("entityType","admin");
        localStorage.setItem("longUserID", entity.id);
        window.location.replace("dashboard.html");
    } )
    let body_pane_admin = document.getElementById('body_pane_admin');
    body_pane_admin.innerHTML = '';
    body_pane_admin.appendChild(admin_table);

    const table =await createListForEntity("resident", global.resident, response.residentProfiles, true, true,  async (entity) =>{
        localStorage.setItem("usernameID", entity.username);
        localStorage.setItem("entityType","resident")
        localStorage.setItem("longUserID", entity.id);
        window.location.replace("dashboard.html");
    } )
    let body_pane = document.getElementById('body_pane');
    body_pane.innerHTML = '';
    body_pane.appendChild(table);

    if(response.unitDetails && response.unitDetails.length > 0){
        const table_2 =await createListForEntity("unit", global.units, response.unitDetails, true, true, async (entity) =>{
            localStorage.setItem("usernameID", "");
            localStorage.setItem("entityType","unit");
            localStorage.setItem("longUserID", entity.id);
            window.location.replace("dashboard.html");
        })
        let body_pane_2 = document.getElementById('body_pane_2');
        body_pane_2.innerHTML = '';
        body_pane_2.appendChild(table_2);
    }
    else{
        document.getElementById('body_pane_2').hidden = true;
    }
 }, false)