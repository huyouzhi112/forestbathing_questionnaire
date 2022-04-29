/**
 * Returns an HTML formatted table given data and a list of column titles.
 * @param {JSON[]} myJSON - List of JSONs that contain the data
 * @param {string[]} header - List of titles for the columns
 * @param {string[]} ignoreCols - List of which attributes in myJSON to ignore
 * @returns {string} - The html string for a table
 */
 function makeTableHTML(myJson, header, ignoreCols=[]) {
    // Change JSON to 2D array
    // from https://stackoverflow.com/a/30825159
    let myArray = [];
    for(let i =0; i < myJson.length; i++){
        myArray.push([])
        for(let key in myJson[i]){
            if(!(ignoreCols.includes(key))) {
                //console.log(myJson[i][key].constructor.name)
                if(myJson[i][key] instanceof Date) {
                    myArray[myArray.length-1].push(myJson[i][key].toLocaleString());
                } else{
                    myArray[myArray.length-1].push(myJson[i][key]);
                }
            }	
        }
    }
    // Create HTML table from 2D array
    // from https://stackoverflow.com/a/15164796
    let result_string = "<table border=1>";
    // Create header
    result_string += "<tr>";
    for(let j=0; j<header.length; j++){
        result_string += "<th>"+header[j]+"</th>";
    }
    result_string += "</tr>";
    // Fill in data
    for(let i=0; i<myArray.length; i++) {
        result_string += "<tr>";
        for(let j=0; j<myArray[i].length; j++){
            result_string += "<td>"+myArray[i][j]+"</td>";
        }
        result_string += "</tr>";
    }
    result_string += "</table>";

    return result_string;
}


/* 
entity_type : global.resident
minimized: true false
actions: [{title:"Add to Group", clickFunction:Function(listId)}, "Delete"]
*/
async function createListForEntity(listId, entity_type, entities, minimized, thereCanOnlyBeOne, buttonClickFunctionCreator) {
    // const entities = await getWithinAffiliationAll(entity_type)
    const titles = createTitlesForEntity(entity_type, minimized)
    const HTML = createListHTML(entities, titles, listId, thereCanOnlyBeOne, buttonClickFunctionCreator, (checked) => { })
    return HTML;
}
async function createAssociatedActions(listId, actions) {
    console.log(actions)
    const buttonsDiv = document.createElement('div')
    buttonsDiv.setAttribute('id', 'actions_bar_div');
    actions.forEach((act) => {
        const button = document.createElement('button')
        button.textContent = act.title
        button.addEventListener('click', (e) => {
            act.clickFunction()
        })
        buttonsDiv.appendChild(button)
    })
    return buttonsDiv
}

