document.addEventListener('DOMContentLoaded', async function () {
    const userType = localStorage.getItem('userType')
    let body_pane = document.getElementById('body_pane');
    body_pane.innerHTML = '<iframe id="dashboard-iframe" type="text/html" src="../html/device.html" style=\"width:82vw; height:80vh\"></iframe>';
}, false)