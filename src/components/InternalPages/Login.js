import React, { useState, useRef} from 'react'
import "./Login.css"

export default function Login(props) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loginType, setLoginType] = useState("centivizerAdmin");
    const [token, setToken] = useState("");

    const login = async function (username, password, path) {
        let response = await fetch(global.config.BACKEND_URL + `${path}/login`, {
            method: 'POST', // *GET, POST, PUT, DELETE, etc.
            mode: 'cors', // no-cors, cors, *same-origin
            cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
            credentials: 'same-origin', // include, *same-origin, omit
            headers: {
                'Content-Type': 'application/json',
                // 'Authorization': token
                // 'Content-Type': 'application/x-www-form-urlencoded',
            },
            redirect: 'follow', // manual, *follow, error
            referrer: 'no-referrer', // no-referrer, *client,
            body: JSON.stringify({
                username: username,
                password: password
            })
        })
        const theresponse = await response.json()
        console.log(theresponse);
        if (theresponse.success) {
            setToken("Bearer " + theresponse.token);
            localStorage.setItem("researchToken","Bearer " + theresponse.token);
            localStorage.setItem("username", username);
            alert("You have logged in.");
        } else {
            alert("Login failed");
        }
    }

    const loginSubmit = async (event) =>{
        event.preventDefault();
        try {
            await login(username, password, loginType)
            // alert("Successfully Logged In")
            props.handleDataFromChild(localStorage.getItem("researchToken"), localStorage.getItem("username"));
        } catch (e) {
            console.log(e);
            alert("Unable to Login")
        }
    }

    const signoutSubmit = async (event) =>{
        event.preventDefault();
        try {
            localStorage.removeItem("researchToken");
            localStorage.removeItem("username");
            alert("Successfully Sign Out");
            props.handleDataFromChild("", "");
        } catch (e) {
            console.log(e);
            alert("Unable to Sign Out");
        }
    }

    return (
        <>
        {!props.token ? 
        <div>
            <div className="container-fluid justify-content-center align-itmes-center">
            <h2 className="text-center display-4 mt-5 mb-4">LOGIN</h2>
            </div>
            <form onSubmit={loginSubmit} className="row justify-content-md-center">
                <div className="col-6">
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="Username"
                        onChange={(e) => {
                            setUsername(e.target.value);
                        }}
                    />
                    <input
                        type="password"
                        className="form-control mb-3"
                        placeholder="Password"
                        onChange={(e) => {
                            setPassword(e.target.value);
                        }}
                    />
                    <select 
                        id="logintype" 
                        className="custom-select mb-3"
                        onChange={(e) => {
                            setLoginType(e.target.value);
                        }}
                    >
                        <option value="centivizerAdmin">Centivizer Admin</option>
                        <option value="system">System</option>
                    </select>
                    <input type="submit" className="btn btn-success w-100" value="LOGIN" />
                </div>
            </form>
        </div>
        :
        <div>
            <div className='container-fluid justify-content-center align-itmes-center row mt-3'>
            <h4 className="d-flex justify-content-center align-items-center signout-title mr-1">{props.username}</h4>
            <form onSubmit={signoutSubmit} className="">
            <input type="submit" className="btn btn-dark ml-1" value="SIGN OUT" />
            </form>
            </div>
            <hr></hr>
        </div>
        }
        </>
    )

}