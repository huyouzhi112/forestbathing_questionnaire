import React, { useState } from 'react'

export default function SearchChatRoom(props) {
    const [chatNumber, setChatNumber] = useState('')

    const handleSearch = async (e) => {
        e.preventDefault()
        
        props.history.push('/')
    }

    return (
        <div>
            <h1>Search chat room</h1>
        </div>
    

    )
}