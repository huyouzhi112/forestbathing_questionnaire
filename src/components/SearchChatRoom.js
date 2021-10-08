import React, { useState } from 'react'
import { Link } from "react-router-dom";

export default function SearchChatRoom() {
    const [chatRoomId, setChatRoomId] = useState('')
    
    const handleSetRoom = (event) => {
        setChatRoomId(event.target.value)
    }

    const handleSearchRoom = async (e, num) => {
        e.preventDefault()
        /* socket Io emit connection */
    }

    return (
        <div className="screen-center">
            <p>Search your chat room</p>
            <input
                type="text"
                placeholder="Enter your room id"
                value={chatRoomId}
                onChange={handleSetRoom}
                className="text-input-field"
            />
            <Link to={`/Chat/${chatRoomId}`} className="enter-room-button">
                Join room
            </Link>
        </div>
    )
}