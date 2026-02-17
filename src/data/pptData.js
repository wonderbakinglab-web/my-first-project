// 강의 PPT 이미지 데이터를 이곳에서 관리합니다.
// id: 주차 번호
// title: 강의 제목
// images: 이미지 파일 이름 리스트 (순서대로 표시됨)
// 파일 위치: public/assets/ppt/ 폴더 내

export const PPT_DATA = {
    1: {
        id: 1,
        title: "1주차: 오리엔테이션 및 강의 소개",
        images: [
            "week1_1.jpg",
            "week1_2.jpg",
            // "week1_3.jpg", // 필요한 만큼 추가하세요
        ]
    },
    2: {
        id: 2,
        title: "2주차: 식품재료학의 기초",
        images: [
            "week2_1.jpg",
            "week2_2.jpg",
        ]
    },
    // 3주차 추가 예시
    // 3: {
    //     id: 3,
    //     title: "3주차 강의 제목",
    //     images: ["week3_1.jpg", "week3_2.jpg", "week3_3.jpg"]
    // }
};
