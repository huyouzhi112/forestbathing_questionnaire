let filters = {
    leaders: 'ALL-TIME LEADERS',
    improved: 'MOST IMPROVED',
    level: 'BEST BY GAME LEVEL',
    division: 'BEST IN DIVISION',
    gender: 'BEST BY GENDER',
    unitType: 'BEST BY EQUIPMENT'
}

let filterIndex = 0
let subFilterIndex=0

let subFilters=null
async function applyFilter(filter){
    const response = await getLeaderBoard(filter)
    document.getElementById('table')?.remove()
    let body_pane = document.getElementById('body_pane');
    body_pane.appendChild(getTable(response.leaderBoard.sort((a,b)=>b.score-a.score)))
}
async function loadBoard(){
    const resp = await getLeaderBoardFilters()
    subFilters = resp.filters
    let header = document.createElement('h1')
    let headerVal = ''
    let filter = {}
    if(Object.keys(filters).length>filterIndex){
        let key = Object.keys(filters)[filterIndex]
        headerVal += filters[key]
        if(subFilters[key]){
            filter[key] = subFilters[key][subFilterIndex]
            headerVal += ':' + subFilters[key][subFilterIndex]
        }else if(key == "improved"){
            filter['mostImproved'] = true
        }
    }
    header.innerHTML = headerVal
    let body_pane = document.getElementById('body_pane');
    body_pane.innerHTML = '';
    body_pane.appendChild(header);
    await applyFilter(filter) 
    window.setTimeout(()=>{
        let current_key = Object.keys(filters)[filterIndex]
        if(subFilters[current_key] && subFilters[current_key].length>subFilterIndex+1){
            subFilterIndex++
        }else if(Object.keys(filters).length>filterIndex+1){
            filterIndex++
            subFilterIndex = 0
        }else{
            filterIndex = 0
            subFilterIndex = 0
        }
        console.log(filterIndex,subFilterIndex)
        loadBoard()
    },10000)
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
function addHeaders(){
    var tr = document.createElement('tr');
    let headers = ['RANKING','PLAYER',"SCORE"]
    headers.forEach((item,index)=>{
        var th = document.createElement('th');
        if(index == 0)
            th.setAttribute('colspan',2)
        th.innerHTML = item
        tr.appendChild(th)
    })
    return tr
}
function getTable(leaderBoard){
    var table = document.createElement('table');
    table.setAttribute('id','table')
    var tableBody = document.createElement('tbody');
    table.appendChild(tableBody);
    tableBody.appendChild(addHeaders())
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
loadBoard()