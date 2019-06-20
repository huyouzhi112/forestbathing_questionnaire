### `POST` /api/experiential_centivizer/
Post a session

**Request body:**

| Parameter 	| Type 			| Description 										| Required |
| :---------: 	| :----: 		| :-----------: 									| :------: |
| user_id 	| String 		| Automatically set once logged in, (must include token within Authorization Header)		| No  |
| dateTime 		| Date 		| Time that the game was played| No       |
| settings | Object 		| Determine by Driving Simulator Team| No  |
| speedEngine 	| Object 		| Determine by Driving Simulator Team| No 	   |
| off_road 	| Object Array 		| Determine by Driving Simulator Team| No  |
| time_stamps 	| Object Array 			| Determine by Driving Simulator Team| No       |
| NPCs 			|  Object Array 		| Determine by Driving Simulator Team| No       |
| speed_report 		|  Object Array 		|Determine by Driving Simulator Team	| No       |
| collisions 	|  Object Array 		| Determine by Driving Simulator Team| No 	   |
| input_aggregate 		| Object 	| Determine by Driving Simulator Team| No	   |
| interactions 	| Object 		| Determine by Driving Simulator Team		| No       |
| todo_info 	| Object 		| Determine by Driving Simulator Team				| No       |

**Response return: For User**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| Resident object 	|
| 400 		  | Bad request 	| No username 		|
| 404 		  | Not found 		| User not found 	|
| 500 		  | Internal error 	| Error from server |

**Response return: For Resident**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| Resident object 	|
| 400 		  | Bad request 	| No username 		|
| 404 		  | Not found 		| Group not found 	|
| 500 		  | Internal error 	| Error from server |

**Response return: For Unauthorized**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| Resident object 	|
| 400 		  | Bad request 	| No username 		|
| 404 		  | Not found 		| Group not found 	|
| 500 		  | Internal error 	| Error from server |

[Go to Top](#api-endpoints)
