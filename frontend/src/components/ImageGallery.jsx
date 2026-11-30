import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useStyle } from '../context/StyleContext';
import './ImageGallery.css';

const SAMPLE_CATEGORIES = [
    { key: 'fes', label: 'Fes', to: '/samples/fes' },
    { key: 'design', label: 'Design', to: '/samples/design' },
    { key: 'shoot', label: 'Shoot', to: '/samples/shoot' },
    { key: 'ky-yeu', label: 'Kỷ Yếu', to: '/samples/ky-yeu' }
];

const GALLERY_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const memoryGalleryCache = new Map();

const readGalleryCache = (folderId) => {
    const mem = memoryGalleryCache.get(folderId);
    if (mem && Date.now() - mem.fetchedAt < GALLERY_CACHE_TTL_MS) {
        return mem;
    }
    try {
        const raw = sessionStorage.getItem(`drive_gallery_${folderId}`);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && Date.now() - parsed.fetchedAt < GALLERY_CACHE_TTL_MS) {
            memoryGalleryCache.set(folderId, parsed);
            return parsed;
        }
    } catch {
        // ignore storage errors
    }
    return null;
};

const writeGalleryCache = (folderId, payload) => {
    const entry = { ...payload, fetchedAt: Date.now() };
    memoryGalleryCache.set(folderId, entry);
    try {
        sessionStorage.setItem(`drive_gallery_${folderId}`, JSON.stringify(entry));
    } catch {
        // ignore quota errors
    }
};

