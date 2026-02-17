import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import './PageStyles.css';
import { PPT_DATA } from '../data/pptData';
import { getPPTImages, getPDF } from '../utils/db'; // Import PDF function

const PPTPage = () => {
    const navigate = useNavigate();
    const [selectedWeek, setSelectedWeek] = useState(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [slideImages, setSlideImages] = useState([]); // Dynamic images
    const [loading, setLoading] = useState(false);

    const handleWeekClick = async (weekNum) => {
        setSelectedWeek(weekNum);
        setCurrentSlide(0);
        setLoading(true);

        // Try to load from DB first
        try {
            const dbImages = await getPPTImages(weekNum);
            if (dbImages && dbImages.length > 0) {
                // Convert Blobs to ObjectURLs
                // Warning: This creates internal URLs that should be revoked later
                const urls = dbImages.map(file => URL.createObjectURL(file));
                setSlideImages(urls);
            } else {
                // Fallback to static data
                const data = PPT_DATA[weekNum];
                if (data && data.images && data.images.length > 0) {
                    // Assume static assets are paths
                    // We need to distinguish between BlobURL and Path
                    // Simple check: if starts with 'blob:', it's dynamic.
                    // But here we can just map them to full paths if needed, or keeping it uniform?
                    // existing logic: src={`/assets/ppt/${PPT_DATA[selectedWeek].images[currentSlide]}`}
                    // Let's normalize `slideImages` to be FULL SRCs.
                    setSlideImages(data.images.map(img => `/assets/ppt/${img}?t=${new Date().getTime()}`));
                } else {
                    setSlideImages([]);
                    // Optional: alert no data if neither exists
                }
            }
        } catch (error) {
            console.error("Failed to load PPT images", error);
            // Fallback on error
            const data = PPT_DATA[weekNum];
            if (data && data.images) {
                setSlideImages(data.images.map(img => `/assets/ppt/${img}?t=${new Date().getTime()}`));
            }
        } finally {
            setLoading(false);
        }
    };

    // Cleanup Effect
    useEffect(() => {
        return () => {
            slideImages.forEach(url => {
                if (url.startsWith('blob:')) URL.revokeObjectURL(url);
            });
        };
    }, [selectedWeek, slideImages]); // Added slideImages to dependency

    // Keyboard Navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!selectedWeek) return;

            if (e.key === 'ArrowRight') {
                if (currentSlide < slideImages.length - 1) {
                    setCurrentSlide(prev => prev + 1);
                }
            } else if (e.key === 'ArrowLeft') {
                if (currentSlide > 0) {
                    setCurrentSlide(prev => prev - 1);
                }
            } else if (e.key === 'Escape') {
                handleClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedWeek, currentSlide, slideImages]);

    const handleNext = () => {
        if (currentSlide < slideImages.length - 1) {
            setCurrentSlide(currentSlide + 1);
        }
    };

    const handlePrev = () => {
        if (currentSlide > 0) {
            setCurrentSlide(currentSlide - 1);
        }
    };

    const handleClose = () => {
        setSelectedWeek(null);
        setCurrentSlide(0);
    };

    const handleDownloadPDF = async (e, weekNum) => {
        e.stopPropagation(); // Prevent opening the lecture
        try {
            const file = await getPDF(weekNum);
            if (file) {
                const url = URL.createObjectURL(file);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Lecture_Week_${weekNum}.pdf`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            } else {
                alert(`${weekNum}주차 강의자료(PDF)가 없습니다.`);
            }
        } catch (error) {
            console.error("Download failed", error);
            alert("다운로드 중 오류가 발생했습니다.");
        }
    };

    return (
        <div className="ppt-container">
            {/* Home Button */}
            <button
                className="home-sticky-btn"
                onClick={() => navigate('/menu')}
            >
                🏠 HOME
            </button>

            {/* List Button (Visible when week is selected) */}
            {selectedWeek && (
                <button
                    className="list-sticky-btn"
                    onClick={handleClose}
                >
                    📅 목록
                </button>
            )}

            {/* PPT Slider Modal */}
            {selectedWeek && (
                <div className="quiz-overlay">
                    <div className="ppt-modal">

                        <h3 className="week-title">{selectedWeek}주차 강의 자료</h3>

                        {loading ? (
                            <div className="loading-msg">로딩 중... ⏳</div>
                        ) : slideImages.length > 0 ? (
                            <>
                                <div className="slide-viewer">
                                    <img
                                        src={slideImages[currentSlide]}
                                        alt={`Slide ${currentSlide + 1}`}
                                        className="slide-image"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "https://via.placeholder.com/600x400?text=Image+Load+Error";
                                        }}
                                    />
                                </div>

                                <div className="slide-controls">
                                    <button
                                        onClick={handlePrev}
                                        disabled={currentSlide === 0}
                                        className="nav-btn"
                                    >
                                        ◀
                                    </button>
                                    <span className="slide-counter">
                                        {currentSlide + 1} / {slideImages.length}
                                    </span>
                                    <button
                                        onClick={handleNext}
                                        disabled={currentSlide === slideImages.length - 1}
                                        className="nav-btn"
                                    >
                                        ▶
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="no-data-msg">
                                <p>등록된 강의 자료가 없습니다.</p>
                                <button className="handwritten-btn" onClick={handleClose}>닫기</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Weeks 1-15 Click Areas */}
            {Array.from({ length: 15 }).map((_, index) => {
                const weekNum = index + 1;
                const row = Math.floor(index / 5);
                const col = index % 5;
                const top = 28 + (row * 20) + '%';
                const left = 8 + (col * 17) + '%';

                return (
                    <div
                        key={weekNum}
                        className="click-area"
                        style={{
                            top: top,
                            left: left,
                            width: '14%',
                            height: '15%',
                        }}
                        onClick={() => handleWeekClick(weekNum)}
                        title={`${weekNum}주차 강의 보기`}
                    >
                        <button
                            className="pdf-grid-btn"
                            onClick={(e) => handleDownloadPDF(e, weekNum)}
                        >
                            ⬇ 다운로드
                        </button>
                    </div>
                );
            })}
        </div>
    );
};

export default PPTPage;
