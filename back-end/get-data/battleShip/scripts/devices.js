document.addEventListener('DOMContentLoaded', async function () {
    const userType = localStorage.getItem('userType')
    let body_pane = document.getElementById('body_pane');
    body_pane.innerHTML = '<iframe id="dashboard-iframe" type="text/html" src="https://www.braintagger.com:3001/back-end/get-data/battleShip/html/device.html&embedded=true" style=\"width:82vw; height:80vh\"></iframe>';
}, false)