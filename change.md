change group_id in user.js model to array


may want to make status, photo audio array
// What should be in detailed vs non detailed? for groups.js



create token and store in cookie, send back as httponly 

create groups for family/physician/regular user    


...
csrf: WHEN SOMEONE USES YOUR COOKIE THAT IS SENT AUTOMATICALLY BY BROWSER TO DO STUFF
csrf prevention: don't use cookies, or if do use cookies need to add form token
XSS: when someone does intercetioins to requests and takes cookies/authentication method:
xxs prevention: encode url parameters, html parameters, css parameters, make cookies http only and adding ssl, secure




if use jwt, xss prevented by having forms have user input escaped, ie using a good framework
csrf is prevented by just having local storage because not stored as a cookie that is sent automatically


if use cookies, xss prevented by sending with http only, and adding ssl , secure
csrf is prevented by using samesite, and adding form token in cookie header and body, unique for each  request




....
do they update reference objectid when deleting object

do return within for loop stop the for loop?? group.js

.then for deleting cognitive centiver.js


Admin.js since the admin sign up doesn't include affiliation id, when the affiliation is being created, admin.affiliation_id needs to be updated

Dont populate, use embedded


Should groups have to have affiliationId'



cognitive centiverzer fix get sesions residentID




What session Data are we collecting for xsl sheet

For groups, should there be a route to just add new users easily, or just keep the PUT route


Affiliation.js, Admin should be allowed to add their own affiliation