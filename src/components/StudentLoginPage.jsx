import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginStudent, saveAttendance } from '../utils/storage';
import { STUDENT_DATA } from '../data/studentData';
import './PageStyles.css';

const StudentLoginPage = () => {
    const navigate = useNavigate();
    const [studentId, setStudentId] = useState('');
    const [message, setMessage] = useState('');

    // Auto-redirect
    useEffect(() => {
        const savedId = sessionStorage.getItem('current_student_id');
        if (savedId) {
            navigate('/menu');
        }
    }, [navigate]);

    const handleCheckin = async (e) => {
        e.preventDefault();
        const inputId = studentId.trim();

        // 1. Check if it's a legacy number (1-30)
        const numId = parseInt(inputId, 10);
        if (!isNaN(numId) && STUDENT_DATA[numId]) {
            const name = `${numId}번 ${STUDENT_DATA[numId]}`;
            await saveAttendance(name);
            loginStudent(numId);
            setMessage(`✅ ${name} 학생 환영합니다!`);
            setTimeout(() => navigate('/menu'), 1000);
            return;
        }

        // 2. Check new rule: 5-10 alphanumeric characters
        const isValidFormat = /^[a-zA-Z0-9]+$/.test(inputId);
        const isValidLength = inputId.length >= 5 && inputId.length <= 10;

        if (isValidFormat && isValidLength) {
            const name = inputId; // Use ID as name for now
            await saveAttendance(name);
            loginStudent(name); // Use string ID for session
            setMessage(`✅ ${name}님 환영합니다!`);
            setTimeout(() => navigate('/menu'), 1000);
        } else {
            setMessage('❌ 5~10자의 영문 또는 숫자를 입력해주세요.');
            setStudentId('');
        }
    };

    return (
        <div className="page-container menu-bg" style={{ flexDirection: 'column' }}>
            <button
                className="admin-sticky-btn"
                onClick={() => navigate('/admin')}
                title="관리자 설정"
            >
                ⚙️
            </button>

            <div className="student-login-box" style={{ transform: 'rotate(-2deg)', border: '5px solid #333' }}>
                <h2 className="student-title" style={{ marginBottom: '20px' }}>
                    🏫 학번을 입력해주세요
                </h2>

                <form onSubmit={handleCheckin} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <input
                        type="text"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        className="kiosk-input"
                        autoFocus
                    />
                </form>

                {message && <div className="checkin-message" style={{ marginTop: '20px' }}>{message}</div>}
            </div>
        </div>
    );
};

export default StudentLoginPage;
