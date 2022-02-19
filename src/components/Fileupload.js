import React, { useState } from 'react';
import { uploadFile } from '../api-calls/data-api-call'

export default function Fileupload() {
    const [selectedFile, setSelectedFile] = useState();
	const [isSelected, setIsSelected] = useState(false);

    const changeHandler = (event) => {
		setSelectedFile(event.target.files[0]);
		setIsSelected(true);
	};

	const handleClickSubmit = async () => {
        console.log("selected file:", selectedFile)
        
        let user_id = localStorage.getItem("_id");

        // upload video
        console.log("submit video to s3 bucket")
        if (selectedFile) {
            try {
                const upload_time = Date.now().toString()
                const filename = selectedFile.name.split('.')[0] + '_' + upload_time + '.' + selectedFile.name.split('.')[1]
                console.log(filename)
                console.log(selectedFile)
                const filepath = "2racewithmePWA/public/" + selectedFile.type.split('/')[0] + "s/" + user_id + "/"
                const res = await uploadFile(selectedFile.type, filename, filepath, selectedFile, 'placeholder');
                console.log(res);
                if (res) {
                    alert("upload file success!")
                }else{
                    alert("upload file fail, please upload again!")
                }
            } catch (e) {
                console.log(e);
            }
        } else {
            alert("please upload file before submit")
            return;
        } 
	};

    return (
        <div className="file-upload-container">
            <div className="fileupload-container" style={{ maxWidth: '500px', margin: "20px auto" }}>
            <div>
                <img src="/asset/upload-icon.svg" id='upload-icon' />   
            </div>
			<input type="file" name="file" accept="video/*, audio/*" onChange={changeHandler} />
			{isSelected ? (
				<div>
					<p>Filename: {selectedFile.name}</p>
					<p>Filetype: {selectedFile.type}</p>
					<p>Size in bytes: {selectedFile.size}</p>
					<p>
						lastModifiedDate:{' '}
						{selectedFile.lastModifiedDate.toLocaleDateString()}
					</p>
				</div>
			) : (
				<p>Select a file to show details</p>
			)}
			<div>
				<button onClick={handleClickSubmit}>Submit</button>
			</div>
            </div>
		</div>
    )
}