const SEARCH_TERMS = ['first_name','last_name','group_name','description']
function searchThroughData(inputData, data) {
if (inputData == '') {
    return data
}
let matchingData = []
let indexes = []
inputData = inputData.toLowerCase()
data.forEach((datapoint, index) => {
    for (let key in datapoint) {

        if (datapoint[key] && SEARCH_TERMS.includes(key)) {
            if (datapoint[key].toString().toLowerCase().includes(inputData)) {
                if (!indexes.includes(index)) {
                    matchingData.push(datapoint)
                    indexes.push(index)
                }
            }
        }

    }
})
return matchingData
}
function createSearchBar(entities, recreateListFunction){
    console.log(entities)
   const search =  document.createElement("input")
   search.setAttribute('type','text')
   search.addEventListener('keyup', (e) => {
    if (event.keyCode === 13) {
        let cloneSessions = entities.slice()
        cloneSessions = searchThroughData(search.value, cloneSessions)
        recreateListFunction(cloneSessions)
    }
    })
    return search

}
function createTitlesForEntity(entity_type, minimized) {
    if (entity_type == global.resident) {
        if (minimized) {
            return { id: "Resident ID", username: "Username" }
        }
        return { first_name: "First Name", last_name: "Last Name", age: "Age", group: "# of Groups", friends: "# of Friends", ResidentController: "Caregiver" }
    } else if (entity_type == global.staff) {
        if (minimized) {
            return { first_name: "First Name", last_name: "Last Name" }
        }
        return { first_name: "First Name", last_name: "Last Name", group: "# of Groups", email: "Email" }
    } else if (entity_type == global.friend_field) {
        if (minimized) {
            return { friend_first_name: "First Name", friend_last_name: "Last Name" }
        }
        return { friend_first_name: "First Name", friend_last_name: "Last Name", friend_age: "Age", }
    } else if (entity_type == global.group) {
        if (minimized) {
            return { group_name: "Name" }
        }
        return { group_name: "Name", resident: "# of Residents", staff: "# of Staffs" }
    } else if (entity_type == global.game_entry) {
        if (minimized) {
            return { date: "Date", id: "Game ID", userId: "User ID", gameVideoName: "Video", playing_duration: "Playing Duration" }
        }
        return { date: "Date", id: "Game ID", userId: "User ID", gameVideoName: "Video", start_time: "Start Time", 
                 finish_time: "End Time", playing_duration: "Playing Duration", playback_rate: "Avg. Playback Rate", 
                 pedalling_rate: "Avg. Pedalling Rate" }
    } else if (entity_type == global.video_entry) {
        if (minimized) {
            return { name: "Name" }
        }
        return { id: "ID", name: "Name", length: "Length" }
    } else if (entity_type == global.units) {
        if (minimized) {
            return { id: " Unit ID" }
        }
        return { id: "ID", affiliation_name:"Affiliation Name",EPAU_name:"EPAU's Name"}
    } else if (entity_type == global.affiliation) {
        if (minimized) {
            return { id: "ID" }
        }
        return { id: "ID", affiliation_name: "Affiliation Name", location:"Location"}
    }  else if (entity_type == global.EPAU) {
        if (minimized) {
            return { first_name: "First Name", last_name: "Last Name" }
        }
        return { first_name: "First Name", last_name: "Last Name", email: "Email" }
    } else if (entity_type == global.study) {
        if (minimized) {
            return { first_name: "First Name", last_name: "Last Name" }
        }
        return { id:"studyId", description: "description", Location_IRB: "Location_IRB", Ethics_Protocol_Number:'Ethics_Protocol_Number','headResearcherId':"Head researcher id"}
    } else if (entity_type == global.researcher) {
        if (minimized) {
            return { first_name: "First Name", last_name: "Last Name" }
        }
        return { id:'researcherId', first_name: "First Name", last_name: "Last Name", email: "Email" }
    } else if (entity_type == global.battleShipUser) {
        return { id: "User ID", username: "Username" }
    } else if (entity_type == global.admin) {
        return { id: "Admin ID", /*username: "Username" */}
    }
}
function createListHTML(entities, titles, listId, thereCanOnlyBeOne, buttonClickFunctionCreator, rowClickFunctionCreator) {
    let scrollableDiv = document.createElement('div')
    // scrollableDiv.setAttribute('class', 'scrollableDiv')
    scrollableDiv.setAttribute('id', listId);

    let data_table = document.createElement('table');
    data_table.setAttribute('class', 'table');
    //titles
    let table_head = document.createElement('thead');
    let head_row = document.createElement('tr');

    //checkbox column
    let th_check = document.createElement('th');
    th_check.setAttribute('id', 'checkbox_column_head');
    th_check.textContent = '';
    head_row.appendChild(th_check);

    let table_body = createBody(entities, titles, listId, thereCanOnlyBeOne, buttonClickFunctionCreator, rowClickFunctionCreator);

    for (let title in titles) {
        // titles[title] eg title = first_name, titles[title] = First Name
        let th = document.createElement('th');
        th.setAttribute('scope', 'col');
        th.textContent = titles[title];
        head_row.appendChild(th);

        th.addEventListener('click', function (event) {
            sortData(entities, title);
            let new_table_body = createBody(entities, titles, listId, thereCanOnlyBeOne, buttonClickFunctionCreator, rowClickFunctionCreator);
            table_body.parentElement.replaceChild(new_table_body, table_body);
            table_body = new_table_body;
        });
    }

    //view button column
    if (buttonClickFunctionCreator) {
        let th_button = document.createElement('th');
        th_button.setAttribute('id', 'button_column_head');
        th_button.textContent = '';
        head_row.appendChild(th_button);
    }

    table_head.appendChild(head_row);

    data_table.appendChild(table_head);
    data_table.appendChild(table_body);

    scrollableDiv.appendChild(data_table)

    return scrollableDiv;
}
// rowClickFunctionCreator doesn't do anything anymore
function createBody(entities, titles, listId, thereCanOnlyBeOne, buttonClickFunctionCreator, rowClickFunctionCreator) {
    //content
    let table_body = document.createElement('tbody');
    table_body.classList.add('list-body');

    entities.forEach(entity => {
        let data_row = document.createElement('tr');
        data_row.setAttribute('class', 'table_row');

        // Add your checkbox here
        let checkbox = document.createElement('input');
        checkbox.setAttribute('type', 'checkbox');
        checkbox.setAttribute('class', 'checkbox-' + listId);
        checkbox.addEventListener('click', function (event) {
            if (thereCanOnlyBeOne) {
                $(`input[class="checkbox-${listId}"]`).not(this).prop('checked', false);
            }
            event.stopPropagation();
        });
        if (entity.first_name && entity.last_name) {
            // people
            checkbox.setAttribute('name', entity.id + "$-%-@" + entity.first_name + " " + entity.last_name);
        } else {
            //groups
            checkbox.setAttribute('name', entity.id + "$-%-@" + entity.group_name);
        }

        let checkbox_cell = document.createElement('td');
        checkbox_cell.appendChild(checkbox);
        data_row.appendChild(checkbox_cell);

        // Add titles
        for (let title in titles) {
            let data_cell = document.createElement('td');
            data_cell.textContent = valueFromTitles(title, entity);
            data_row.appendChild(data_cell);
        }

        if (buttonClickFunctionCreator) {
            // Add your view buttons here
            let buttonClickFunction = buttonClickFunctionCreator;
            let view_button = createButton('View', 'btn btn-outline-info');
            view_button.addEventListener('click', async function (event) {
                await buttonClickFunctionCreator(entity);
                event.stopPropagation();
            });

            let button_cell = document.createElement('td');
            button_cell.appendChild(view_button);
            data_row.appendChild(button_cell);
        }

        let rowClickFunction = rowClickFunctionCreator(entity);

        data_row.addEventListener('click', function (event) {
            if (rowClickFunction) { rowClickFunction(checkbox.checked); }
            checkbox.click();
        });

                 // if resident, add link to profile board
                if (entity.user_type === global.resident ) {
                    data_row.addEventListener('click', async function (event) {
                        await buttonClickFunctionCreator(entity);
                    });
                }
        
                // appendChild
        table_body.appendChild(data_row);
    });

    return table_body;
}