const ImageGallery = ({ folder, title, driveUrl }) => {
    const { style } = useStyle();
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [nextPageToken, setNextPageToken] = useState(null);
    const [hasMore, setHasMore] = useState(false);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [hoveredImage, setHoveredImage] = useState(null);
    const [failedImages, setFailedImages] = useState({});
    const [lightboxFailed, setLightboxFailed] = useState(false);
    const [lightboxLoading, setLightboxLoading] = useState(false);

    const sentinelRef = useRef(null);
    const nextPageTokenRef = useRef(null);
    const isFetchingMoreRef = useRef(false);

    // Keep ref in sync for callbacks
    nextPageTokenRef.current = nextPageToken;

    useEffect(() => {
        setFailedImages({});
        if (driveUrl) {
            fetchImagesFromDrive(driveUrl);
        } else {
            loadLocalImages();
            setLoading(false);
        }
    }, [folder, driveUrl]);

    const mapDriveFiles = useCallback((files, startIndex = 0) => (
        files.map((file, index) => ({
            id: file.id,
            src: `https://lh3.googleusercontent.com/d/${file.id}=w2000`,
            apiSrc: file.thumbnailLink ? file.thumbnailLink.replace(/=s\d+$/, '=w2000') : null,
            alt: file.name || `${title} ${startIndex + index + 1}`,
            thumbnail: `https://lh3.googleusercontent.com/d/${file.id}=w600`,
            apiThumbnail: file.thumbnailLink ? file.thumbnailLink.replace(/=s\d+$/, '=w600') : null
        }))
    ), [title]);

    const fetchImagesFromDrive = async (url, forceRefresh = false) => {
        setError(null);

        try {
            const folderId = extractFolderId(url);

            if (!folderId) {
                setLoading(false);
                throw new Error('Sai URL rồi, vui lòng nhắn tin cho JackJack');
            }

            if (!forceRefresh) {
                const cached = readGalleryCache(folderId);
                if (cached && Array.isArray(cached.images) && cached.images.length > 0) {
                    setImages(cached.images);
                    setNextPageToken(cached.nextPageToken || null);
                    nextPageTokenRef.current = cached.nextPageToken || null;
                    setHasMore(Boolean(cached.nextPageToken));
                    setLoading(false);
                    return;
                }
            }

            setLoading(true);
            setNextPageToken(null);
            nextPageTokenRef.current = null;
            setHasMore(false);

            const apiKey = import.meta.env.VITE_GOOGLE_DRIVE_API_KEY;

            if (!apiKey) {
                throw new Error('Í ẹ thiếu API key, vui lòng nhắn tin cho JackJack');
            }

            const apiUrl = `https://www.googleapis.com/drive/v3/files?` +
                `q='${folderId}'+in+parents+and+mimeType+contains+'image/'` +
                `&key=${apiKey}` +
                `&pageSize=100` +
                `&fields=nextPageToken,files(id,name,mimeType,thumbnailLink,webContentLink)` +
                `&orderBy=name`;

            const response = await fetch(apiUrl);

            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message || 'Không load được ảnh, vui lòng nhắn tin cho JackJack');
            }

            if (data.files && data.files.length > 0) {
                const mapped = mapDriveFiles(data.files);
                const nextToken = data.nextPageToken || null;
                setImages(mapped);
                setNextPageToken(nextToken);
                nextPageTokenRef.current = nextToken;
                setHasMore(Boolean(nextToken));
                setError(null);
                writeGalleryCache(folderId, { images: mapped, nextPageToken: nextToken });
            } else {
                setImages([]);
                setNextPageToken(null);
                nextPageTokenRef.current = null;
                setHasMore(false);
                setError('Folder không có miếng ảnh nào luôn, vui lòng nhắn tin cho JackJack');
            }
        } catch (err) {
            console.error('Error fetching from Google Drive:', err);
            setImages([]);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const loadMoreImages = useCallback(async () => {
        const currentToken = nextPageTokenRef.current;
        if (!driveUrl || !currentToken || isFetchingMoreRef.current || loading) {
            return;
        }

        const folderId = extractFolderId(driveUrl);
        const apiKey = import.meta.env.VITE_GOOGLE_DRIVE_API_KEY;
        if (!folderId || !apiKey) return;

        isFetchingMoreRef.current = true;
        setLoadingMore(true);

        try {
            const apiUrl = `https://www.googleapis.com/drive/v3/files?` +
                `q='${folderId}'+in+parents+and+mimeType+contains+'image/'` +
                `&key=${apiKey}` +
                `&pageSize=100` +
                `&fields=nextPageToken,files(id,name,mimeType,thumbnailLink,webContentLink)` +
                `&orderBy=name` +
                `&pageToken=${encodeURIComponent(currentToken)}`;

            const response = await fetch(apiUrl);
            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            if (data.error) {
                throw new Error(data.error.message || 'Không load thêm được ảnh');
            }

            if (data.files && data.files.length > 0) {
                const nextToken = data.nextPageToken || null;
                setImages((prevImages) => {
                    const updated = [
                        ...prevImages,
                        ...mapDriveFiles(data.files, prevImages.length)
                    ];
                    writeGalleryCache(folderId, { images: updated, nextPageToken: nextToken });
                    return updated;
                });

                setNextPageToken(nextToken);
                nextPageTokenRef.current = nextToken;
                setHasMore(Boolean(nextToken));
            } else {
                setNextPageToken(null);
                nextPageTokenRef.current = null;
                setHasMore(false);
            }
        } catch (err) {
            console.error('Error fetching more images from Google Drive:', err);
        } finally {
            isFetchingMoreRef.current = false;
            setLoadingMore(false);
        }
    }, [driveUrl, loading, title]);

    // IntersectionObserver for infinite scroll when scrolling down
    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel || !hasMore || loading) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                if (entry.isIntersecting && !isFetchingMoreRef.current) {
                    loadMoreImages();
                }
            },
            {
                rootMargin: '400px',
                threshold: 0.01
            }
        );

        observer.observe(sentinel);

        return () => {
            observer.disconnect();
        };
    }, [hasMore, loading, loadMoreImages]);

    // Window scroll listener fallback
    useEffect(() => {
        if (!hasMore || loading) return;

        const handleScroll = () => {
            if (isFetchingMoreRef.current) return;
            const scrollHeight = document.documentElement.scrollHeight;
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const clientHeight = window.innerHeight;

            if (scrollTop + clientHeight >= scrollHeight - 600) {
                loadMoreImages();
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [hasMore, loading, loadMoreImages]);

    // Automatically load more if lightbox viewer approaches the end of loaded list
    useEffect(() => {
        if (lightboxOpen && hasMore && images.length - currentImageIndex <= 5) {
            loadMoreImages();
        }
    }, [lightboxOpen, currentImageIndex, images.length, hasMore, loadMoreImages]);

    const extractFolderId = (url) => {
        // Extract folder ID from various Google Drive URL formats
        const patterns = [
            /folders\/([a-zA-Z0-9-_]+)/,
            /id=([a-zA-Z0-9-_]+)/,
            /^([a-zA-Z0-9-_]+)$/
        ];

        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match) return match[1];
        }
        return null;
    };

    const loadLocalImages = () => {
        const placeholderImages = Array.from({ length: 12 }, (_, i) => ({
            id: i + 1,
            src: `/images/${folder}/image-${i + 1}.jpg`,
            alt: `${title} ${i + 1}`,
            thumbnail: `/images/${folder}/thumb-${i + 1}.jpg`
        }));
        setImages(placeholderImages);
    };

    const openLightbox = (index) => {
        setCurrentImageIndex(index);
        setLightboxOpen(true);
    };

    const closeLightbox = () => {
        setLightboxOpen(false);
    };

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!lightboxOpen) return;

            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') nextImage();
            if (e.key === 'ArrowLeft') prevImage();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [lightboxOpen, images.length]);

    // Lock body scroll & preload adjacent lightbox images
    useEffect(() => {
        setLightboxFailed(false);
        setLightboxLoading(lightboxOpen);
        if (!lightboxOpen) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        if (images.length > 1) {
            const nextIdx = (currentImageIndex + 1) % images.length;
            const prevIdx = (currentImageIndex - 1 + images.length) % images.length;
            [images[nextIdx]?.src, images[prevIdx]?.src].forEach((preloadSrc) => {
                if (preloadSrc) {
                    const img = new Image();
                    img.referrerPolicy = 'no-referrer';
                    img.src = preloadSrc;
                }
            });
        }

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [lightboxOpen, currentImageIndex, images]);

    const advanceImageFallback = (e, candidates, onExhausted) => {
        const nextStage = parseInt(e.currentTarget.dataset.fallbackStage || '0', 10);
        const nextUrl = candidates[nextStage];
        if (nextUrl) {
            e.currentTarget.dataset.fallbackStage = String(nextStage + 1);
            e.currentTarget.src = nextUrl;
        } else {
            onExhausted();
        }
    };

    const handleGridImageError = (e, image) => {
        if (!driveUrl) {
            setFailedImages((prev) => ({ ...prev, [image.id]: true }));
            return;
        }
        const candidates = [
            image.apiThumbnail,
            `https://drive.google.com/thumbnail?id=${image.id}&sz=w600`,
            `https://drive.google.com/uc?export=view&id=${image.id}`
        ].filter(Boolean);

        advanceImageFallback(e, candidates, () => {
            setFailedImages((prev) => ({ ...prev, [image.id]: true }));
        });
    };

    const handleLightboxImageError = (e, image) => {
        if (!driveUrl) {
            setLightboxLoading(false);
            setLightboxFailed(true);
            return;
        }
        const candidates = [
            image.apiSrc,
            `https://drive.google.com/thumbnail?id=${image.id}&sz=w2000`,
            image.thumbnail,
            `https://drive.google.com/uc?export=view&id=${image.id}`
        ].filter(Boolean);

        advanceImageFallback(e, candidates, () => {
            setLightboxLoading(false);
            setLightboxFailed(true);
        });
    };

    // Touch navigation logic
    const [touchStart, setTouchStart] = useState(null);
    const [touchEnd, setTouchEnd] = useState(null);
    const minSwipeDistance = 50;

    const handleTouchStart = (e) => {
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
    };

    const handleTouchMove = (e) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return;

        const distance = touchStart - touchEnd;
        const isLeftSwipe = distance > minSwipeDistance;
        const isRightSwipe = distance < -minSwipeDistance;

        if (isLeftSwipe) {
            nextImage();
        } else if (isRightSwipe) {
            prevImage();
        }
    };

    return (
        <div className="gallery-page">
            <div className="gallery-header">
                <h1>{title}</h1>
                {style === 'bento' && (
                    <nav className="gallery-category-pills" aria-label="Album categories">
                        {SAMPLE_CATEGORIES.map((cat) => (
                            <Link
                                key={cat.key}
                                to={cat.to}
                                className={`gallery-category-pill ${folder === cat.key ? 'active' : ''}`}
                            >
                                {cat.label}
                            </Link>
                        ))}
                    </nav>
                )}
            </div>

            {loading ? (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Ảnh đang load nè...</p>
                </div>
            ) : error ? (
                <div className="error-container">
                    <p className="error-message">⚠️ {error}</p>
                    {driveUrl && (
                        <button
                            type="button"
                            className="retry-btn"
                            onClick={() => fetchImagesFromDrive(driveUrl, true)}
                        >
                            Thử lại
                        </button>
                    )}
                </div>
            ) : null}

            <div className="gallery-grid">
                {images.map((image, index) => (
                    <div
                        key={image.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Xem ảnh ${image.alt}`}
                        className="gallery-item"
                        onClick={() => openLightbox(index)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                openLightbox(index);
                            }
                        }}
                        onMouseEnter={() => setHoveredImage(index)}
                        onMouseLeave={() => setHoveredImage(null)}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className="image-wrapper">
                            {failedImages[image.id] ? (
                                <div className="gallery-error-card">
                                    <span className="gallery-error-icon">📷</span>
                                    <span className="gallery-error-name">{image.alt}</span>
                                    <span className="gallery-error-text">Ảnh load lỗi</span>
                                </div>
                            ) : (
                                <img
                                    src={image.thumbnail || image.src}
                                    alt={image.alt}
                                    className={`gallery-image ${hoveredImage === index ? 'hovered' : ''}`}
                                    loading="lazy"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => handleGridImageError(e, image)}
                                />
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Infinite Scroll Sentinel */}
            {hasMore && <div ref={sentinelRef} className="gallery-sentinel" />}

            {/* Loading More Indicator */}
            {loadingMore && (
                <div className="loading-more-container">
                    <div className="spinner-sm"></div>
                    <p>Đang tải thêm 100 ảnh tiếp theo...</p>
                </div>
            )}

            {!driveUrl && (
                <div className="upload-instructions">
                    <h3>📁 Setup Instructions</h3>

                    <div className="instruction-section">
                        <h4>🚀 Auto-Sync with Google Drive (Recommended)</h4>
                        <p><strong>Benefit:</strong> Add/remove images in Google Drive → Website updates automatically!</p>
                        <ol>
                            <li>Get Google Drive API key from <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">Google Cloud Console</a></li>
                            <li>Add to <code>frontend/.env</code>:
                                <pre>VITE_GOOGLE_DRIVE_API_KEY=your_api_key_here</pre>
                            </li>
                            <li>Upload images to a Google Drive folder</li>
                            <li>Make folder public: Right-click → Share → "Anyone with link"</li>
                            <li>Copy folder URL or ID</li>
                            <li>Update your page component:
                                <pre>{`const driveUrl = 'YOUR_FOLDER_ID';`}</pre>
                            </li>
                            <li>Restart dev server: <code>npm run dev</code></li>
                        </ol>
                        <p><strong>Done!</strong> Images sync automatically. No manual updates needed! ✨</p>
                    </div>

                    <div className="instruction-section">
                        <h4>📂 Local Images (Simple)</h4>
                        <ol>
                            <li>Add images to: <code>frontend/public/images/{folder}/</code></li>
                            <li>Name them: <code>image-1.jpg</code>, <code>image-2.jpg</code>, etc.</li>
                            <li>Keep <code>driveUrl = null</code></li>
                        </ol>
                        <p><strong>Note:</strong> Need to redeploy when adding/removing images</p>
                    </div>
                </div>
            )}

            {/* Lightbox Modal */}
            {lightboxOpen && images.length > 0 && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Image preview"
                    className="lightbox-overlay"
                    onClick={closeLightbox}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                >
                    <button className="lightbox-close" onClick={closeLightbox} aria-label="Đóng">
                        ×
                    </button>

                    <button className="lightbox-prev" onClick={(e) => { e.stopPropagation(); prevImage(); }} aria-label="Ảnh trước">
                        ‹
                    </button>

                    <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
                        {lightboxFailed ? (
                            <div className="lightbox-error-card">
                                <span className="gallery-error-icon">📷</span>
                                <span className="gallery-error-name">{images[currentImageIndex].alt}</span>
                                <span className="gallery-error-text">Không tải được ảnh kích thước lớn</span>
                            </div>
                        ) : (
                            <div className="lightbox-media-frame">
                                {lightboxLoading && (
                                    <div className="lightbox-spinner" aria-label="Đang tải ảnh">
                                        <div className="spinner-sm"></div>
                                    </div>
                                )}
                                <img
                                    key={images[currentImageIndex].id}
                                    src={images[currentImageIndex].src}
                                    alt={images[currentImageIndex].alt}
                                    className={`lightbox-image ${lightboxLoading ? 'is-loading' : ''}`}
                                    referrerPolicy="no-referrer"
                                    onLoad={() => setLightboxLoading(false)}
                                    onError={(e) => handleLightboxImageError(e, images[currentImageIndex])}
                                />
                            </div>
                        )}
                        <div className="lightbox-caption">
                            {/* {images[currentImageIndex].alt} */}
                            <span className="lightbox-counter">
                                {currentImageIndex + 1} / {images.length}
                            </span>
                        </div>
                    </div>

                    <button className="lightbox-next" onClick={(e) => { e.stopPropagation(); nextImage(); }} aria-label="Ảnh tiếp theo">
                        ›
                    </button>
                </div>
            )}
        </div>
    );
};

export default ImageGallery;
