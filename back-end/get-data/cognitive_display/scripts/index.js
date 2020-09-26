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
            for(let gameName in gameData){
                dataTogether = dataTogether.concat(gameData[gameName])
            }
            let extraButs =[
                { button_title: "View Trials", func: (entity)=>{
                    return ()=>{
                        displayInnerArray(entity.trials,global.trials)
                    }
                } },
                { button_title: "View Interactions", func: (entity)=>{
                    return ()=>{
                        displayInnerArray(entity.interactions,global.interactions)
                    }

                } },
                { button_title: "View Misses", func: (entity)=>{
                    return ()=>{
                        displayInnerArray(entity.misses,global.misses)
                    }

                } },
            ]
            let table = await createListForEntity(global.game_data_list, global.cognitive_centivizer, dataTogether, false, false,extraButs);
            let currentData = dataTogether
            let studyActions = [
                {
                    title: "Download Study Data",
                    clickFunction: async function () {
                        createCSV(createTitlesForEntity(global.cognitive_centivizer), currentData, "session")
                    }
                },
            ]
            let trialsActions = [
                {
                    title: "Download Trials Data",
                    clickFunction: async function () {
                        createCSV(createTitlesForEntity(global.trials), currentData, "trials")
                    }
                },
            ]
            let missesActions = [
                {
                    title: "Download Misses Data",
                    clickFunction: async function () {
                        createCSV(createTitlesForEntity(global.misses), currentData, "misses")
                    }
                },
            ]
            let interactionsActions = [
                {
                    title: "Download Interactions Data",
                    clickFunction: async function () {
                        createCSV(createTitlesForEntity(global.interactions), currentData, "interactions")
                    }
                },
            ]
            let studyCSV = document.createElement('div')
            let studyDiv = createAssociatedActions(global.game_data_list, studyActions);
            let trialsCSV = document.createElement('div')
            let trialsDiv = createAssociatedActions(global.game_data_list, trialsActions);
            let missesCSV = document.createElement('div')
            let missesDiv = createAssociatedActions(global.game_data_list, missesActions);
            let interactionsCSV = document.createElement('div')
            let interactionsDiv = createAssociatedActions(global.game_data_list, interactionsActions);
            let searchBar = createSearchBar(dataTogether, global.cognitive_centivizer, async (entities) => {
                currentData = entities
                let newTable = await createListForEntity(global.game_data_list, global.cognitive_centivizer, entities, false, false,extraButs);
                document.getElementById(global.game_data_list).innerHTML = newTable.innerHTML
            })
            interactionsDiv.appendChild(searchBar);
            studyCSV.appendChild(studyDiv)
            trialsCSV.appendChild(trialsDiv)
            missesCSV.appendChild(missesDiv)
            interactionsCSV.appendChild(interactionsDiv)

            let body_pane = document.getElementById('body_pane');
            body_pane.innerHTML = '';
            body_pane.appendChild(studyCSV);
            body_pane.appendChild(trialsCSV);
            body_pane.appendChild(missesCSV);
            body_pane.appendChild(interactionsCSV);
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