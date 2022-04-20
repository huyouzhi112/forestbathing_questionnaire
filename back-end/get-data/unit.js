async function displayUnits(){
    try{
        const units = await getPhysicalUnits()
        const table =await createListForEntity(global.list_id_main_units, global.units, units, false, true, null)
        let actions = [{
            title: "Create a new unit",
            clickFunction: async function(){
                let unit = await createPhysicalUnit()
                console.log(unit)
                alert("Successfully created a new unit with id: " + unit.id)
                displayUnits()
            }
        },{
            title: "Rent out a Unit to an Affiliation",
            clickFunction: async function(){
                rentAffiliationUnit(units);
            }
        },{
            title: "Rent out a Unit to an EPAU",
            clickFunction: async function(){
                rentEPAUUnit(units);
            }
        },,{
            title: "Delete Unit",
            clickFunction: async function(){
                deleteUnit(units);
            }
        }
        ]
        
        let actionsDiv = await createAssociatedActions(global.list_id_main_units, actions);
        let body_pane = document.getElementById('body_pane');
        body_pane.innerHTML = '';
        body_pane.appendChild(actionsDiv);
        body_pane.appendChild(table);
    }catch(e){
        console.log(e)
        alert("Error has occurred")
    }
}
async function rentAffiliationUnit(allUnits){
try {
    // Get users
    let selected_users = get_checked_names_and_ids(global.list_id_main_units)
    let selected_user_ids = []
    selected_users.forEach((r) => {
        selected_user_ids.push(r.id)
    })
    // display modal's title based on number of users
    if (selected_users.length == 0) {
        alert(`Please select a unit to rent out`)
        return
    } else if(selected_user_ids.length != 1){
        alert(`You may only select one unit at a time`)
        return
    }
    let unit 
    allUnits.forEach((u)=>{
        if(u.id == selected_user_ids[0]){
            unit = u
        }
    })
    // Create modal for adding displaying groups
    let title = `Are you sure you wish to rent out unit Id: ${unit.id}?`
    let affiliations = await getAffiliations()
    const table = await createListForEntity(global.list_id_main_affiliation, global.affiliation, affiliations, false, true, null)

    // Check if already created modal
    // Create it if not already made
    let action_modal = createModalForActions(global.list_id_main_unit_rent_confirmation, title, table, async () => {
        try {
            // Send requests
            let selected_affs = get_checked_names_and_ids(global.list_id_main_affiliation)
            if (selected_affs.length == 0) {
                alert("Please select an affiliation")
                return
            } else if(selected_affs.length != 1){
                alert("You may only select one affiliation at a time")
                return
            }
            // await addToGroup(user_type, selected_groups[0].id, selected_user_ids)
            // displayModalMessage("Success", "The users have been added to the group")
            // window.$(`#${global[`list_id_main_${user_type}_modal`]}`).hide();
            await rentOutPhysicalUnit(unit.id, global.affiliation, selected_affs[0].id, )

            alert("This unit has been successfully rented by the affiliation")
            window.$(`#${global.list_id_main_unit_rent_confirmation}`).modal('hide');
            displayUnits()
        } catch (e) {
            console.log(e)
            // throw e THROWING HERE goes to the onclick in list.js
            alert('An error occurred. Please try again later.');
        }
    })


    // Check if already created modal
    if (document.getElementById(global.list_id_main_unit_rent_confirmation)) {
        // Replace
        document.getElementById(global.list_id_main_unit_rent_confirmation)
            .parentElement.replaceChild(action_modal, document.getElementById(global.list_id_main_unit_rent_confirmation))
        $(`#${global.list_id_main_unit_rent_confirmation}`).modal('show');
    } else {
        // Append new
        document.getElementById('modal-parent').appendChild(action_modal)
        $(`#${global.list_id_main_unit_rent_confirmation}`).modal();

    }

} catch (e) {
    console.log(e)
    alert('An error occurred. Please try again later.');
}
}
async function rentEPAUUnit(allUnits){
    try {
        // Get users
        let selected_users = get_checked_names_and_ids(global.list_id_main_units)
        let selected_user_ids = []
        selected_users.forEach((r) => {
            selected_user_ids.push(r.id)
        })
        // display modal's title based on number of users
        if (selected_users.length == 0) {
            alert(`Please select a unit to rent out`)
            return
        } else if(selected_user_ids.length != 1){
            alert(`You may only select one unit at a time`)
            return
        }
        let unit 
        allUnits.forEach((u)=>{
            if(u.id == selected_user_ids[0]){
                unit = u
            }
        })

        // Create modal for adding displaying groups
        let title = `Are you sure you wish to rent out unit Id: ${unit.id}?`
        let epaus = await getEPAUs()
        console.log(epaus)
        const table = await createListForEntity(global.list_id_main_EPAU, global.EPAU, epaus, false, true, null)

        // Check if already created modal
        // Create it if not already made
        let action_modal = createModalForActions(global.list_id_main_unit_rent_confirmation, title, table, async () => {
            try {
                // Send requests
                let selected_affs = get_checked_names_and_ids(global.list_id_main_EPAU)
                if (selected_affs.length == 0) {
                    alert("Please select an EPAU")
                    return
                } else if(selected_affs.length != 1){
                    alert("You may only select one EPAU at a time")
                    return
                }
                // await addToGroup(user_type, selected_groups[0].id, selected_user_ids)
                // displayModalMessage("Success", "The users have been added to the group")
                // window.$(`#${global[`list_id_main_${user_type}_modal`]}`).hide();
                await rentOutPhysicalUnit(unit.id, global.EPAU, selected_affs[0].id, )
                alert("This unit has been successfully rented by the EPAU")
                window.$(`#${global.list_id_main_unit_rent_confirmation}`).modal('hide');
                displayData()
            } catch (e) {
                console.log(e)
                // throw e THROWING HERE goes to the onclick in list.js
                alert('An error occurred. Please try again later.');
            }
        })


        // Check if already created modal
        if (document.getElementById(global.list_id_main_unit_rent_confirmation)) {
            // Replace
            document.getElementById(global.list_id_main_unit_rent_confirmation)
                .parentElement.replaceChild(action_modal, document.getElementById(global.list_id_main_unit_rent_confirmation))
            $(`#${global.list_id_main_unit_rent_confirmation}`).modal('show');
        } else {
            // Append new
            document.getElementById('modal-parent').appendChild(action_modal)
            $(`#${global.list_id_main_unit_rent_confirmation}`).modal();

        }

    } catch (e) {
        console.log(e)
        alert('An error occurred. Please try again later.');
    }
}
async function deleteUnit(allUnits){
    try {
        // Get users
        let selected_users = get_checked_names_and_ids(global.list_id_main_units)
        let selected_user_ids = []
        selected_users.forEach((r) => {
            selected_user_ids.push(r.id)
        })
        // display modal's title based on number of users
        if (selected_users.length == 0) {
            alert(`Please select a unit to delete`)
            return
        } else if(selected_user_ids.length != 1){
            alert(`You may only select one unit at a time`)
            return
        }
        let unit 
        allUnits.forEach((u)=>{
            if(u.id == selected_user_ids[0]){
                unit = u
            }
        })

        // Create modal for adding displaying groups
        let title = `Are you sure you wish to delete unit Id: ${unit.id}?`

        // Check if already created modal
        // Create it if not already made
        let action_modal = createModalForActions(global.list_id_main_unit_return_confirmation, title, document.createElement('div'), async () => {
            try {
                // Send requests
                await deletePhysicalUnit(unit.id)
                alert("This unit has been successfully deleted. ")
                window.$(`#${global.list_id_main_unit_return_confirmation}`).modal('hide');
                displayUnits()
            } catch (e) {
                console.log(e)
                // throw e THROWING HERE goes to the onclick in list.js
                alert('An error occurred. Please try again later.');
            }
        })


        // Check if already created modal
        if (document.getElementById(global.list_id_main_unit_return_confirmation)) {
            // Replace
            document.getElementById(global.list_id_main_unit_return_confirmation)
                .parentElement.replaceChild(action_modal, document.getElementById(global.list_id_main_unit_return_confirmation))
            $(`#${global.list_id_main_unit_return_confirmation}`).modal('show');
        } else {
            // Append new
            document.getElementById('modal-parent').appendChild(action_modal)
            $(`#${global.list_id_main_unit_return_confirmation}`).modal();

        }

    } catch (e) {
        console.log(e)
        alert('An error occurred. Please try again later.');
    }
}

