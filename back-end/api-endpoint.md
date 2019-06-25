## **All requests must include Request Headers:**

| Header 	| Type 			| Description 										| Required |
| :---------: 	| :----: 		| :-----------: 									| :------: |
| Bearer 	|  	Authorization	| Automatically set once logged in, (must include token within Authorization Header)		| No  |


--------------------------
## API Endpoints

---
## System Admin Routes
### `GET` /api/systems
Get all system admins in the system

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {system_admin: systems} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `DELETE` /api/systems/:systemID
Delete the system admin ID

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| message 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `POST` /api/systems/signup
Create new system admin account

**Request body:**
| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| superPass     | String        | KJFDSOJFOIDSHOIHGEFONVCVOINOSOIXFDSJFDSOJ3532 | **Yes** |
| username 		| String 		| | **Yes**       |
| password 		| String 		| | **Yes**       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 201 		  | Success 		| JSON {message: 'System admin created successfully', id: researcher._id, username: researcher.username} 	|
| 400         | Bad request | {error: 'No username or password'} |
| 401 		  | Authorization Error 	| Unauthorized message if not include superPass |
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

---

## Session Routes
### `GET` /api/experiential_centivizer/
Get all sessions in database

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {sessions:sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or researcher|




[Go to Top](#api-endpoints)

### `POST` /api/experiential_centivizer/
Post a session

**Request body:**

| Parameter 	| Type 			| Description 										| Required |
| :---------: 	| :----: 		| :-----------: 									| :------: |
| user_id 	    | String 		| Automatically set once logged in, (must include token within Authorization Header)		| No  |
| dateTime 		| Date 		| Time that the game was played| No       |
| settings      | Object 		| Determine by Driving Simulator Team| No  |
| speedEngine 	| Object 		| Determine by Driving Simulator Team| No 	   |
| off_road 	    | Object Array 		| Determine by Driving Simulator Team| No  |
| time_stamps 	| Object Array 			| Determine by Driving Simulator Team| No       |
| NPCs 			|  Object Array 		| Determine by Driving Simulator Team| No       |
| speed_report 	|  Object Array 		|Determine by Driving Simulator Team	| No       |
| collisions 	|  Object Array 		| Determine by Driving Simulator Team| No 	   |
| input_aggregate 		| Object 	| Determine by Driving Simulator Team| No	   |
| interactions 	| Object 		| Determine by Driving Simulator Team		| No       |
| todo_info 	| Object 		| Determine by Driving Simulator Team				| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {msg:"Successfully posted session to your account"} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
<<<<<<< Updated upstream
| 401 		  | Authorization Error 	| Unauthorized message if not user, resident, unuathorized|
=======
| 401 		  | Authorization Error 	| Unauthorized message if not user, resident, unauthorized|
>>>>>>> Stashed changes




[Go to Top](#api-endpoints)


### `GET` /api/experiential_centivizer/user/:userID
Get all sessions from a user

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {session:sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, Linked account linked to user, or User of the session|




[Go to Top](#api-endpoints)

### `GET` /api/experiential_centivizer/resident/:residentID
Get all sessions from a resident

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {session:sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, Linked account linked to resident, staff in charge group that resident is within, admin in charge of affiliation that resident is within, or Resident of the session|




[Go to Top](#api-endpoints)



### `GET` /api/experiential_centivizer/group/:groupID
Get all sessions from residents within a group

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {err,missing,residentIDS,sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, staff in charge group, admin in charge of affiliation that group is within|




[Go to Top](#api-endpoints)



### `GET` /api/experiential_centivizer/affiliation/:affiliationID
Get all sessions from residents within an affiliation

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {err,missing,residentIDS,sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized  message if not system, admin in charge of affiliation|

### `GET` /api/experiential_centivizer/:sessionID
Get a specific session

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {err,missing,residentIDS,sessions} 	|
| 404 		  | Not found 		| Unable to fetch the asset:|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, admin in charge of affiliation of resident, staff in charge of group that resident is within, linked account linked with user or resident, resident or user of the session.|


[Go to Top](#api-endpoints)


-------------------------

## Researcher Routes
### `GET` /api/researchers/
Get all researchers

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {researcher:researchers} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|
<<<<<<< Updated upstream
=======



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)

### `GET` /api/researchers/:researcherID
Get specific researcher

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {researcher:researcher} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or the researcher being queried|
<<<<<<< Updated upstream
=======



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)


### `PUT` /api/researchers/:researcherID
Edit some properties of a researcher account

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| No  |
| last_name 		| String 		| Last name| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {researcher:researcher} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or reseracher being queried|
<<<<<<< Updated upstream
=======



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)


### `DELETE` /api/researchers/:researcherID
Delete a researcher account

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {msg: message: 'Researcher ID: ' + researcher._id + ' deleted successfully'} 	|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|
<<<<<<< Updated upstream
=======



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)

### `POST` /api/researchers/signup
Create a new researcher account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| **Yes**  |
| last_name 		| String 		| Last name| **Yes**       |
| username 		| String 		| Last name| **Yes**       |
| password 		| String 		| Last name| **Yes**       |
| (unique) email 		| String 		| Last name| **Yes**       |
| description 		| String 		| Last name| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {message: 'Research created successfully', id: researcher._id, username: researcher.username} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|
<<<<<<< Updated upstream
=======



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)


### `POST` /api/researchers/login
Login to researcher account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| username 		| String 		| Last name| **Yes**       |
| password 		| String 		| Last name| **Yes**       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {token: token,expiresIn: 3600,userId: user._id}} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if password doesnt match username|
<<<<<<< Updated upstream
=======



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)


### `GET` /api/researchers/resident_data/peddler
Get CSV for all session data of each game

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| route to send make a get request to static csv files from server (still need to be authenticated), Will update everyday	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or researcher|
<<<<<<< Updated upstream
=======



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)

---

## Admin Routes
### `GET` /api/admins/
Get all admins

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|
<<<<<<< Updated upstream
=======



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)

### `GET` /api/admins/:adminID
Get specific admin

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or the admin being queried|




[Go to Top](#api-endpoints)


### `PUT` /api/admins/:adminID
Edit some properties of an admin account

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| No  |
| last_name 		| String 		| Last name| No       |
| middle_name 		| String 		| Middle name| No       |
| age 		| Number 		| Age | No       |
| birth_date 		| String 		| Birthday | No       |
| gender 		| Number 		| Birthday | No       |
| country 		| Number 		| Birthday | No       |
| photo 		| String Array 		| Photo paths, not done yet | No|


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
<<<<<<< Updated upstream
| 401 		  | Authorization Error 	| Unauthorized message if not system or reseracher being queried|
=======
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin being queried|



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)


### `DELETE` /api/admins/:adminID
Delete an admin account

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON { message: 'Admin ID: ' + req.params.adminID + ' deleted successfully', affiliation: 'Admin ID: ' + req.params.adminID + ' deleted from the affiliation successfully'}|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|
<<<<<<< Updated upstream
=======



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)


### `POST` /api/admins/signup
Create a new admin account 

**Request body:**
| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
<<<<<<< Updated upstream
| first_name 	| String 		| First name		| **Yes**  |
| last_name 		| String 		| Last name| **Yes**       |
| username 		| String 		| Last name| **Yes**       |
| password 		| String 		| Last name| **Yes**       |
| (unique) email 		| String 		| Last name| **Yes**       |
| description 		| String 		| Last name| No       |
=======
| first_name 	| String 		| First name		| Yes  |
| last_name 		| String 		| Last name| Yes       |
| username 		| String 		| username | Yes       |
| password 		| String 		| password | Yes       |
| (unique) email 		| String 		| email| Yes       |
| affiliation_id 		| String 		| affiliation, if using a system account, can include affiliation_id| No       |
| country 		| String 		| Country| No       |
| photo 		| String 		| photo path, not implemented yet| No       |
| gender 		| String 		| gender| No       |
| age 		| Number 		|age| No       |
| birth_date 		| String 		|age| No       |



**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {message: 'Admin created successfully', id: admin._id, username: admin.username} 	|
| 500 		  | Internal error 	| Error Message from server |




[Go to Top](#api-endpoints)


### `POST` /api/admins/login
Login to admin account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| username 		| String 		| Last name| Yes       |
| password 		| String 		| Last name| Yes       |
>>>>>>> Stashed changes

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {token: token,expiresIn: 3600,userId: user._id}} 	|
| 500 		  | Internal error 	| Error Message from server |
<<<<<<< Updated upstream
| 401 		  | Authorization Error 	| Unauthorized message if not system|
=======
| 401 		  | Authorization Error 	| Unauthorized message if password doesnt match username|



>>>>>>> Stashed changes

[Go to Top](#api-endpoints)


## Staff Routes
### `GET` /api/staffs/
Get all staffs

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {staff:staff} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|




[Go to Top](#api-endpoints)

### `GET` /api/staffs/:staffID
Get specific staff

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {staff:staff} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, the staff being queried, or a staff within the same affiliation as the staff being queried, or the admin of affiliation that staffID belongs to |




[Go to Top](#api-endpoints)


### `PUT` /api/staffs/:staffID
Edit some properties of an staff account

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| No  |
| last_name 		| String 		| Last name| No       |
| middle_name 		| String 		| Middle name| No       |
| age 		| Number 		| Age | No       |
| birth_date 		| String 		| Birthday | No       |
| gender 		| Number 		| Gender | No       |
| country 		| Number 		| Country | No       |
| photo 		| String Array 		| Photo paths, not done yet | No|


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {staff:staff} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system,admin of the affiliation that staffID belongs to or staff being queried|




[Go to Top](#api-endpoints)


### `DELETE` /api/staffs/:staffID
Delete an staff account


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {message: 'Staff ID: ' + req.params.staffID + ' deleted successfully.', groups: res_groups, affiliation: 'Staff ID: ' + staff._id + ' deleted from Group ID: ' + affiliation._id + ' successfully.'}|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, or admin of affiliation that StaffID belongs to|




[Go to Top](#api-endpoints)


### `POST` /api/staffs/signup
Create a new staff account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| Yes  |
| last_name 		| String 		| Last name| Yes       |
| username 		| String 		| username | Yes       |
| password 		| String 		| password | Yes       |
| (unique) email 		| String 		| email| Yes       |
| affiliation_id 		| String 		| affiliation, if using a system account, can include affiliation_id| No       |
| country 		| String 		| Country| No       |
| photo 		| String 		| photo path, not implemented yet| No       |
| gender 		| String 		| gender| No       |
| age 		| Number 		|age| No       |
| birth_date 		| String 		|age| No       |
| group_ids 		| String Array 		|Group Ids that staff is to be added into| No       |



**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {staff:msg if created,group:msg if each updated,affiliation:msg if updated,Error:{staff:[]}|
| 500 		  | Internal error 	| Error Message from server |
| 401| Authorization error 	| Unauthorized if not system or admin of an affiliation |




[Go to Top](#api-endpoints)


### `POST` /api/staffs/login
Login to staff account 

**Request body:**
| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| username 		| String 		| Last name| **Yes**       |
| password 		| String 		| Last name| **Yes**       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {token: token,expiresIn: 3600,userId: user._id}} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if password doesnt match username|

[Go to Top](#api-endpoints)

### `GET` /api/researchers/resident_data/peddler
Get CSV for all session data of each game

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| route to send make a get request to static csv files from server (still need to be authenticated), Will update everyday	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or researcher|

[Go to Top](#api-endpoints)

---

<<<<<<< Updated upstream
## Affiliation Routes
### `GET` /api/affiliations
Get all affiliations in the system
=======
## Resident Routes
### `GET` /api/residents/
Get all residents
>>>>>>> Stashed changes

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
<<<<<<< Updated upstream
| 200 		  | Success 		| JSON {affiliation: affiliation}	|
| 401 		  | Authorization Error 	| Unauthorized message if not system |
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `POST` /api/affiliations
Create new affiliation

**Request body:**
| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| affiliation_name    | String 	| Last name    | **Yes**       |
| address 		| String 		| Last name    | **Yes**       |
| num_of_units  | Number        | Number of people in this affiliation                  | No |
| num_of_ppl_dementia | Number  | Number of people who is dementia in this affiliation  | No |
| admin_id            | String  | Admin in charge in this affiliation                   | No |
| staff_ids           | Array   | All staffs belong to this affiliation                 | No |
| resident_ids        | Array   | All residents belong to this affiliation              | No |
| groups_ids          | Array   | All groups belong to this affiliation                 | No |
| linked_account_ids  | Array   | All linked accounts (caregivers, family members) who have access to the residents in this affiliation | No |
=======
| 200 		  | Success 		| JSON {resident:resident} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or researcher|




[Go to Top](#api-endpoints)

### `GET` /api/residents/:residentID
Get specific resident
>>>>>>> Stashed changes

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
<<<<<<< Updated upstream
| 200 		  | Success 		| JSON {} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin |

[Go to Top](#api-endpoints)

### `GET` /api/affiliations/:affiliation_id
Get the info of this affiliation
=======
| 200 		  | Success 		| JSON {resident:resident} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, the resident being queried, or a staff within the same affiliation as the resident being queried (though will get a limited information if not in the same group as the resident), or the admin of affiliation that residentID belongs to, or a linked account linked with the residentID |




[Go to Top](#api-endpoints)


### `PUT` /api/residents/:residentID
Edit some properties of an resident account

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| No  |
| last_name 		| String 		| Last name| No       |
| middle_name 		| String 		| Middle name| No       |
| status 		| String 		| Mental Status| No       |
| age 		| Number 		| Age | No       |
| birth_date 		| String 		| Birthday | No       |
| gender 		| Number 		| Gender | No       |
| country 		| Number 		| Country | No       |
| photo 		| String Array 		| Photo paths, not done yet | No|

>>>>>>> Stashed changes

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
<<<<<<< Updated upstream
| 200 		  | Success 		| JSON {affiliation: affiliation} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `PUT` /api/affiliations/:affiliation_id
Update info of this affiliation

**Request body:**
Same as the [`POST` /api/affiliations/](#post-apiaffiliations)
=======
| 200 		  | Success 		| JSON {resident:resident} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system,admin of the affiliation that residentID belongs to or resident being queried|




[Go to Top](#api-endpoints)


### `DELETE` /api/residents/:residentID
Delete an resident account

>>>>>>> Stashed changes

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
<<<<<<< Updated upstream
| 200 		  | Success 		| JSON {affiliation: affiliation} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `DELETE` /api/affiliations/:affiliation_id
Delete this affiliation
=======
| 200 		  | Success 		| JSON {message:resident._id + " was deleted and Affiliation's resident list updated successfuly", groupUpdateMessage: groupAndErrors}|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, or admin of affiliation that ResidentId belongs to|




[Go to Top](#api-endpoints)


### `POST` /api/residents/signup
Create a new resident account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| Yes  |
| last_name 		| String 		| Last name| Yes       |
| username 		| String 		| username | Yes       |
| password 		| String 		| password | Yes       |
| (unique) email 		| String 		| email| Yes       |
| affiliation_id 		| String 		| affiliation, if using a system account, can include affiliation_id| No       |
| country 		| String 		| Country| No       |
| photo 		| String 		| photo path, not implemented yet| No       |
| gender 		| String 		| gender| No       |
| age 		| Number 		|age| No       |
| birth_date 		| String 		|age| No       |
| group_ids 		| String Array 		|Group Ids that resident is to be added into| No       |


>>>>>>> Stashed changes

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
<<<<<<< Updated upstream
| 200 		  | Success 		| message 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `GET` /api/affiliations/:affilition_id/admin
Get the admin of this affiliation
=======
| 200 		  | Success 		| JSON {resident:msg if created,group:msg if each updated,affiliation:msg if updated,Error:{resident:[]}|
| 500 		  | Internal error 	| Error Message from server |
| 401| Authorization error 	| Unauthorized if not system or admin of an affiliation |




[Go to Top](#api-endpoints)


### `POST` /api/residents/login
Login to resident account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| username 		| String 		| Last name| Yes       |
| password 		| String 		| Last name| Yes       |
>>>>>>> Stashed changes

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
<<<<<<< Updated upstream
| 200 		  | Success 		| JSON {admin:admin} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to top](#api-endpoints)

### `GET` /api/affiliations/:affiliation_id/residents
Get all staffs in this affiliation
=======
| 200 		  | Success 		| JSON {token: token,expiresIn: 3600,userId: user._id}} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if password doesnt match username|




[Go to Top](#api-endpoints)


## User Routes
### `GET` /api/users/
Get all users
>>>>>>> Stashed changes

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
<<<<<<< Updated upstream
| 200 		  | Success 		| JSON {admin:admin} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin or staff in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `GET` /api/affiliations/:affiliation_id/staffs
Get all staffs in this affiliation
=======
| 200 		  | Success 		| JSON {user:user} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or researcher|




[Go to Top](#api-endpoints)

### `GET` /api/users/:userID
Get specific user
>>>>>>> Stashed changes

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
<<<<<<< Updated upstream
| 200 		  | Success 		| JSON {staff: staff} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin or staff in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `GET` /api/affiliations/:affiliation_id/groups
Get all groups in this affiliation
=======
| 200 		  | Success 		| JSON {user:user} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, the user being queried, or a linked account linked with the userID |




[Go to Top](#api-endpoints)


### `PUT` /api/users/:userID
Edit some properties of an user account

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| No  |
| last_name 		| String 		| Last name| No       |
| middle_name 		| String 		| Middle name| No       |
| age 		| Number 		| Age | No       |
| birth_date 		| String 		| Birthday | No       |
| gender 		| Number 		| Gender | No       |
| country 		| Number 		| Country | No       |
| photo 		| String Array 		| Photo paths, not done yet | No|
| status 		| String 		| Mental Status| No       |

>>>>>>> Stashed changes

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
<<<<<<< Updated upstream
| 200 		  | Success 		| JSON {group: group} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system or admin in charge of this affiliation |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
=======
| 200 		  | Success 		| JSON {user:user} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system,or user being queried|
>>>>>>> Stashed changes

[Go to Top](#api-endpoints)

---

## Group Routes
### `GET` /api/groups
Get all groups in the system

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {group: group} 	|
| 401 		  | Authorization Error 	| Unauthorized message if not system |
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |

[Go to Top](#api-endpoints)

### `POST` /api/groups
Create new group

[Go to Top](#api-endpoints)

### `GET` /api/groups/:groupID
Get the specific group

[Go to Top](#api-endpoints)

### `PUT` /api/groups/:groupID
Update info of this group

[Go to Top](#api-endpoints)

### `DELETE` /api/groups/:groupID
Delete this group

[Go to Top](#api-endpoints)

### `POST` /api/groups/:groupID/residents/:residentID

[Go to Top](#api-endpoints)

### `DELETE` /api/groups/:groupID/residents/:residentID

[Go to Top](#api-endpoints)

### `POST` /api/groups/:groupID/staffs/:staffID

[Go to Top](#api-endpoints)

### `DELETE` /api/groups/:groupID/staffs/:staffID

<<<<<<< Updated upstream
[Go to Top](#api-endpoints)
=======
### `DELETE` /api/users/:userID
Delete an user account


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON { message:user._id + " was deleted", linkedAccountMessages: accountAndErrors}|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|




[Go to Top](#api-endpoints)


### `POST` /api/users/signup
Create a new user account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| Yes  |
| last_name 		| String 		| Last name| Yes       |
| username 		| String 		| username | Yes       |
| password 		| String 		| password | Yes       |
| (unique) email 		| String 		| email| Yes       |
| country 		| String 		| Country| No       |
| photo 		| String 		| photo path, not implemented yet| No       |
| gender 		| String 		| gender| No       |
| status 		| String 		| Mental status| No       |
| age 		| Number 		|age| No       |
| birth_date 		| String 		|age| No       |
|session_id_cognitive_centivizer|Object|If user played without an account and then makes an account, then add that session to this new account|No|


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {user:user}|
| 500 		  | Internal error 	| Error Message from server |




[Go to Top](#api-endpoints)


### `POST` /api/users/login
Login to User account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| username 		| String 		| Last name| Yes       |
| password 		| String 		| Last name| Yes       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {token: token,expiresIn: 3600,userId: user._id}} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if password doesnt match username|




[Go to Top](#api-endpoints)


## Linked Account Routes
### `GET` /api/linked_accounts/
Get all accounts

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {account:account} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system|




[Go to Top](#api-endpoints)

### `GET` /api/linked_accounts/:linkedAccountID
Get specific account

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {account:account} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, the account being queried, or a user/resident account linked with the linkedAccountID, or admin of an affiliation that account belongs to |




[Go to Top](#api-endpoints)


### `PUT` /api/linked_accounts/:linkedAccountID
Edit some properties of an account

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| No  |
| last_name 		| String 		| Last name| No       |
| middle_name 		| String 		| Middle name| No       |
| age 		| Number 		| Age | No       |
| birth_date 		| String 		| Birthday | No       |
| gender 		| Number 		| Gender | No       |
| country 		| Number 		| Country | No       |
| photo 		| String Array 		| Photo paths, not done yet | No|
| status 		| String 		| Mental Status| No       |


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {account:account} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system,or account being queried|




[Go to Top](#api-endpoints)


### `DELETE` /api/linked_accounts/:linkedAccountID
Delete an user account


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {message:linkedAccount._id + " was deleted", accountAndErrors: accountAndErrors}|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system or account being queried|




[Go to Top](#api-endpoints)


### `POST` /api/linked_accounts/signup
Create a new  account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| Yes  |
| last_name 		| String 		| Last name| Yes       |
| username 		| String 		| username | Yes       |
| password 		| String 		| password | Yes       |
| (unique) email 		| String 		| email| Yes       |
| country 		| String 		| Country| No       |
| photo 		| String 		| photo path, not implemented yet| No       |
| gender 		| String 		| gender| No       |
| status 		| String 		| Mental status| No       |
| age 		| Number 		|age| No       |
| birth_date 		| String 		|age| No       |
|affiliation (do not put in)|String|if logged into, admin, will place new account under admin's affiliation, else if its a unauthorized account, then will have null as affiliation|No|


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {user:user}|
| 500 		  | Internal error 	| Error Message from server |




[Go to Top](#api-endpoints)


### `POST` /api/linked_accounts/login
Login to account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| username 		| String 		| Last name| Yes       |
| password 		| String 		| Last name| Yes       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {token: token,expiresIn: 3600,userId: user._id}} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if password doesnt match username|




[Go to Top](#api-endpoints)


### `POST` /api/linked_accounts/link_user_resident
Link a linkedAccount to a resident or a user.

For resident, must be an admin of an affiliation that contains both resident and linkedAccount, or staff within same group as the resident and same affiliation as the linkedAccount

For user, must use this route as a linked account to send a request to the user by including user_id in the body

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| linked_account_id 		| String 		| linked_account_id that you (admin) want to link with ResidentID| Yes       |
| resident_id 		| String 		| ResidentID that you (admin) want to link with linked_account_id| Yes       |
| user_id 		| String 		| UserID that you (linkedAccount) want to link with| Yes       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| Resident and LinkedAccount are both linked now.	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server, or if these accounts are already linked, You have already sent a request to this user|
| 401 		  | Authorization Error 	| Unauthorized message if not admin of both resident and linkedAccount, or staff within the group of the resident and with a linked account within same affiliation as the staff|




[Go to Top](#api-endpoints)


### `POST` /api/linked_accounts/user_accept/:accept
For user account to accept a request made by linked account from route: /api/linked_accounts/link_user_resident


**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| accept 		| String 		| Should be either "accept", anything else counts as a decline to the request| Yes       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| msg: Successfully rejected request, Successfully accepted request, your accounts are now linked,	|
| 404 		  | Not found 		| Unable to fetch asset, This user has not sent you a request 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not a user|




[Go to Top](#api-endpoints)


### `DELETE` /api/linked_accounts/remove/:linkedAccountID
Remove a linked account from a resident or a user 


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| Successfully removed linking between the accounts 	|
| 500 		  | Internal error 	| Error Message from server,Unable to delink these two accounts |
| 401 		  | Authorization Error 	| Unauthorized message if not a resident or a user|




[Go to Top](#api-endpoints)


## Group Routes
### `GET` /api/groups/
Get all users

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {group:group} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system |




[Go to Top](#api-endpoints)

### `POST` /api/groups/
Create a new group

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| group_name 	| String 		| Name		| Yes  |
| description 		| String 		| Description of group| No|
| staff_ids 		| String Array	| staff_ids | No       |
| resident_ids 		| String Array	| resident_ids | No       |
| affiliation_id 		| String | Only put in if logged in to system| Yes       |


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		|{allStaffAndErrors:allResAndErrors,group: group}|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, or admin |
| 400		  | Authorization Error 	| Missing group_name |




[Go to Top](#api-endpoints)



### `GET` /api/groups/:groupID
Get specific group

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {group:group} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, admin of the group, or a staff within the group |




[Go to Top](#api-endpoints)


### `PUT` /api/groups/:groupID
Edit some properties of a group 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| group_name 	| String 		| Name		| Yes  |
| description 		| String 		| Description of group| No|


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {group:group} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system,or admin of affiliation that group belongs to|




[Go to Top](#api-endpoints)


### `DELETE` /api/groups/:groupID
Delete a group 


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {allStaffAndErrors:allResAndErrors, group: group}|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system, or admin of affiliation that group belongs to |




[Go to Top](#api-endpoints)


Create a new user account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| Yes  |
| last_name 		| String 		| Last name| Yes       |
| username 		| String 		| username | Yes       |
| password 		| String 		| password | Yes       |
| (unique) email 		| String 		| email| Yes       |
| country 		| String 		| Country| No       |
| photo 		| String 		| photo path, not implemented yet| No       |
| gender 		| String 		| gender| No       |
| status 		| String 		| Mental status| No       |
| age 		| Number 		|age| No       |
| birth_date 		| String 		|age| No       |
|session_id_cognitive_centivizer|Object|If user played without an account and then makes an account, then add that session to this new account|No|


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {user:user}|
| 500 		  | Internal error 	| Error Message from server |




[Go to Top](#api-endpoints)




### `POST` /api/groups/:groupID/resident/:residentID
Add a residentID to a groupID

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| Successfully updated resident's groups and group's residents|
| 404 		  | Not found 		| Unable to fetch asset, This resident is already a part of this group 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system,or admin of affiliation that group belongs to|




[Go to Top](#api-endpoints)



### `DELETE` /api/groups/:groupID/resident/:residentID
Remove a residentID from a groupID

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| Successfully updated resident's groups and group's residents|
| 404 		  | Not found 		| Unable to fetch asset, This resident is not apart of this group|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system,or admin of affiliation that group belongs to|




[Go to Top](#api-endpoints)



### `POST` /api/groups/:groupID/staff/:staffID
Add a staffID to a groupID

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| Successfully updated staff's groups and group's staffs|
| 404 		  | Not found 		| Unable to fetch asset, This staff is already a part of this group 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system,or admin of affiliation that group belongs to|




[Go to Top](#api-endpoints)




### `DELETE` /api/groups/:groupID/staff/:staffID
Remove a staffID from a groupID

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| Successfully updated staff's groups and group's staffs|
| 404 		  | Not found 		| Unable to fetch asset, This staff is not apart of this group|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unauthorized message if not system,or admin of affiliation that group belongs to|




[Go to Top](#api-endpoints)



>>>>>>> Stashed changes
