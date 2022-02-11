document.addEventListener('DOMContentLoaded', async function () {
    await init()
}, false)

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
    if (!name)
        alert('Enter valid details')
    else {
        const response = await addEquipment({ name })
        alert(response.message)
        document.getElementById('equipmentName').value = ''
        await init();
    }
}