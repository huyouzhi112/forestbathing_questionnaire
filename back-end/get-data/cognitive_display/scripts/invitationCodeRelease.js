
$(document).ready(async function () {
    document.getElementById('fetchButton').addEventListener('click', async () => {
        try {
            let studyId = document.getElementById('studyIdText').value;
            let study = document.getElementById('studyNameText').value;
            let pNum = document.getElementById('pNum').value;
            console.log(studyId)
            document.getElementById("response").innerText = '';

            if (isNaN(pNum)) {
               throw "Not a valid participant number.";
            //} else if(pNum < 6000 || pNum > 6999) {
            //    throw "Must be 10 digits.";
            } else {
                document.getElementById("err_msg").innerHTML = '';
            }

            let response = await fetchResponseString(studyId, pNum);
            console.log(response)
            document.getElementById("response").innerText = response;
            
        } catch (e) {
            document.getElementById("err_msg").innerHTML = e;
            console.log(e)
        }
    })
})

/**
 * Get's a response possibly containing access codes to studies based on the participant's game history.
 * @param {string} pNum - Represents the participant number.
 * @param {string} studyId - Represents the study ID.
 * @returns {string} - Response for the student based on playing history.
 */
async function fetchResponseString(studyId, pNum){
    console.log('fetch')
    let min = 6000;
    let max = 6999;
    
    let response = await fetch(API_PREFIX + `cognitiveresearcher/invitationcode/${studyId}/${pNum}`, {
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
    
    console.log('res',response)
    if (!response.ok) {
        console.log(response.statusText);
        return response.statusText;
    } else {
        response = await response.json()
        console.log('jres',response)
        return response.responseString
    }
}