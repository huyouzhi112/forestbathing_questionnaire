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
            let studyId = document.getElementById('studyIdText').value
            const gameData = await fetchGameDataForStudy(studyId)
            // console.log(gameData)
            let dataTogether = []
            for(let i in gameData){
                for(let j in gameData[i]){
                    dataTogether.push(gameData[i][j]);
                }
            }
           
            let table = await createListForEntity(global.game_data_list, global.cognitive_centivizer, dataTogether, false, false,[]);
            
            let currentData = dataTogether
            let studyActions = [
                {
                    title: "Download Study Data",
                    clickFunction: async function () {
                        createCSV(createTitlesForEntity(global.cognitive_centivizer), currentData)
                    }
                },
            ]
            
            let studyCSV = document.createElement('div')
            let studyDiv = createAssociatedActions(global.game_data_list, studyActions);
    
            let searchBar = createSearchBar(dataTogether, global.cognitive_centivizer, async (entities) => {
                currentData = entities
                let newTable = await createListForEntity(global.game_data_list, global.cognitive_centivizer, entities, false, false,extraButs);
                document.getElementById(global.game_data_list).innerHTML = newTable.innerHTML
            })
            studyCSV.appendChild(studyDiv)
            studyCSV.appendChild(searchBar);
            
            let body_pane = document.getElementById('body_pane');
            body_pane.innerHTML = '';
            body_pane.appendChild(studyCSV);
            body_pane.appendChild(table);  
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