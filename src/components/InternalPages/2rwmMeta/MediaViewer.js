import React, { useState, useEffect, useCallback } from 'react';
import { getS3Uri } from './utils';

const MediaViewer = ({ s3Key, type, className = '', style = {}, token }) => {
    const [mediaUrl, setMediaUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [mediaError, setMediaError] = useState(null);

    const getPresignedUrl = useCallback(async () => {
        console.log('Getting signed URL for', type, s3Key);
        if (!s3Key) {
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const fullS3Key = getS3Uri(type, s3Key);
            const response = await fetch(global.config.BACKEND_URL + 'toRaceWithMe/metadata/media/signedUrl', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: token,
                },
                body: JSON.stringify({ s3Key: fullS3Key, opType: "get" }),
            });

            if (!response.ok) {
                throw new Error('Failed to get signed URL');
            }

            const { signedUrl } = await response.json();
            setMediaUrl(signedUrl);
            setError(null);
            setMediaError(null);
        } catch (err) {
            console.error('Error getting signed URL:', err);
            setError('Failed to load media');
        } finally {
            setLoading(false);
        }
    }, [s3Key, token, type]);

    useEffect(() => {
        getPresignedUrl();
    }, [getPresignedUrl]);

    const handleMediaError = (e) => {
        console.error('Media loading error:', e);
        setMediaError(`Failed to load ${type}: ${e.target.error?.message || 'Unknown error'}`);
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (error || mediaError) {
        return (
            <div className="alert alert-danger" role="alert">
                {error || mediaError}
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
            maxHeight: '500px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            transition: 'transform 0.2s ease-in-out',
            ...style
        },
        onError: handleMediaError
    };

    switch (type) {
        case 'image':
            return <img src={mediaUrl} alt="Preview" {...commonProps} />;
        case 'video':
            return (
                <video 
                    key={`video-${s3Key}`} 
                    src={mediaUrl} 
                    type="video/mp4" 
                    {...commonProps} 
                    controls 
                    controlsList="nodownload"
                >
                    Your browser does not support the video tag.
                </video>
            );
        case 'audio':
            return (
                <audio {...commonProps} controls>
                    <source src={mediaUrl} type="audio/mpeg" onError={handleMediaError} />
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
