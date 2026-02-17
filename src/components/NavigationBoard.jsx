import React from 'react';
import StickyNote from './StickyNote';

const NavigationBoard = () => {
    return (
        <div className="navigation-board">
            <StickyNote
                color="green"
                title="강의 PPT 보기"
                subtitle=""
                rotate={-3}
                onClick={() => alert('PPT 보기 클릭!')}
            />
            <StickyNote
                color="yellow"
                title="주차별 문제풀이"
                subtitle=""
                rotate={2}
                onClick={() => alert('문제풀이 클릭!')}
            />
            <div className="bottom-text">
                Let's explore food science together!
            </div>
        </div>
    );
};

export default NavigationBoard;
