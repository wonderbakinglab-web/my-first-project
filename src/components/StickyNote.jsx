import React from 'react';

const StickyNote = ({ color, title, subtitle, onClick, rotate }) => {
    return (
        <div
            className={`sticky-note ${color}`}
            onClick={onClick}
            style={{ transform: `rotate(${rotate}deg)` }}
        >
            <div className="pin"><span className="pin-head"></span></div>
            <div className="note-content">
                <div className="icon-area">
                    {/* Placeholder for icon, using emoji for now */}
                    {title.includes('PPT') ? '📊' : '📋'}
                </div>
                <div className="text-area">
                    <h3>{title}</h3>
                    <p>{subtitle}</p>
                </div>
                <div className="click-hint">CLICK! 👆</div>
            </div>
        </div>
    );
};

export default StickyNote;
