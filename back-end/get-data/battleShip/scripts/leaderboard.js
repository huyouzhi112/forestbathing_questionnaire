let filters = {
    leaders: 'ALL-TIME LEADERS',
    improved: 'MOST IMPROVED',
    level: 'BEST BY GAME LEVEL',
    division: 'BEST IN DIVISION',
    gender: 'BEST BY GENDER',
    unitType: 'BEST BY EQUIPMENT'
}
let subFilters=null
async function handleChange (){
    var selectBox = document.getElementById('selectBox');
    document.getElementById('subSelectBox')?.remove()
    var selectedValue = selectBox.options[selectBox.selectedIndex].value;
    if(subFilters[selectedValue]){
        let selectorDiv = document.getElementById('selectorDiv') 
        const select = document.createElement('select')
        select.setAttribute('id','subSelectBox')
        subFilters[selectedValue].forEach(async (item,index)=>{
            let option = document.createElement('option')
            option.value = item
            option.innerHTML = item
            select.appendChild(option)
            if(index==0)
                await applyFilter({[selectedValue]:item})
        })
        select.onchange = async ()=>{
            let subSelectBox = document.getElementById('subSelectBox');
            var subSelectedValue = subSelectBox.options[subSelectBox.selectedIndex].value;
            await applyFilter({[selectedValue]:subSelectedValue})
        }
        selectorDiv.appendChild(select)
    }else{
        let filter = {}
        switch(selectedValue){
            case 'improved':
                filter['mostImproved'] = true
        }
        await applyFilter(filter)
    }
}
async function applyFilter(filter){
    const response = await getLeaderBoard(filter)
    document.getElementById('table')?.remove()
    let body_pane = document.getElementById('body_pane');
    body_pane.appendChild(getTable(response.leaderBoard.sort((a,b)=>b.score-a.score)))
}
async function loadBoard(){
    const resp = await getLeaderBoardFilters()
    subFilters = resp.filters
    let selectorDiv = document.createElement('div')
    selectorDiv.setAttribute('id','selectorDiv')
    const select = document.createElement('select')
    select.setAttribute('id','selectBox')
    select.onchange = handleChange
    Object.keys(filters).forEach(item=>{
        let option = document.createElement('option')
        option.value = item
        option.innerHTML = filters[item]
        select.appendChild(option)
    })
    selectorDiv.appendChild(select)
    let body_pane = document.getElementById('body_pane');
    body_pane.innerHTML = '';
    body_pane.appendChild(selectorDiv);
    const response = await getLeaderBoard({})
    body_pane.appendChild(getTable(response.leaderBoard.sort((a,b)=>b.score-a.score)))   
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