import React, { useState } from 'react';
import ImageUploader from 'react-images-upload';
import { Upload } from "@aws-sdk/lib-storage";
import { S3Client, S3 } from "@aws-sdk/client-s3";

export default function ImageUpload() {
    const [pictures, setPictures] = useState([]);

    const onDrop = (picture) => {
        setPictures([...pictures, picture])
    };

    const handleClickSubmit = (e) => {
        // loop over all pictures[]
        console.log(pictures[pictures.length - 1])
        console.log("images", pictures)

        // s3 bucket name, key for stroing file, and file content 
        // change the key name to specific folder 
        // change the name rule

        const credential = { accessKeyId: "s3bucketaccesskeyid", secretAccessKey: "s3bucketsecretaccesskey" }

        pictures[pictures.length - 1].forEach(picture => {
            console.log(picture)
            // modify the key to determine the specific folder
            const target = { Bucket: "files.braintagger.com", Key: picture.name, Body: picture };
            try {
                const parallelUploads3 = new Upload({
                    client: new S3Client({ region: "us-east-1", credentials: credential }),
                    leavePartsOnError: false, // optional manually handle dropped parts
                    params: target,
                });

                parallelUploads3.on("httpUploadProgress", (progress) => {
                    console.log(progress);
                });

                parallelUploads3.done();

                // TODO: reset state and empty preview maybe refresh the page
                setPictures([])
                
            } catch (e) {
                console.log(e);
            }
        });
    }

    return (
        <div className="page">
            <ImageUploader style={{ maxWidth: '500px', margin: "20px auto" }}
                withIcon={true}
                withPreview={true}
                buttonText='Choose images'
                onChange={onDrop}
                imgExtension={['.jpg', '.gif', '.png', '.gif']}
                maxFileSize={5242880} />
            <div className="form-group">
                <input
                    type="submit"
                    value="submit"
                    className="btn btn-outline-primary btn-lg"
                    onClick={handleClickSubmit}
                />
            </div>
        </div>
    );
}
