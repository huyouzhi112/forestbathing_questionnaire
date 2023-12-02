// const API_PREFIX = 'http://localhost:3001/api/'
// const BACKEND_URL = "http://localhost:3001"
const API_PREFIX = 'https://api.braintagger.com/api/'
const BACKEND_URL = "https://api.braintagger.com"

let global = {}
global.API_PREFIX = API_PREFIX
global.BACKEND_URL = BACKEND_URL
global.EPAU = "EPAU"
global.ENPAU = "ENPAU"
global.resident = "resident"
global.battleShipUser = "battleShipUser"
global.admin = "admin"
global.staff = "staff"
global.system = "system"
global.group = "group"
global.game_entry = "game_entry"
global.video_entry = "video_entry"
global.units= "units"
global.study = 'study'

global.friend_field = "friends"

global.affiliation  = "affiliation"
global.list_id_main_affiliation = "list_id_main_affiliation"
global.list_id_main_EPAU = "list_id_main_EPAU"
global.list_id_main_resident = "list_id_main_resident"
global.list_id_main_staff = "list_id_main_staff"
global.list_id_main_group = "list_id_main_group"
global.list_id_main_units = "list_id_main_units"
global.list_id_main_affiliation = 'list_id_main_affiliation'
global.list_id_main_resident_profile = "list_id_main_resident_profile"
global.list_id_main_staff_profile = "list_id_main_staff_profile"
global.list_id_main_group_profile = "list_id_main_group_profile"
global.list_id_main_friend_profile = "list_id_main_friend_profile"

global.list_id_main_resident_modal = "list_id_main_resident_modal"
global.list_id_main_staff_modal = "list_id_main_staff_modal"
global.list_id_main_group_modal = "list_id_main_group_modal"

global.list_id_main_resident_modal_delete = "list_id_main_resident_modal_delete"
global.list_id_main_staff_modal_delete = "list_id_main_staff_modal_delete"
global.list_id_main_group_modal_delete = "list_id_main_group_modal_delete"

global.delete_id_confirmation_resident_modal = "delete_id_confirmation_resident_modal"
global.delete_id_confirmation_staff_modal = "delete_id_confirmation_staff_modal"
global.delete_id_confirmation_group_modal = "delete_id_confirmation_group_modal"

global.list_id_main_unit_receival_confirmation = "list_id_main_unit_receival_confirmation"
global.list_id_main_unit_return_confirmation = "list_id_main_unit_return_confirmation"
global.list_id_main_unit_rent_confirmation = "list_id_main_unit_rent_confirmation"
global.list_id_main_unit_return_confirmation = "list_id_main_unit_return_confirmation"
global.physical_unit_status_returned = "Returned"
global.physical_unit_status_renter_awaiting_receival = "Awaiting Receival"
global.physical_unit_status_being_rented = "Being Rented"
global.physical_unit_status_awaiting_return = "Awaiting Return"

global.centivizerpeople = "centivizerpeople"
global.chart_display_frequency = "frequency"
global.chart_display_duration_total = "duration_total"
global.chart_display_duration_average = "duration_average"
global.chart_display_distance_total = "distance_total"
global.chart_display_distance_average = "distance_average"
global.chart_display_maps_usage = "maps from most played to least"

//CSS global variables
//max width of mobile screen
//trim the string property so the integer value can be set as a global variable
let maxMobileScreenSize = getComputedStyle(document.documentElement).getPropertyValue('--mobile-max-screen-width');
maxMobileScreenSize = maxMobileScreenSize.substring(0,maxMobileScreenSize.indexOf('px'));

global.max_mobile_screen_width = parseInt(maxMobileScreenSize);

//routing path names
global.page_tab_home = 'Home';
global.page_tab_users = 'Users';
global.page_tab_staffs = 'Staffs';
global.page_tab_groups = 'Groups';
global.page_tab_data = 'Data';
global.page_tab_media = 'Media';
global.page_tab_tagme = 'Tagme'
global.page_tab_units = 'Units'

global.page_tab_media_feed = 'Media_Feed';
global.page_tab_media_uploads = 'Media_Uploads';

global.game_data = "Game_Data";
global.video_data = "Video_Data";

global.null = 'null';

//max mobile screen size
// let maxMobileScreenSize = getComputedStyle(document.documentElement).getPropertyValue('--mobile-max-screen-size');
// maxMobileScreenSize = maxMobileScreenSize.substring(0,maxMobileScreenSize.indexOf('px'));
// exports.EPAU = "EPAU"
// exports.ENPAU = "ENPAU"
// exports.resident = "resident"
// exports.admin = "admin"
// exports.staff = "staff"
// exports.system = "system"
// exports.centivizerpeople = "centivizerpeople"