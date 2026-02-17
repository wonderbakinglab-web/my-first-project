import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import './PageStyles.css';
import { QUIZ_DATA } from '../data/quizData';
import { saveAttendance, getCurrentStudent } from '../utils/storage';
import { getQuizImages } from '../utils/db'; // Import DB

const QuizPage = () => {
    const navigate = useNavigate();
    const [selectedWeek, setSelectedWeek] = useState(null);
    const [currentSlide, setCurrentSlide] = useState(0); // For Image Mode slider

    // Text Quiz State
    // data/quizData.js structure suggests single question per week
    const [selectedOption, setSelectedOption] = useState(null);
    const [showExplanation, setShowExplanation] = useState(false);
    const [isCorrect, setIsCorrect] = useState(null);
    const [completed, setCompleted] = useState(false);

    // Image Quiz State
    const [quizImages, setQuizImages] = useState([]);
    const [isImageMode, setIsImageMode] = useState(false);
    const [loading, setLoading] = useState(false);

    // Auto-login check (ensure student id exists)
    useEffect(() => {
        if (!getCurrentStudent()) {
            // alert('로그인이 필요합니다.');
            // navigate('/');
            console.log("No student logged in");
        }
    }, []);

    const handleWeekClick = async (weekNum) => {
        setSelectedWeek(weekNum);
        setCurrentSlide(0);
        setSelectedOption(null);
        setShowExplanation(false);
        setIsCorrect(null);
        setCompleted(false);

        // Check for Image Quiz First
        setLoading(true);
        try {
            const images = await getQuizImages(weekNum);
            if (images && images.length > 0) {
                setQuizImages(images);
                setIsImageMode(true);
            } else {
                setQuizImages([]);
                setIsImageMode(false);

                // Fallback to text quiz check
                if (!QUIZ_DATA[weekNum]) {
                    alert(`${weekNum}주차 문제는 준비되지 않았습니다.`);
                    setSelectedWeek(null);
                }
            }
        } catch (e) {
            console.error(e);
            // Fallback
            if (!QUIZ_DATA[weekNum]) {
                alert(`${weekNum}주차 문제는 준비되지 않았습니다.`);
                setSelectedWeek(null);
            }
        } finally {
            setLoading(false);
        }
    };

    // Keyboard Navigation (Only for Image Mode)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!selectedWeek || !isImageMode) return;

            if (e.key === 'ArrowRight') {
                if (currentSlide < quizImages.length - 1) {
                    setCurrentSlide(prev => prev + 1);
                } else if (currentSlide === quizImages.length - 1) {
                    setCompleted(true);
                }
            } else if (e.key === 'ArrowLeft') {
                if (currentSlide > 0) {
                    setCurrentSlide(prev => prev - 1);
                }
            } else if (e.key === 'Escape') {
                setSelectedWeek(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedWeek, isImageMode, currentSlide, quizImages]);

    const handleOptionSelect = async (index) => {
        if (showExplanation) return;

        setSelectedOption(index);
        setShowExplanation(true);

        // Check Answer
        // QUIZ_DATA answer is index (0-3)
        const correctAnswer = QUIZ_DATA[selectedWeek].answer || 0;

        if (index === correctAnswer) {
            setIsCorrect(true);
            // Save attendance
            const studentId = getCurrentStudent();
            if (studentId) await saveAttendance(studentId);
        } else {
            setIsCorrect(false);
        }
    };

    const handleTextQuizComplete = () => {
        setCompleted(true);
    };

    return (
        <div className="week-container">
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
                    onClick={() => setSelectedWeek(null)}
                >
                    📅 목록
                </button>
            )}

            {/* Quiz Modal Overlay */}
            {selectedWeek && (
                <div className="quiz-overlay">
                    <div className="quiz-modal">

                        {loading ? (
                            <div className="loading-msg">로딩 중... ⏳</div>
                        ) : isImageMode ? (
                            /* --- Image Mode View (Slide Viewer) --- */
                            <div className="ppt-viewer-container" style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <h3 className="week-title" style={{ marginBottom: '10px' }}>{selectedWeek}주차 문제 풀이</h3>

                                {currentSlide < quizImages.length ? (
                                    <>
                                        <div className="slide-viewer" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                                            <img
                                                src={quizImages[currentSlide]}
                                                alt={`Problem ${currentSlide + 1}`}
                                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                            />
                                        </div>

                                        <div className="slide-controls" style={{ marginTop: '20px' }}>
                                            <button
                                                onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                                                disabled={currentSlide === 0}
                                                className="nav-btn"
                                            >
                                                ◀
                                            </button>
                                            <span className="slide-counter">
                                                {currentSlide + 1} / {quizImages.length}
                                            </span>
                                            <button
                                                onClick={() => currentSlide < quizImages.length - 1 ? setCurrentSlide(prev => prev + 1) : setCompleted(true)}
                                                className="nav-btn"
                                            >
                                                {currentSlide === quizImages.length - 1 ? '✔' : '▶'}
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="completion-view">
                                        <h2 className="completion-message">수고하셨습니다! 👏</h2>
                                        <div className="completion-buttons">
                                            <button className="completion-btn home" onClick={() => navigate('/menu')}>
                                                🏠 홈으로
                                            </button>
                                            <button className="completion-btn list" onClick={() => setSelectedWeek(null)}>
                                                📅 목록으로
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : completed ? (
                            /* --- Text Quiz Completion --- */
                            <div className="completion-view">
                                <h2 className="completion-message">
                                    {isCorrect ? "정답입니다! 👏" : "아쉽네요! 다시 풀어보세요."}
                                </h2>
                                <div className="completion-buttons">
                                    <button className="completion-btn home" onClick={() => navigate('/menu')}>
                                        🏠 홈으로
                                    </button>
                                    <button className="completion-btn list" onClick={() => setSelectedWeek(null)}>
                                        📅 목록으로
                                    </button>
                                    <button className="completion-btn retry" onClick={() => {
                                        setSelectedOption(null);
                                        setShowExplanation(false);
                                        setIsCorrect(null);
                                        setCompleted(false);
                                    }}>
                                        🔄 다시 풀기
                                    </button>
                                </div>
                            </div>
                        ) : QUIZ_DATA[selectedWeek] ? (
                            /* --- Text Mode (Standard Interactive Quiz) --- */
                            <div className="text-quiz-container">
                                <h3 className="week-title">{selectedWeek}주차 퀴즈</h3>

                                <div className="quiz-content">
                                    {QUIZ_DATA[selectedWeek].image && (
                                        <img
                                            src={`/assets/quiz/${QUIZ_DATA[selectedWeek].image}?t=${new Date().getTime()}`}
                                            alt="Quiz"
                                            className="quiz-ref-image"
                                            style={{ maxWidth: '100%', maxHeight: '300px', marginBottom: '20px', objectFit: 'contain' }}
                                        />
                                    )}

                                    <h3 className="question-text">
                                        Q. {QUIZ_DATA[selectedWeek].question}
                                    </h3>

                                    <div className="options-list">
                                        {QUIZ_DATA[selectedWeek].options.map((text, index) => (
                                            <label
                                                key={index}
                                                className={`option-item 
                                                    ${selectedOption === index ? 'selected' : ''}
                                                    ${showExplanation && index === (QUIZ_DATA[selectedWeek].answer || 0) ? 'correct-highlight' : ''}
                                                    ${showExplanation && selectedOption === index && index !== (QUIZ_DATA[selectedWeek].answer || 0) ? 'wrong-highlight' : ''}
                                                `}
                                            >
                                                <input
                                                    type="radio"
                                                    name="quiz-option"
                                                    checked={selectedOption === index}
                                                    onChange={() => handleOptionSelect(index)}
                                                    disabled={showExplanation}
                                                />
                                                {text}
                                            </label>
                                        ))}
                                    </div>

                                    {showExplanation && (
                                        <div className="explanation-box" style={{ marginTop: '20px' }}>
                                            <p>{isCorrect ? "정답입니다! 🎉" : "틀렸습니다. 다시 시도해보세요!"}</p>
                                            <button
                                                className="handwritten-btn"
                                                onClick={handleTextQuizComplete}
                                            >
                                                결과 보기
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="no-data-msg">
                                <p>등록된 문제가 없습니다.</p>
                                <button className="handwritten-btn" onClick={() => setSelectedWeek(null)}>닫기</button>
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
                        title={`${weekNum}주차 문제 풀기`}
                    />
                );
            })}
        </div>
    );
};

export default QuizPage;
