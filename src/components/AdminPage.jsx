import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAttendanceData, clearData, saveAttendance, getBadges, toggleBadge } from '../utils/storage';
import { savePPTImages, saveQuizImages, getPPTImages, getQuizImages, savePDF, getPDF } from '../utils/db';
import { STUDENT_DATA } from '../data/studentData';
import './PageStyles.css';

const AdminPage = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [records, setRecords] = useState([]);
    const [badges, setBadges] = useState({ quiz: [], ppt: [], pdf: [] });

    // Upload & File Management State
    const [selectedType, setSelectedType] = useState(null); // 'ppt' or 'quiz'
    const [selectedWeek, setSelectedWeek] = useState(null);
    const [existingBlobs, setExistingBlobs] = useState([]);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [uploadStatus, setUploadStatus] = useState('');

    // Multi-Select Delete State
    const [isDeleteMode, setIsDeleteMode] = useState(false);
    const [selectedDeleteIndices, setSelectedDeleteIndices] = useState(new Set());

    // Preview Modal State
    const [previewImage, setPreviewImage] = useState(null);

    // PDF State
    const [pdfFile, setPdfFile] = useState(null);
    const [pdfStatus, setPdfStatus] = useState(''); // Status message for PDF


    const navigate = useNavigate();

    useEffect(() => {
        const loadData = async () => {
            if (isAuthenticated) {
                const loadedRecords = await getAttendanceData();
                setRecords(loadedRecords);

                const loadedBadges = await getBadges();
                setBadges({
                    quiz: loadedBadges.quiz || [],
                    ppt: loadedBadges.ppt || [],
                    pdf: loadedBadges.pdf || []
                });
            }
        };
        loadData();
    }, [isAuthenticated]);

    // --- Login ---
    const handleLogin = (e) => {
        e.preventDefault();
        if (password === '2026') {
            setIsAuthenticated(true);
        } else {
            alert('비밀번호가 틀렸습니다!');
        }
    };

    // --- Admin Functions ---
    const handleClear = async () => {
        await clearData();
        setRecords([]);
    };

    const handleToggleBadge = async (type, week) => {
        const newBadges = await toggleBadge(type, week);
        setBadges(newBadges);
    };

    const handleWeekSelect = async (type, week) => {
        setSelectedType(type);
        setSelectedWeek(week);
        setSelectedFiles([]);
        setUploadStatus('');
        setExistingBlobs([]);
        setSelectedDeleteIndices(new Set());
        setIsDeleteMode(false);
        setPreviewImage(null);

        try {
            if (type === 'pdf') {
                checkExistingPDF(week); // Check PDF for the selected week
            } else {
                let images;
                if (type === 'ppt') {
                    images = await getPPTImages(week);
                } else {
                    images = await getQuizImages(week);
                }
                if (images) {
                    setExistingBlobs(images);
                }
            }
        } catch (e) {
            console.error("Error loading data", e);
        }
    };

    // --- File Upload & Delete Logic ---
    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        if (existingBlobs.length + files.length > 50) {
            alert('최대 50장까지만 저장 가능합니다.');
            return;
        }
        setSelectedFiles(files);
        setUploadStatus('');
    };

    // Toggle selection of an image (Delete Mode)
    const toggleImageSelection = (index) => {
        const newSelection = new Set(selectedDeleteIndices);
        if (newSelection.has(index)) {
            newSelection.delete(index);
        } else {
            newSelection.add(index);
        }
        setSelectedDeleteIndices(newSelection);
    };

    // View Image (Preview Mode)
    const handleViewImage = (blob) => {
        setPreviewImage(blob);
    };

    const handleDeleteSelected = async () => {
        if (selectedDeleteIndices.size === 0) return;
        if (!window.confirm(`선택한 ${selectedDeleteIndices.size}장의 이미지를 삭제하시겠습니까?`)) return;

        // Filter out selected indices
        const newBlobs = existingBlobs.filter((_, i) => !selectedDeleteIndices.has(i));
        setExistingBlobs(newBlobs);
        setSelectedDeleteIndices(new Set()); // Reset

        // Update DB
        try {
            if (selectedType === 'ppt') {
                await savePPTImages(selectedWeek, newBlobs);
            } else {
                await saveQuizImages(selectedWeek, newBlobs);
            }
        } catch (e) {
            console.error("Error deleting images", e);
            alert("삭제 중 오류가 발생했습니다.");
        }
    };

    const handleUpload = async () => {
        if (!selectedWeek || !selectedType) {
            alert("주차와 종류(PPT/퀴즈)를 먼저 선택해주세요!");
            return;
        }
        if (selectedFiles.length === 0) {
            alert("파일을 먼저 선택해주세요!");
            return;
        }

        setUploadStatus('저장 중...');
        console.log("Upload started", selectedWeek, selectedType, selectedFiles);

        try {
            const newTotalBlobs = [...existingBlobs, ...selectedFiles];

            if (selectedType === 'ppt') {
                await savePPTImages(selectedWeek, newTotalBlobs);
            } else {
                await saveQuizImages(selectedWeek, newTotalBlobs);
            }

            setUploadStatus('✅ 저장 완료!');
            setExistingBlobs(newTotalBlobs);
            setSelectedFiles([]);
            alert("저장이 완료되었습니다!");

            if (!badges[selectedType].includes(selectedWeek)) {
                handleToggleBadge(selectedType, selectedWeek);
            }

        } catch (error) {
            console.error(error);
            setUploadStatus('❌ 저장 실패');
            alert("저장 실패: " + error.message);
        }
    };

    // Helper to render existing images
    const renderExistingImages = () => {
        if (existingBlobs.length === 0) return null;

        return (
            <div className="admin-image-list">
                {existingBlobs.map((blob, index) => (
                    <div
                        key={index}
                        className={`admin-image-item ${isDeleteMode && selectedDeleteIndices.has(index) ? 'selected' : ''}`}
                        onClick={() => {
                            if (isDeleteMode) {
                                toggleImageSelection(index);
                            } else {
                                handleViewImage(blob);
                            }
                        }}
                    >
                        <img src={URL.createObjectURL(blob)} alt={`thumb-${index}`} />
                        {/* Checkbox Overlay for Delete Mode */}
                        {isDeleteMode && (
                            <div className={`checkbox-overlay ${selectedDeleteIndices.has(index) ? 'checked' : ''}`}>
                                {selectedDeleteIndices.has(index) ? '✔' : ''}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    // --- PDF Handlers ---
    const checkExistingPDF = async (week = selectedWeek) => {
        if (!week) return;
        try {
            const data = await getPDF(week);
            if (data) setPdfStatus('✅ 현재 등록된 PDF 파일이 있습니다.');
            else setPdfStatus('❌ 등록된 PDF 파일이 없습니다.');
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        checkExistingPDF();
    }, [selectedWeek]);

    const handlePdfSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            setPdfFile(e.target.files[0]);
        }
    };

    const handlePdfUpload = async () => {
        if (!pdfFile) return;
        try {
            await savePDF(selectedWeek, pdfFile);
            alert(`${selectedWeek}주차 PDF 저장이 완료되었습니다!`);
            setPdfFile(null);
            checkExistingPDF();
        } catch (error) {
            console.error(error);
            alert('PDF 저장 실패');
        }
    };

    return (
        <div className="page-container admin-bg">
            {/* Fullscreen Preview Modal */}
            {previewImage && (
                <div className="ppt-viewer-container"> {/* Reusing full-screen viewer style */}
                    <img src={URL.createObjectURL(previewImage)} className="slide-image" alt="Full Preview" />

                    {/* Navigation Buttons */}
                    <div className="viewer-controls" style={{ position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '20px' }}>
                        <button className="handwritten-btn" onClick={() => navigate('/menu')}>🏠 홈으로</button>
                        <button className="handwritten-btn" onClick={() => setPreviewImage(null)}>📋 목록으로</button>
                    </div>
                </div>
            )}

            <button
                className="home-sticky-btn"
                onClick={() => navigate('/menu')}
            >
                🏠 HOME
            </button>

            {!isAuthenticated ? (
                <div className="admin-login-box admin-font-gothic">
                    <h2 className="login-title">🔐 관리자 접속</h2>
                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <input
                            type="password"
                            placeholder="비밀번호 입력"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="login-input"
                            autoFocus
                        />
                        <button type="submit" className="login-btn">로그인</button>
                    </form>
                </div>
            ) : (
                <div className="admin-content-box admin-font-gothic">
                    <h2 className="admin-title">👨‍🏫 관리자 페이지</h2>
                    <div className="admin-content">

                        {/* PPT Section */}
                        <div className="admin-section">
                            <h3>📢 PPT 강의 관리</h3>
                            <div className="week-grid">
                                {Array.from({ length: 15 }, (_, i) => i + 1).map(week => (
                                    <button
                                        key={`ppt-${week}`}
                                        className={`week-btn ${selectedType === 'ppt' && selectedWeek === week ? 'selected' : ''} ${badges.ppt.includes(week) ? 'active' : ''}`}
                                        onClick={() => handleWeekSelect('ppt', week)}
                                    >
                                        {week}주
                                    </button>
                                ))}
                            </div>

                            {selectedType === 'ppt' && selectedWeek && (
                                <div className="week-control-panel">
                                    <h4>📌 PPT {selectedWeek}주차 설정</h4>
                                    <div className="control-row">
                                        <label className="toggle-label">
                                            <input
                                                type="checkbox"
                                                checked={badges.ppt.includes(selectedWeek)}
                                                onChange={() => handleToggleBadge('ppt', selectedWeek)}
                                            />
                                            🔔 업데이트 알림(UP) 표시
                                        </label>
                                    </div>
                                    <div className="control-row upload-row">
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: '10px' }}>
                                            <label>📂 PPT 이미지 관리</label>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <button
                                                    className={`handwritten-btn small ${isDeleteMode ? 'active' : ''}`}
                                                    onClick={() => setIsDeleteMode(!isDeleteMode)}
                                                    style={{ backgroundColor: isDeleteMode ? '#ffecb3' : '#e0e0e0' }}
                                                >
                                                    {isDeleteMode ? '👀 보기 모드 전환' : '🗑️ 삭제 모드 전환'}
                                                </button>
                                                {isDeleteMode && selectedDeleteIndices.size > 0 && (
                                                    <button
                                                        className="handwritten-btn small delete-selected-btn"
                                                        onClick={handleDeleteSelected}
                                                    >
                                                        선택한 {selectedDeleteIndices.size}장 삭제
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        {renderExistingImages()}
                                        <input type="file" multiple accept="image/*" onChange={handleFileSelect} className="file-input" style={{ marginTop: '15px' }} />
                                        <div className="file-status">{uploadStatus || (selectedFiles.length > 0 ? `${selectedFiles.length}장 추가 선택됨` : '파일을 선택하세요.')}</div>
                                        <button className="handwritten-btn primary small" onClick={handleUpload} disabled={selectedFiles.length === 0}>저장하기 (추가)</button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <hr className="divider" />

                        {/* PDF Section */}
                        <div className="admin-section">
                            <h3>📚 강의자료(PDF) 관리</h3>
                            <div className="week-grid">
                                {Array.from({ length: 15 }, (_, i) => i + 1).map(week => (
                                    <button
                                        key={`pdf-${week}`}
                                        className={`week-btn ${selectedType === 'pdf' && selectedWeek === week ? 'selected' : ''} ${badges.pdf.includes(week) ? 'active' : ''}`}
                                        onClick={() => handleWeekSelect('pdf', week)}
                                    >
                                        {week}주
                                    </button>
                                ))}
                            </div>

                            {selectedType === 'pdf' && selectedWeek && (
                                <div className="week-control-panel">
                                    <h4>📌 PDF {selectedWeek}주차 설정</h4>
                                    <div className="control-row">
                                        <label className="toggle-label">
                                            <input
                                                type="checkbox"
                                                checked={badges.pdf.includes(selectedWeek)}
                                                onChange={() => handleToggleBadge('pdf', selectedWeek)}
                                            />
                                            🔔 업데이트 알림(UP) 표시
                                        </label>
                                    </div>
                                    <div className="drag-drop-zone" style={{ minHeight: 'auto', marginTop: '15px' }}>
                                        <p style={{ fontWeight: 'bold' }}>{pdfStatus}</p>
                                        <input
                                            type="file"
                                            accept="application/pdf"
                                            onChange={handlePdfSelect}
                                            className="file-input"
                                        />
                                    </div>
                                    <button className="handwritten-btn primary small" onClick={handlePdfUpload} disabled={!pdfFile} style={{ marginTop: '10px' }}>
                                        PDF 저장하기
                                    </button>
                                </div>
                            )}
                        </div>

                        <hr className="divider" />

                        {/* Quiz Section */}
                        <div className="admin-section">
                            <h3>✍️ 문제 풀이 관리</h3>
                            <div className="week-grid">
                                {Array.from({ length: 15 }, (_, i) => i + 1).map(week => (
                                    <button
                                        key={`quiz-${week}`}
                                        className={`week-btn ${selectedType === 'quiz' && selectedWeek === week ? 'selected' : ''} ${badges.quiz.includes(week) ? 'active' : ''}`}
                                        onClick={() => handleWeekSelect('quiz', week)}
                                    >
                                        {week}주
                                    </button>
                                ))}
                            </div>

                            {selectedType === 'quiz' && selectedWeek && (
                                <div className="week-control-panel">
                                    <h4>📌 문제풀이 {selectedWeek}주차 설정</h4>
                                    <div className="control-row">
                                        <label className="toggle-label">
                                            <input
                                                type="checkbox"
                                                checked={badges.quiz.includes(selectedWeek)}
                                                onChange={() => handleToggleBadge('quiz', selectedWeek)}
                                            />
                                            🔔 업데이트 알림(UP) 표시
                                        </label>
                                    </div>
                                    <div className="control-row upload-row">
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: '10px' }}>
                                            <label>📂 문제 이미지 관리</label>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <button
                                                    className={`handwritten-btn small ${isDeleteMode ? 'active' : ''}`}
                                                    onClick={() => setIsDeleteMode(!isDeleteMode)}
                                                    style={{ backgroundColor: isDeleteMode ? '#ffecb3' : '#e0e0e0' }}
                                                >
                                                    {isDeleteMode ? '👀 보기 모드 전환' : '🗑️ 삭제 모드 전환'}
                                                </button>
                                                {isDeleteMode && selectedDeleteIndices.size > 0 && (
                                                    <button
                                                        className="handwritten-btn small delete-selected-btn"
                                                        onClick={handleDeleteSelected}
                                                    >
                                                        선택한 {selectedDeleteIndices.size}장 삭제
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        {renderExistingImages()}
                                        <input type="file" multiple accept="image/*" onChange={handleFileSelect} className="file-input" style={{ marginTop: '15px' }} />
                                        <div className="file-status">{uploadStatus || (selectedFiles.length > 0 ? `${selectedFiles.length}장 추가 선택됨` : '파일을 선택하세요.')}</div>
                                        <button className="handwritten-btn primary small" onClick={handleUpload} disabled={selectedFiles.length === 0}>저장하기 (추가)</button>
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>



                    <hr className="divider" />

                    {/* Attendance Section */}
                    <div className="admin-section">
                        <div className="admin-header">
                            <h3>📋 학생 출석/문제풀이 현황</h3>
                            <button onClick={handleClear} className="handwritten-btn danger small">기록 초기화</button>
                        </div>
                        <div className="table-wrapper">
                            <table className="handwritten-table">
                                <thead><tr><th>이름</th><th>상태</th><th>시간</th></tr></thead>
                                <tbody>
                                    {records.length > 0 ? (
                                        records.map((record) => (
                                            <tr key={record.id}><td>{record.name}</td><td><span className="stamp">{record.status || 'Pass'}</span></td><td>{record.timestamp}</td></tr>
                                        ))
                                    ) : (<tr><td colSpan="3">기록이 없습니다.</td></tr>)}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPage;
