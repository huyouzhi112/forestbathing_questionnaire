

/* 
entity_type : global.resident
minimized: true false
actions: [{title:"Add to Group", clickFunction:Function(listId)}, "Delete"]
*/
function createListForEntity(listId, entity_type, entities, minimized, thereCanOnlyBeOne, extraFunctionButtons) {
    // const entities = await getWithinAffiliationAll(entity_type)
    const titles = createTitlesForEntity(entity_type, minimized)
    const HTML = createListHTML(entities, titles, listId, thereCanOnlyBeOne, extraFunctionButtons, (checked) => { })
    return HTML;
}
function createAssociatedActions(listId, actions) {
    // console.log(actions)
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

// rowClickFunctionCreator doesn't do anything anymore
function createListHTML(entities, titles, listId, thereCanOnlyBeOne, extraFunctionButtons, rowClickFunctionCreator) {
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

    let table_body = createBody(entities, titles, listId, thereCanOnlyBeOne, extraFunctionButtons, rowClickFunctionCreator);

    for (let title in titles) {
        // titles[title] eg title = first_name, titles[title] = First Name
        let th = document.createElement('th');
        th.setAttribute('scope', 'col');
        th.textContent = titles[title];
        head_row.appendChild(th);

        th.addEventListener('click', function (event) {
            sortData(entities, title);
            let new_table_body = createBody(entities, titles, listId, thereCanOnlyBeOne, extraFunctionButtons, rowClickFunctionCreator);
            table_body.parentElement.replaceChild(new_table_body, table_body);
            table_body = new_table_body;
        });
    }

    //view button column
    if (extraFunctionButtons) {
        extraFunctionButtons.forEach(o => {
            let th_button = document.createElement('th');
            th_button.setAttribute('id', 'button_column_head');
            th_button.textContent = '';
            head_row.appendChild(th_button);
        })

    }

    table_head.appendChild(head_row);

    data_table.appendChild(table_head);
    data_table.appendChild(table_body);

    scrollableDiv.appendChild(data_table)

    return scrollableDiv;
}

function createBody(entities, titles, listId, thereCanOnlyBeOne, extraFunctionButtons, rowClickFunctionCreator) {
    //content
    let table_body = document.createElement('tbody');
    table_body.classList.add('list-body');

    entities.forEach(entity => {
        // console.log(entity)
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

        if (extraFunctionButtons) {
            // console.log(entity)
            extraFunctionButtons.forEach((b) => {
                // Add your view buttons here
                // console.log(b,extraFunctionButtons)
                let buttonClickFunction = b.func(entity);

                let view_button = createButton(b.button_title, 'btn btn-outline-info');
                view_button.addEventListener('click', async function (event) {
                    console.log('being clicked')
                    // event.stopPropagation();
                    // event.preventDefault()
                    await buttonClickFunction();
                });
                // console.log(view_button.onclick)

                let button_cell = document.createElement('td');
                button_cell.appendChild(view_button);
                data_row.appendChild(button_cell);
            })

        }

        let rowClickFunction = rowClickFunctionCreator(entity);

        data_row.addEventListener('click', function (event) {
            if (rowClickFunction) { rowClickFunction(checkbox.checked); }
            checkbox.click();
        });

        /*         // if resident, add link to profile board
                if (entity.user_type === global.resident) {
                    data_row.addEventListener('click', async function (event) {
                        await changeToProfileBoard(entity);
                    });
                }
        
                // appentChild */
        table_body.appendChild(data_row);
    });

    return table_body;
}
function createSearchBar(entities, search_type, recreateListFunction) {
    const searchDiv = document.createElement('div')
    searchDiv.setAttribute("class", "search_bar")
    const search = document.createElement("input")
    search.setAttribute('type', 'text')
    search.setAttribute("placeholder", `Search ${search_type}s`)
    search.addEventListener('keyup', (e) => {
        if (e.code === "Enter") {
            let cloneSessions = entities.slice()
            cloneSessions = searchThroughData(search.value, cloneSessions)
            recreateListFunction(cloneSessions)
        }

    })
    searchDiv.appendChild(search)
    return searchDiv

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
    modal_dialog.style.maxWidth = 'none'//, 'modal-dialog listModalDialog');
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
    close_button.setAttribute('class', 'close');
    acceptButton.setAttribute('data-dismiss', 'modal');
    acceptButton.setAttribute('aria-label', 'Close');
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
            let type = string[2]
            selectedKeys.push({
                id: id,
                name: name,
                type: type
            })
        }
    })
    return selectedKeys;
}
function createCSV(titles, data, type) {
    let csvString = ''
    for (let title in titles) {
        csvString += titles[title] + ','

    }
    csvString += "\n"
    let result = createCSVFromCompleteArray(titles, data, type)
    // console.log(result)
    csvString += result

    let blob = new Blob([csvString], { type: "text/plain;charset=utf-8" })
    saveAs(blob, type + ".csv");
}
/* 
    Array who's values' keys don't change
*/
function createCSVFromCompleteArray(titles, data, type) {
    titles = Object.keys(titles);
    result = ""
    for (const row of data) {
        if (type === "session") {
            for (const key of titles) {
                // need to do this incase there's a comma
                let field = String(row[type][key])
                if (field.includes(',')) {
                    // Do this to escape the commas and quotes
                    field = field.replace(/"/g, '')
                    field = "\"" + field + "\""
                } else if (key == 'misses' || key == 'trials' || key == 'interactions'){
                    field = String(row[key].length)
                }   
                result += field + ',';

            }
            result += "\n";
        } else {
            for (const sub_row of row[type]) {
                for (const key of titles) {
                    // need to do this incase there's a comma
                    let field = String(sub_row[key])
                    if (field.includes(',')) {
                        // Do this to escape the commas and quotes
                        field = field.replace(/"/g, '')
                        field = "\"" + field + "\""
                    }
                    
                    result += field + ',';

                }
                result += "\n";
            }
        }
    }
    return result
}