function valueFromTitles(title, entity) {
    if (title == global.group || title == global.resident || title == global.staff || title == "friends") {
        return entity[title].length

    } else if (title == 'friend_first_name') {
        return entity['friend']['first_name']
        
    } else if (title == 'friend_last_name') {
        return entity['friend']['last_name']

    } else if (title == 'age') {
        if (entity[title] == -1) {
            return "N/A"
        } else {
            return calculateAge(entity['birth_date']);
        }

    } else if(title == 'dateReceived'||title =='dateReturned'){ //for session entries
        return moment(entity[title]).format('MM/DD/YY');

    }else if(title == 'date'){ //for session entries
        return moment(entity['start_time']).format('MM/DD/YY');

    } else if(title == 'userId'){
        return entity['residentId'];

    } else if(title == 'start_time'||title == 'finish_time'){
        return moment(entity[title]).format('hh:mm:ss');

    }  else if(title == 'playing_duration'){
        return moment(entity['finish_time']).diff(moment(entity['start_time']), 'minutes') + ' Mins';

    } else if(title == 'playback_rate'){
        return (entity['video_stop_time_in_seconds']).toPrecision(4) + ' FPS';

    } else if(title == 'pedalling_rate'){
        return (entity['pedals_per_second'] * 60).toPrecision(4) + ' RPM';

    } else if(title == 'affiliation_name'){
        if(entity['affiliation']){
            return entity['affiliation'].affiliation_name
        }
        return entity['affiliation_name']
 
    }else if(title == 'EPAU_name'){
        if(entity['EPAU']){
            return entity['EPAU'].first_name +  entity['EPAU'].last_name 
        }

    }  else {
        return entity[title]
    }
}

function sortData(data, title) {
    data.sort((a, b) => {
        if (valueFromTitles(title, a) > valueFromTitles(title, b)) {
            return 2
        } else if (valueFromTitles(title, a) == valueFromTitles(title, b)) {
            return 1
        } else {
            return -1
        }
    })
}

