const API_PREFIX = 'http://localhost:3001/api/'
const BACKEND_URL = "http//localhost:3001"
 //const API_PREFIX = 'https://braintagger.com:3001/api/'
 //const BACKEND_URL = "https://braintagger.com:3001"

$(document).ready(async function () {
    document.getElementById('fetchButton').addEventListener('click', async () => {
        try {
            let studyId = document.getElementById('studyIdText').value;
            let study = document.getElementById('studyNameText').value;
            let studentNumber = document.getElementById('studentNumber').value;

            if (isNaN(studentNumber)) {
               throw "Not a valid student number.";
            } else if((studentNumber+'').length !== 10) {
                // < 100000000 || studentNumber > 9999999999) {
                throw "Must be 10 digits.";
            } else {
                document.getElementById("err_msg").innerHTML = '';
            }

            let pnum = await fetchParticipantNumber(studentNumber);
            console.log(pnum)
            document.getElementById("pnum").innerText = pnum;
            
        } catch (e) {
            document.getElementById("err_msg").innerHTML = e;
            console.log(e)
        }
    })
})

/**
 * Get's a student's participant number from the backend based on their student number.
 * @param {string} studentNumber - Represents the student number.
 * @returns {number|string} - Represents the participant number or an error message.
 */
async function fetchParticipantNumber(studentNumber){
    console.log('fetch')
    let min = 6000;
    let max = 6999;
    
    let response = await fetch(API_PREFIX + 'cognitiveresearcher/participantnumber/'+ studentNumber +'/'+ min +'/'+ max +'/', {
        method: "GET", // *GET, POST, PUT, DELETE, etc.
        mode: 'cors', // no-cors, cors, *same-origin
        cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
        credentials: 'same-origin', // include, *same-origin, omit
        headers: {
            'Content-Type': 'application/json',
        },
        redirect: 'follow', // manual, *follow, error
        referrer: 'no-referrer', // no-referrer, *client
        //body: JSON.stringify(data), // body data type must match "Content-Type" header
    })
    //response = response.json()
    console.log('res',response)
    if (!response.ok) {
        console.log(response.statusText);
        return response.statusText;
    } else {
        response = await response.json()
        console.log('jres',response)
        return response.participantNumber;
    }
}