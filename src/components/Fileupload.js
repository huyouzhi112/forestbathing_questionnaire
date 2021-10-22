import React, { useState } from 'react';
import { Upload } from "@aws-sdk/lib-storage";
import { S3Client, S3 } from "@aws-sdk/client-s3";

export default function Fileupload() {
    const [selectedFile, setSelectedFile] = useState();
	const [isSelected, setIsSelected] = useState(false);

    const changeHandler = (event) => {
		setSelectedFile(event.target.files[0]);
		setIsSelected(true);
	};

	const handleClickSubmit = () => {
        console.log("selected file:", selectedFile)
        // s3 bucket name, key for stroing file, and file content 
        // change the key name to specific folder 
        // change the name rule
        const target = { Bucket: "files.braintagger.com", Key: selectedFile.name, Body: selectedFile };
        const credential = { accessKeyId: "s3bucketaccesskeyid", secretAccessKey: "s3bucketsecretaccesskey"}
        try {
            const parallelUploads3 = new Upload({
            client: new S3Client({region: "us-east-1", credentials: credential}),
            leavePartsOnError: false, // optional manually handle dropped parts
            params: target,
            });

            parallelUploads3.on("httpUploadProgress", (progress) => {
            console.log(progress);
            });

            parallelUploads3.done();

            // reset state
            setSelectedFile(null)
            setIsSelected(false)
        } catch (e) {
            console.log(e);
        }
	};

    return (
        <div className="fileupload-container">
			<input type="file" name="file" onChange={changeHandler} />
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
    )
}
