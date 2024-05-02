import React, { useState, useRef, useEffect} from 'react'

export default function AddLTCAdmin(props) {
    const [email, setEmail] = useState("");
    const [location, setLocation] = useState("");
    const [adminType, setAdminType] = useState("");
    const [locations, setLocations] = useState([])

    const getLocations = async () => {
        try {
            let res = await fetch(global.config.BACKEND_URL + "getLocations", {
                method: 'GET', // *GET, POST, PUT, DELETE, etc.
                mode: 'cors', // no-cors, cors, *same-origin
                cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                credentials: 'same-origin', // include, *same-origin, omit
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': props.token,
                },
                redirect: 'follow', // manual, *follow, error
                referrer: 'no-referrer', // no-referrer, *client,
            }).then( response => response.json());

            setLocations(res.locations)

        } catch (e) {
            console.log(e);
            alert("Unable to get locations")
        }
    }

    const onSubmit = async (e) => {
        e.preventDefault()

        try {
            let loc = await fetch(global.config.BACKEND_URL + "getLocationByAcronym/" + location,
                {
                    method: "GET",
                    mode: 'cors', // no-cors, cors, *same-origin
                    cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                    credentials: 'same-origin', // include, *same-origin, omit
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': props.token,
                        // 'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    redirect: 'follow', // manual, *follow, error
                    referrer: 'no-referrer'
                }).then( response => response.json());

            let location_id = loc.locationId;
            const body = {
                "email": email,
                "admin_type": adminType,
                "locationId": location_id,
            }

            let locationInfo = await fetch(global.config.BACKEND_URL + "getLocation/" + location_id,
                {
                    method: "GET",
                    mode: 'cors', // no-cors, cors, *same-origin
                    cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                    credentials: 'same-origin', // include, *same-origin, omit
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': props.token,
                        // 'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    redirect: 'follow', // manual, *follow, error
                    referrer: 'no-referrer'
                }).then( response => response.json());
            
            if (locationInfo.location.location_type === "Braintagger") {
                await callBraintaggerAPI(body);
            }
            else if (locationInfo.location.location_type === "2RaceWithMe") {
                await call2RaceWithMeAPI(body);
            }
            else if (locationInfo.location.location_type === "Both") {
                await Promise.all([callBraintaggerAPI(body), call2RaceWithMeAPI(body)]);
            } 
            else {
                throw new Error("Invalid location type");
            }
        } catch (error) {
            console.log(e)
            alert("Unable to add admin")
        }
    }

    const callBraintaggerAPI = async (body) => {
        await fetch(global.config.BACKEND_URL + "braintagger/ltc/admin/signUpFlow/invite", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
                'Authorization': props.token,
            },
            body: JSON.stringify(body),
        });
    }

    const call2RaceWithMeAPI = async (body) => {
        await fetch(global.config.BACKEND_URL + "/toRaceWithMe/ltc/admin/signUpFlow/invite", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
                'Authorization': props.token,
            },
            body: JSON.stringify(body),
        });
    }

    return (
        <>
        <div className="container-fluid justify-content-center align-itmes-center">
        <h3 className="text-center mt-5 mb-4">Add External Admin</h3>
        </div>
        <form onSubmit={onSubmit} className="row justify-content-md-center" style={{padding: '0 50px'}}>
            <div className="col-6">
                <input
                    type="email"
                    className="form-control mb-3"
                    placeholder="Admin email"
                    onChange={(e) => {
                        setEmail(e.target.value);
                    }}
                />
                <select 
                    placeholder='Admin Type'
                    id="admin_type" 
                    className="custom-select mb-3"
                    onChange={(e) => {
                        setAdminType(e.target.value);
                    }}
                >
                    <option>Choose admin type</option>
                    <option>Manager</option>
                    <option>Staff</option>
                </select>

                <select 
                    placeholder='Country'
                    id="country" 
                    className="custom-select mb-3"
                    onChange={(e) => {
                        setLocation(e.target.value);
                    }}
                    onClick={(e)=>{
                        getLocations();
                    }}
                >
                    <option>Choose location(acronymn)</option>
                    {
                    locations.map((x,y) => 
                        <option key={y}>{x["acronym"]}</option> )
                    }
                </select>
                <input type="submit" className="btn btn-success w-100" value="Add External Admin" />
          </div>
        </form>
        </>
    )

}