function createModalForActions(id, title, body, okayFunction) {
    let new_modal = document.createElement('div');
    new_modal.setAttribute('class', 'modal');
    new_modal.setAttribute('data-backdrop', 'false');
    new_modal.setAttribute('id', id);
    new_modal.setAttribute('role', 'dialog');
    new_modal.setAttribute('style', "background-color: rgba(0, 0, 0, 0.5);");

    new_modal.addEventListener('click', function (event) {
        $(event.target).modal('hide');
    });

    let modal_dialog = document.createElement('div');
    modal_dialog.setAttribute('class', 'modal-dialog listModalDialog');
    modal_dialog.setAttribute('role', 'document');

    let modal_content = document.createElement('div');
    modal_content.setAttribute('class', 'modal-content listModalContent');

    let modal_header = document.createElement('div');
    modal_header.setAttribute('class', 'modal-header');

    let modal_title = document.createElement('h5');
    modal_title.setAttribute('class', 'modal-title');
    modal_title.textContent = title;

    let close_button = document.createElement('button');
    close_button.setAttribute('class', 'close');
    close_button.setAttribute('data-dismiss', 'modal');
    close_button.setAttribute('aria-label', 'Close');
    close_button.textContent = 'x';


    // let modal_body = document.createElement('div');
    // modal_body.setAttribute('class', 'modal-body');

    // let modal_text = document.createElement('p');
    // modal_text.textContent = text;

    let modal_footer = document.createElement('div');
    modal_footer.setAttribute('class', 'modal-footer');
    let acceptButton = document.createElement('button')
    acceptButton.textContent = "Okay"
    acceptButton.addEventListener('click', async (e) => {
        try {
            await okayFunction()
        } catch (e) {
            console.log(e)
        }
    })
    modal_footer.appendChild(acceptButton)
    // buttons_array.forEach(element => {
    //     modal_footer.appendChild(element);
    // });

    // modal_body.appendChild(modal_text);

    modal_header.appendChild(modal_title);
    modal_header.appendChild(close_button);

    modal_content.appendChild(modal_header);
    modal_content.appendChild(body);
    modal_content.appendChild(modal_footer);

    modal_dialog.appendChild(modal_content);

    new_modal.appendChild(modal_dialog);

    return new_modal;
}
function get_checked_names_and_ids(listId) {
    let selectedKeys = [];
    $("." + "checkbox-" + listId).each(function (i, v) {
        if (v.checked) {
            console.log(v)
            let string = v.name.split("$-%-@")
            let id = string[0]
            let name = string[1]
            selectedKeys.push({
                id: id,
                name: name
            })
        }
    })
    return selectedKeys;
}

