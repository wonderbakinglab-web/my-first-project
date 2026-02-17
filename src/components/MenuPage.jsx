import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const MenuPage = () => {
    const navigate = useNavigate();

    const handlePPTClick = () => {
        navigate('/ppt');
    };

    const handleQuizClick = () => {
        navigate('/quiz');
    };

    const handleLogout = () => {
        sessionStorage.removeItem('current_student_id');
        navigate('/');
    };

    return (
        <div className="sketchbook-container">
            {/* Admin Button (Visible Top-Right) */}
            <button
                className="admin-sticky-btn"
                onClick={() => navigate('/admin')}
                title="관리자 설정"
            >
                ⚙️
            </button>

            {/* Logout Button (Top-Left) */}
            <button
                className="home-sticky-btn"
                onClick={handleLogout}
                style={{ fontSize: '1.2rem', background: '#ccc' }}
            >
                👋 번호변경
            </button>

            {/* Invisible Click Areas overlaying the background image */}
            <div
                className="click-area area-ppt"
                onClick={handlePPTClick}
                title="강의 PPT 보기"
            ></div>

            <div
                className="click-area area-quiz"
                onClick={handleQuizClick}
                title="주차별 문제풀이"
            ></div>

            {/* Mobile Portrait Alert */}
            <div className="landscape-alert">
                화면을 가로로 돌려주세요! 🔄
            </div>
        </div>
    );
};

export default MenuPage;
