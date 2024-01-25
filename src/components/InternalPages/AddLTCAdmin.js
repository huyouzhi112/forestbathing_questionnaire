import React, { useState, useRef, useEffect} from 'react'
import getCountries from '../../../public/static/countries';

export default function AddLocation(props) {
    const [email, setEmail] = useState("");
    const [location, setLocation] = useState("");
    const [adminType, setAdminType] = useState("");
    const [gameType, setGameType] = useState("");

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
        let loc = await fetch(global.config.BACKEND_URL + "getLocationByAcronym/" + location
                , {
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

        const result = {
            "email": email,
            "admin_type": adminType,
            "locationId": location_id,
            "game_type": gameType
        }

        try {
            let res = await fetch(global.config.BACKEND_URL + "braintagger/ltc/admin/signUpFlow/invite"
                ,{
                    method: "POST",
                    mode: 'cors', // no-cors, cors, *same-origin
                    cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                    credentials: 'same-origin', // include, *same-origin, omit
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': props.token,
                        // 'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    redirect: 'follow', // manual, *follow, error
                    referrer: 'no-referrer', // no-referrer, *client,
                    body: JSON.stringify(result)
                }).then( response => response.json());
        if (res.success) {
            alert("Admin added succesfully")
        } else {
            alert(res.message)
        }
        } catch (error) {
            console.log(e)
            alert("Unable to add admin")
        }
    }
    return (
        <>
        <div className="container-fluid justify-content-center align-itmes-center">
        <h3 className="text-center mt-5 mb-4">Add External Admin</h3>
        </div>
        <form onSubmit={onSubmit} className="row justify-content-md-center" style={{padding: '50px'}}>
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
                <select 
                    placeholder='Game Type'
                    id="gameType" 
                    className="custom-select mb-3"
                    onChange={(e) => {
                        setGameType(e.target.value);
                    }}
                >
                    <option>Choose game type</option>
                    <option value="RWM">2RaceWithMe</option>
                    <option>Braintagger</option>
                    <option>Both</option>
                </select>
                <input type="submit" className="btn btn-success w-100" value="Add Location" />
          </div>
        </form>
        </>
    )

}