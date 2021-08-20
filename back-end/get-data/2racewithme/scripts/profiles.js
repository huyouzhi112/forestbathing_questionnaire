document.addEventListener('DOMContentLoaded', async function() {
    console.log("userType:",localStorage.getItem('userType'))
    const residentProfiles = localStorage.getItem('userType') == 'Admin'? await getResidentsOfAdmin():  await getResidentsOfEPAU()
    const table =await createListForEntity("resident", global.resident, residentProfiles, true, true, async (item) => {console.log(item)} )
        
    let body_pane = document.getElementById('body_pane');
    body_pane.innerHTML = '';
    body_pane.appendChild(table);
 }, false)