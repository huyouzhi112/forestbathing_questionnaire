<!-- Add group, affiliation id into session data so searching can be easier?-->
<!-- -Change data models for session / OPTIMIZATIONS -->
<!-- index session by affiliation -->
<!-- - Refactoring all login routes session routes -->


<!-- - DOS (solved by uoft server)/.rate limiter -->
<!-- - blacklist JWT??? -->
DONT run node as root user 
- lImit body parser.limit


To do:
- farzad env AWS (on next release);
ssl, tsl
-review token
-user input validation req.body --> helmet could help (if I remember correctly)

-Update error messages- Remove user not found, password not found etc in error codes
-Photos 
-remove async loops
index residents by affiliation, groups by affilaition, staff by affilation
<!-- db.collection.dropIndex("index name"); -->
-excel fix algorithm (null replace, add age, in each ineraction request, add  || )
-change database models 


1. group post, put, group edit staff and res list
2. linked account sent request 
3. admin, resident, staff, user, linked account, researcher,  sign up, put
4. Validator for session post