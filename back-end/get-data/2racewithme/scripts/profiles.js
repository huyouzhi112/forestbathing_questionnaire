document.addEventListener('DOMContentLoaded', async function() {
    const residentProfiles = await getResidentsOfEPAU()
    const table =await createListForEntity("resident", global.resident, residentProfiles, true, true, async (item) => {console.log(item)} )
        
    let body_pane = document.getElementById('body_pane');
    body_pane.innerHTML = '';
    body_pane.appendChild(table);
 }, false)