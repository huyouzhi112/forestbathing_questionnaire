
async function createEPAUCall(){
    try{
        let epau = {
            first_name: document.getElementById('epau_first_name').value,
            last_name: document.getElementById('epau_last_name').value,
            email: document.getElementById('epau_email').value,
            username: document.getElementById('epau_username').value,
            password: document.getElementById('epau_password').value,
        }
        let res = await createEPAU(epau)
        alert(res.message)
    }catch(e){
        alert(e.message)
    }
}

async function createResidentCall(){
    try{
        let resident = {
            first_name: document.getElementById('resident_first_name').value,
            last_name: document.getElementById('resident_last_name').value,
            email: document.getElementById('resident_email').value,
            username: document.getElementById('resident_username').value,
            password: document.getElementById('resident_password').value,
            birth_date: new Date().toISOString()
        }
        let message = await createResident(resident)
        alert(message)
    }catch(e){
        alert(e.message)
    }
}