async function loadBoard(){
    const header = document.createElement('h2')
    header.innerHTML = 'ALL TIME LEADERS'
    let body_pane = document.getElementById('body_pane');
    body_pane.innerHTML = '';
    body_pane.appendChild(header);
    const response = await getLeaderBoard()
    body_pane.appendChild(getTable(response.leaderBoard.sort((a,b)=>b.score>a.score)))
    // const table =await createListForEntity("resident", global.battleShipUser, response.users, true, true,  async (entity) =>{
    //     localStorage.setItem("usernameID", entity.username);
    //     localStorage.setItem("entityType",global.battleShipUser)
    //     localStorage.setItem("longUserID", entity.id);
    //     window.location.assign("dashboard.html");
    // } ) 
    
}
function getTd(value){
    var td = document.createElement('td');
    td.appendChild(value);
    return td
}
function getIndicator(hasImproved){
    let className = null
    switch(hasImproved){
        case 'NONE':
            className = 'fa fa-circle none-color fa-1x'
            break
        case 'YES':
            className = 'fa fa-sort-up yes-color fa-5x'
            break
        case 'NO':
            className = 'fa fa-sort-down no-color fa-5x'
    }
    let iElement = document.createElement('i');
    iElement.setAttribute('class', className);
    return iElement
}
function getTable(leaderBoard){
    var table = document.createElement('table');
    var tableBody = document.createElement('tbody');
    table.appendChild(tableBody);
    for (var i=0; i<leaderBoard.length; i++){
        var tr = document.createElement('tr');
        tableBody.appendChild(tr);
        tr.appendChild(getIndicator(leaderBoard[i].hasImproved))
        tr.appendChild(getTd(document.createTextNode(i+1)));
        tr.appendChild(getTd(document.createTextNode(leaderBoard[i].username)));
        tr.appendChild(getTd(document.createTextNode(leaderBoard[i].score)));
        
    }
    return table
}