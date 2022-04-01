function createMenuItem(item, class_name, isActive) {
    let option = document.createElement('div');
    option.setAttribute('id', 'nav-id-' + item)
    let menu_item_class = 'menu-item non-active-menu-item';
    if (isActive) {
        menu_item_class = 'menu-item active-menu-item';
    }
    option.setAttribute('class', menu_item_class);

    //option.setAttribute('class','menu-item');
    let iElement = document.createElement('i');
    iElement.setAttribute('class', class_name);
    let para = document.createElement('p');
    para.innerText = item;

    option.appendChild(iElement);
    option.appendChild(para);

    return option;

}
var sidebar_items = [];

$(document).ready(function () {
    if(localStorage.getItem('userType') == 'system')
        sidebar_items = [
            {
                item: 'Devices',
                class_name: "fas fa-home ",
                defaultActive: window.location.pathname.includes('index.html')? true: false,
                header_title: "Devices ",
                header_desc: "Welcome to your MyCentivizer Dashboard!",
                onclick: ()=>{
                    if(window.location.pathname.includes('index.html'))
                        loadDevices()
                    else
                        window.location.assign("index.html");
                },
            },
            {
                item: 'Users',
                class_name: "fas fa-user-friends ",
                defaultActive: false,
                header_title: "Profiles ",
                header_desc: "Welcome to your MyCentivizer Dashboard!",
                onclick: loadUsers
            },
            {
                item: 'Dashboard',
                class_name: "fas fa-user-friends ",
                defaultActive: window.location.pathname.includes('dashboard.html')? true: false,
                header_title: "Profiles ",
                header_desc: "Welcome to your MyCentivizer Dashboard!",
                onclick: ()=>{ window.location.assign("dashboard.html");},
            },
            {
                item: 'Leaderboard',
                class_name: 'fas fa-medal',
                defaultActive: window.location.pathname.includes('leaderboard.html')? true: false,
                header_title: "Leaderboard",
                header_desc: "Welcome to your MyCentivizer Dashboard!",
                onclick: ()=>{
                    if(window.location.pathname.includes('leaderboard.html'))
                        loadBoard()
                    else
                        window.location.assign("leaderboard.html");
                }
            }
        ];
    else if(localStorage.getItem('userType') == 'admin')
        sidebar_items = [
            {
                item: 'Users',
                class_name: "fas fa-user-friends ",
                defaultActive: window.location.pathname.includes('index.html')? true: false,
                header_title: "Profiles ",
                header_desc: "Welcome to your MyCentivizer Dashboard!",
                onclick: loadUsers
            },
            {
                item: 'Dashboard',
                class_name: "fas fa-user-friends ",
                defaultActive: window.location.pathname.includes('dashboard.html')? true: false,
                header_title: "Profiles ",
                header_desc: "Welcome to your MyCentivizer Dashboard!",
                onclick: ()=>{ window.location.assign("dashboard.html");},
            },
            {
                item: 'Leaderboard',
                class_name: 'fas fa-medal',
                defaultActive: window.location.pathname.includes('leaderboard.html')? true: false,
                header_title: "Leaderboard",
                header_desc: "Welcome to your MyCentivizer Dashboard!",
                onclick: ()=>{
                    if(window.location.pathname.includes('leaderboard.html'))
                        loadBoard()
                    else
                        window.location.assign("leaderboard.html");
                }
            }
        ];
    else if(localStorage.getItem('userType') == 'user')
        sidebar_items = [
            {
                item: 'Dashboard',
                class_name: "fas fa-user-friends ",
                defaultActive: window.location.pathname.includes('dashboard.html')? true: false,
                header_title: "Profiles ",
                header_desc: "Welcome to your MyCentivizer Dashboard!",
                onclick: ()=>{ window.location.assign("dashboard.html");},
            },
            {
                item: 'Leaderboard',
                class_name: 'fas fa-medal',
                defaultActive: window.location.pathname.includes('leaderboard.html')? true: false,
                header_title: "Leaderboard",
                header_desc: "Welcome to your MyCentivizer Dashboard!",
                onclick: ()=>{
                    if(window.location.pathname.includes('leaderboard.html'))
                        loadBoard()
                    else
                        window.location.assign("leaderboard.html");
                }
            }
        ];
    var sidebar_container = document.getElementById('main-side-bar');
    var logo = document.createElement('img');
    logo.setAttribute('class', 'menu');
    logo.setAttribute('src', '/uploads/logo-1562170203062.png')
    logo.setAttribute('alt', 'logo');
    logo.setAttribute('style', "width:60%");
    sidebar_container.appendChild(logo);

    //create the menu where the sidebar options will appear
    var sidebar_menu = document.createElement('div');
    sidebar_menu.setAttribute('class', 'menu');

    //create the menu items
    sidebar_items.forEach((option) => {
        //create menu item
        var sb_item = createMenuItem(option.item, option.class_name, option.defaultActive);
        sb_item.addEventListener("click", ()=>{
            sb_item_click(option, sb_item);
        })
        sidebar_menu.appendChild(sb_item);
    });
    sidebar_container.appendChild(sidebar_menu);
    if(window.location.pathname.includes('index.html'))
        sidebar_items.find(item=>item.defaultActive == true).onclick()
    else if(window.location.pathname.includes('leaderboard.html'))
        sidebar_items.find(item=>item.item == 'Leaderboard').onclick()
})
function setActiveSidebarItem(item_name) {
    let menu_items = document.querySelector('div.menu').children;

    for (let i = 0; i < menu_items.length; i++) {
        if ('nav-id-' + item_name === menu_items[i].id) {
            if (menu_items[i].classList.contains('non-active-menu-item')) {
                menu_items[i].classList.remove('non-active-menu-item');
                menu_items[i].classList.add('active-menu-item');
            }

        } else {
            if (menu_items[i].classList.contains('active-menu-item')) {
                menu_items[i].classList.remove('active-menu-item');
                menu_items[i].classList.add('non-active-menu-item');
            }
        }
    }
}
function sb_item_click(option, sb_item) {

    let activeMenuItem = document.getElementsByClassName('active-menu-item')[0];
    activeMenuItem.classList.remove('active-menu-item');
    activeMenuItem.classList.add('non-active-menu-item');

    sb_item.classList.remove('non-active-menu-item');
    sb_item.classList.add('active-menu-item');
    option.onclick();
}




