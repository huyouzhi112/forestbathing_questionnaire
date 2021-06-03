$(document).ready(async function () {
    document.getElementById('loginButton').addEventListener('click', async () => {
        try {
            await login(document.getElementById('loginusername').value, document.getElementById('loginpassword').value)
            alert("Successfully Logged In")
        } catch (e) {
            alert("Unable to Login")
        }
    })
    document.getElementById('fetchDataButton').addEventListener('click', async () => {
        try {
            let study = ""
            if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Only Data") !== -1) {
                study = "only"
            } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Again Data") !== -1) {
                study = "again"
            } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Bigger Data") !== -1) {
                study = "bigger"
            } /*else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Engagement Study Data") !== -1) {
                study = "engagement_study"
            }*/
            let studyId = document.getElementById('studyIdText').value
            let participantNum = ""
            if ($('#participantNumText').length > 0) {
                participantNum = document.getElementById('participantNumText').value
            }
            const gameData = await fetchGameDataForStudy(studyId, participantNum, 1/*study == "engagement_study"*/)
            createCSV(createTitles(global.cognitive_centivizer, study), gameData)
        } catch (e) {
            console.log(e)
        }
    })
})

function displayInnerArray(data,array_type){
    try {
        console.log("Displaying",data,array_type)
        // Create modal for adding displaying groups
        let table = createListForEntity(global['table_modal'], array_type, data, true, true,null);
        let title = array_type

        // Check if already created modal
        // Create it if not already made
        let action_modal = createModalForActions(global['table_modal'], title, table, null)


        // Check if already created modal
        if (document.getElementById(global['table_modal'])) {
            // Replace
            document.getElementById(global['table_modal'])
                .parentElement.replaceChild(action_modal, document.getElementById(global['table_modal']))
            $(`#${global['table_modal']}`).modal('show');
        } else {
            // Append new
            document.getElementById('modal-parent').appendChild(action_modal)
            $(`#${global['table_modal']}`).modal();

        }

    } catch (e) {
        console.log(e)
        // displayModalMessage('Error', 'An error occurred. Please try again later. ' + e.message);
    }
}