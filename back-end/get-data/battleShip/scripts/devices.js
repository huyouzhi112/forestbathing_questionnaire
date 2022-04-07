async function loadDevices(){
    const userType = localStorage.getItem('userType')
    let body_pane = document.getElementById('body_pane');
    body_pane.innerHTML = ''; 
    body_pane.appendChild(createTab())
    body_pane.appendChild(createUnitTabContent())
    body_pane.appendChild(createEquipmentTabContent())

    await init()
    document.getElementsByClassName("tablinks")[0].click()
}

function createTab(){
    let tab = document.createElement('div')
    tab.classList.add('tab')
    tab.innerHTML = ''
    tab.appendChild(getButton('tablinks',(event)=>openItem(event, 'Units'),'Units'))
    tab.appendChild(getButton('tablinks',(event)=>openItem(event, 'Equipments'),'Equipments'))
    return tab;
}

function getButton(classID,clickEvent,name){
    let btn = document.createElement('button')
    btn.setAttribute('class',classID)
    btn.addEventListener('click',clickEvent)
    btn.textContent = name
    return btn
}
function getLabel(name){
    let label = document.createElement('label')
    label.innerHTML = name
    return label
}
function createUnitTabContent(){
    let parent = document.createElement('div')
    parent.classList.add('tabcontent')
    parent.setAttribute('id','Units')
    parent.innerHTML=''
    let header = document.createElement('h3')
    header.innerHTML = "Add Units"
    parent.appendChild(header)
    let childDiv = document.createElement('div')
    let inputElement = document.createElement('input')
    inputElement.setAttribute('type','text')
    inputElement.setAttribute('id','barcode')
    let selectElement = document.createElement('select')
    selectElement.setAttribute('id','equipment')
    childDiv.appendChild(getLabel('Unit ID'))
    childDiv.appendChild(inputElement)
    childDiv.append(getBreak())
    childDiv.appendChild(getLabel('Type'))
    childDiv.appendChild(selectElement)
    childDiv.append(getBreak())
    childDiv.appendChild(getButton(null,()=>addDevice(),'Add Device'))
    parent.appendChild(childDiv)
    return parent;
}

function getBreak(){
    return document.createElement('br')
}
function createEquipmentTabContent(){
    let parent = document.createElement('div')
    parent.classList.add('tabcontent')
    parent.setAttribute('id','Equipments')
    parent.innerHTML=''
    let header = document.createElement('h4')
    header.innerHTML = "Existing Equipments"
    parent.appendChild(header)
    let list = document.createElement('ul')
    list.setAttribute('id',"equipmentList")
    let childDiv = document.createElement('div')
    childDiv.appendChild(list)
    let header2 = document.createElement('h4')
    header2.innerHTML = "Add new"
    childDiv.appendChild(header2)
    let inputElement = document.createElement('input')
    inputElement.setAttribute('type','text')
    inputElement.setAttribute('id','equipmentName')
    childDiv.appendChild(getLabel('Name'))
    childDiv.appendChild(inputElement)
    childDiv.append(getBreak())
    let coefficientElement = document.createElement('input')
    coefficientElement.setAttribute('type','number')
    coefficientElement.setAttribute('step','any');
    coefficientElement.setAttribute('id','coefficientName')
    childDiv.appendChild(getLabel('Power Coefficient'))
    childDiv.appendChild(coefficientElement)
    childDiv.append(getBreak())
    // sensor
    let bluetoothEnaled = document.createElement('select')
    bluetoothEnaled.setAttribute('id','bluetoothEnabled')
    for (let item of [true,false]) {
        var opt = document.createElement("option");
        opt.value = item;
        opt.innerHTML = item;
        bluetoothEnaled.appendChild(opt)
    }
    childDiv.appendChild(getLabel('Is Bluetooth Enabled'))
    childDiv.appendChild(bluetoothEnaled)
    childDiv.append(getBreak())

    childDiv.appendChild(getButton(null,()=>addType(),'Add Equipment'))
    parent.appendChild(childDiv)
    return parent
}
async function init() {
    const select = document.getElementById('equipment')
    const existingEquipments = document.getElementById('equipmentList')
    select.innerHTML = ''
    existingEquipments.innerHTML = ''
    const response = await getEquipmentTypes();
    for (let item of response.equipmentTypes) {
        var opt = document.createElement("option");
        opt.value = item.name;
        opt.innerHTML = item.name;
        select.appendChild(opt)

        const li_item = document.createElement('li');
        li_item.value = item.name
        li_item.innerHTML = item.name
        existingEquipments.appendChild(li_item)
    }
}
function openItem(evt, item) {
    var i, tabcontent, tablinks;
    tabcontent = document.getElementsByClassName("tabcontent");
    for (i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
    }
    tablinks = document.getElementsByClassName("tablinks");
    for (i = 0; i < tablinks.length; i++) {
        tablinks[i].className = tablinks[i].className.replace(" active", "");
    }
    document.getElementById(item).style.display = "block";
    evt.currentTarget.className += " active";
}

async function addDevice() {
    const unitId = document.getElementById('barcode').value
    const type = document.getElementById('equipment').value
    if (!unitId || !type)
        alert('Enter valid details')
    else {
        const response = await addUnits({ type, unitId })
        alert(response.message)
        document.getElementById('barcode').value = ''
    }
}
async function addType() {
    const name = document.getElementById('equipmentName').value
    const coefficient = document.getElementById('coefficientName').value
    const bluetoothEnabled = document.getElementById('bluetoothEnabled').value
    if (!name || !coefficient)
        alert('Enter valid details')
    else {
        const response = await addEquipment({ name, coefficient, bluetoothEnabled })
        alert(response.message)
        document.getElementById('equipmentName').value = ''
        await init();
    }
}