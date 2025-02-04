import React, { useState, useEffect } from 'react';

const MediaViewer = ({ s3Key, type, className = '', style = {}, token }) => {
    const [mediaUrl, setMediaUrl] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const getPresignedUrl = async () => {
            if (!s3Key) {
                setLoading(false);
                return;
            }

            try {
                // Call backend API to get signed URL
                const response = await fetch(global.config.BACKEND_URL + 'toRaceWithMe/metadata/media/signedUrl', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: token,
                    },
                    body: JSON.stringify({ s3Key: s3Key, opType: "get" }),
                });

                if (!response.ok) {
                    throw new Error('Failed to get signed URL');
                }

                const { signedUrl } = await response.json();
                console.log('Signed URL:', signedUrl);
                setMediaUrl(signedUrl);
                setError(null);
            } catch (err) {
                console.error('Error getting signed URL:', err);
                setError('Failed to load media');
            } finally {
                setLoading(false);
            }
        };

        getPresignedUrl();
    }, [s3Key, token]);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="alert alert-danger" role="alert">
                {error}
            </div>
        );
    }

    if (!mediaUrl) {
        return (
            <div className="alert alert-warning" role="alert">
                No media URL provided
            </div>
        );
    }

    const commonProps = {
        className: `media-viewer ${className}`,
        style: {
            maxWidth: '100%',
            maxHeight: '300px',
            ...style
        }
    };

    switch (type) {
        case 'image':
            return <img src={mediaUrl} alt="Preview" {...commonProps} />;
        case 'video':
            return (
                <video {...commonProps} controls controlsList="nodownload">
                    <source src={mediaUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
            );
        case 'audio':
            return (
                <audio {...commonProps} controls>
                    <source src={mediaUrl} type="audio/mpeg" />
                    Your browser does not support the audio tag.
                </audio>
            );
        default:
            return (
                <div className="alert alert-warning" role="alert">
                    Unsupported media type: {type}
                </div>
            );
    }
};

export default MediaViewer;