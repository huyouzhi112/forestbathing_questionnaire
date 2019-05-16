$(document).ready(function() {
	$('.multiselect').multiselect();
	//$('.datepicker').datepicker();

});

function nav_collapse(caller,id) {
	$.each($(".menu"),function(i,v) {if(!parseInt(v.dataset.collapsed) && v!==caller) v.click()});
	target=document.getElementById(id);
	if(parseInt(target.dataset.collapsed)) {
		target.style.maxHeight="115px";
		target.dataset.collapsed=0;
		caller.dataset.collapsed=0;
		$(caller).find("i").attr("class","glyphicon glyphicon-triangle-bottom")
	} else {
		target.style.maxHeight="0";
		target.dataset.collapsed=1;
		caller.dataset.collapsed=1;
		$(caller).find("i").attr("class","glyphicon glyphicon-triangle-right")
	}
	
}
titles={};
data=[];

function display_data_table(id,key,titles,data) {
	s="<table class='table'><tr><td></td>";
	for(j in titles) {
		s+="<th>" + titles[j] + "</th>";
	}
	s+="</tr>";
	for(i in data) {
		s+="<tr><td><input type='checkbox' name='"+data[i][key]+"' class='data_table_cb' onchange='data_table_checked(\""+key+"\",\""+data[i][key]+"\");' /></td>";
		for(j in titles) {
			s+="<td>" + data[i][j] + "</td>";
		}
		s+="</tr>";
	}
	s+="</table>";
	document.getElementById(id).innerHTML=s;
}
function data_table_checked(keyname,keyval) {
	selectedKeys=[];
	$(".data_table_cb").each(function(i,v) {if(v.checked) {selectedKeys.push(v.name)}})
	data_table_newset(keyname,selectedKeys);
}

function generate_homescreen_buttons(buttons) {
	s="";
	for(i in buttons) {
		s+="<a class='large-btn' href='"+buttons[i].link+"'><i class='glyphicon glyphicon-"+buttons[i].icon+"'></i><div>"+buttons[i].text+"</div></a>";
	}
	return s;
}