async function addToGroup(user_type) {
    try {
        // Get users
        let selected_users = get_checked_names_and_ids(global[`list_id_main_${user_type}`])
        let selected_user_ids = []
        selected_users.forEach((r) => {
            selected_user_ids.push(r.id)
        })

        // display modal's title based on number of users
        if (selected_users.length == 0) {
            alert(`Please select a ${user_type} to add to a group`)
            return
        }
        // Create modal for adding displaying groups
        let groups = await getWithinAffiliationAll(global.group)
        let group_table = await createListForEntity(global.list_id_main_groups_modal, global.group, groups, true, true, () => { });
        group_table.classList.add('modal-body');

        let title = ""
        if (selected_users.length == 1) {
            title = `Add ${selected_users[0].name} to a group`
        } else if (selected_users.length == 2) {
            title = `Add ${selected_users[0].name} and ${selected_users[1].name} to a group`
        } else {
            title = `Add ${selected_users[0].name}, ${selected_users[1].name}, and ${selected_users.length - 2} others to a group`
        }


        // Create it if not already made
        let group_modal = createModalForActions(global[`list_id_main_${user_type}_modal`], title, group_table, async () => {
            try {
                // Send requests
                let selected_groups = get_checked_names_and_ids(global.list_id_main_groups_modal)
                if (selected_groups.length == 0) {
                    alert("Please select a group")
                    return
                }
                console.log(selected_user_ids)
                await addToGroupDataCall(user_type, selected_groups[0].id, selected_user_ids)
                displayModalMessage("Success", "The users have been added to the group")
                window.$(`#${global[`list_id_main_${user_type}_modal`]}`).modal('hide');

            } catch (e) {
                // throw e THROWING HERE goes to the onclick in list.js
                console.log(e)
                displayModalMessage('Error', 'An error occurred. Please try again later.');
            }
        })
        // Check if already created modal
        if (document.getElementById(global[`list_id_main_${user_type}_modal`])) {
            // Replace
            document.getElementById(global[`list_id_main_${user_type}_modal`])
                .parentElement.replaceChild(group_modal, document.getElementById(global[`list_id_main_${user_type}_modal`]))
            $(`#${global[`list_id_main_${user_type}_modal`]}`).modal('show');
        } else {
            // Append new
            document.getElementById('modal-parent').appendChild(group_modal)
            $(`#${global[`list_id_main_${user_type}_modal`]}`).modal();
        }


    } catch (e) {
        console.log(e)
        displayModalMessage('Error', 'An error occurred. Please try again later.');
    }
}
async function deleteMany(user_type, entities, refreshFunction) {
    try {
        // Get users
        let selected_users = get_checked_names_and_ids(global[`list_id_main_${user_type}`])
        let selected_user_ids = []
        let toDeleteEntities = []
        selected_users.forEach((r) => {
            // If deleting residents need to check if any of them are linked to caregivers
            let cannotDeleteIds = []

            entities.forEach((e) => {
                if (e.id == r.id) {
                    toDeleteEntities.push(e)
                    if (e.ResidentControllerId && user_type == global.resident) {
                        cannotDeleteIds.push[e.id]
                    }
                }

            })
            if (cannotDeleteIds.length != 0) {
                throw Error("Cannot delete residents who are linked to a caregiver.")
            }

            selected_user_ids.push(r.id)
        })

        // display modal's title based on number of users
        if (selected_users.length == 0) {
            alert(`Please select a ${user_type} to delete`)
            return
        }
        // Create modal for adding displaying groups
        let user_to_delete_table = await createListForEntity(global[`delete_id_confirmation_${user_type}_modal`], user_type, toDeleteEntities, true, true, () => { });
        let title = ""
        if (selected_users.length == 1) {
            title = `Are you sure you want to delete ${selected_users[0].name}?`
        } else if (selected_users.length == 2) {
            title = `Are you sure you want to delete ${selected_users[0].name} and ${selected_users[1].name}?`
        } else {
            title = `Are you sure you want to delete ${selected_users[0].name}, ${selected_users[1].name}, and ${selected_users.length - 2} other(s)?`
        }
        // Check if already created modal
        // Create it if not already made
        let action_modal = createModalForActions(global[`list_id_main_${user_type}_modal_delete`], title, user_to_delete_table, async () => {
            try {
                // Send requests
                // let selected_groups = get_checked_names_and_ids(global[`delete_id_confirmation_${user_type}_modal`])
                // if (selected_users.length == 0) {
                // alert("Please select a group")
                // return
                // }
                // await addToGroup(user_type, selected_groups[0].id, selected_user_ids)
                // displayModalMessage("Success", "The users have been added to the group")
                // window.$(`#${global[`list_id_main_${user_type}_modal`]}`).hide();
                await deleteManyDataCall(user_type, selected_user_ids)
                displayModalMessage("Success", "The users have been deleted")
                window.$(`#${global[`list_id_main_${user_type}_modal_delete`]}`).modal('hide');
                refreshFunction()
            } catch (e) {
                console.log(e)
                // throw e THROWING HERE goes to the onclick in list.js
                displayModalMessage('Error', 'An error occurred. Please try again later.');
            }
        })


        // Check if already created modal
        if (document.getElementById(global[`list_id_main_${user_type}_modal_delete`])) {
            // Replace
            document.getElementById(global[`list_id_main_${user_type}_modal_delete`])
                .parentElement.replaceChild(action_modal, document.getElementById(global[`list_id_main_${user_type}_modal_delete`]))
            $(`#${global[`list_id_main_${user_type}_modal_delete`]}`).modal('show');
        } else {
            // Append new
            document.getElementById('modal-parent').appendChild(action_modal)
            $(`#${global[`list_id_main_${user_type}_modal_delete`]}`).modal();

        }

    } catch (e) {
        console.log(e)
        displayModalMessage('Error', 'An error occurred. Please try again later. ' + e.message);
    }
}