// 퀴즈 데이터를 이곳에서 관리합니다.
// 이미지 파일 위치: public/assets/quiz/
// 파일 이름 규칙: quiz_week1.jpg, quiz_week2.jpg ... quiz_week15.jpg

export const QUIZ_DATA = {};

// 1주차부터 15주차까지 데이터 자동 생성
for (let i = 1; i <= 15; i++) {
    QUIZ_DATA[i] = {
        id: i,
        // 질문은 "아래 문제를 보고 정답을 고르세요"로 통일 (이미지에 문제가 있으므로)
        question: `${i}주차: 아래 문제를 보고 정답을 선택하세요.`,

        // 기본적으로는 단일 이미지 (quiz_weekN.jpg)
        image: `quiz_week${i}.jpg`,

        // 보기는 기본적으로 1, 2, 3, 4번으로 설정 (이미지에 보기가 있다고 가정)
        options: ["1번", "2번", "3번", "4번"],

        // 정답 설정 (0: 1번, 1: 2번, 2: 3번, 3: 4번)
        // ※ 정답을 바꾸시려면 아래 answer 숫자를 변경하세요!
        answer: 0,
        explanation: "이곳에 문제에 대한 해설이 들어갑니다." // 기본 해설
    };
}

// [1주차 특별 설정] 1주차는 이미지가 11장 + 해설 + 터치 정답 기능
QUIZ_DATA[1] = {
    id: 1,
    question: "1주차: 내용을 모두 읽고 문제를 풀어보세요. (총 11페이지)",
    // 이미지 11장 베열 설정
    images: Array.from({ length: 11 }, (_, i) => `quiz_week1_${i + 1}.jpg`),
    options: ["1번", "2번", "3번", "4번"],
    answer: 0,
    explanation: "1주차 오리엔테이션 내용을 잘 숙지하셨군요! 농식품재료학의 전반적인 흐름을 이해하는 것이 중요합니다.",
    touchLayout: '2x2' // 1주차에도 그림을 누르면 정답 체크되도록 설정
};

// [2주차 특별 설정]
QUIZ_DATA[2] = {
    id: 2,
    question: "다음 사진의 작물은 무엇인가요? (정답 그림을 직접 누르세요)",
    image: "quiz_week2.jpg",
    // touchLayout: '2x2' (격자) 또는 'vertical' (세로 4칸) 중 선택
    touchLayout: '2x2',
    options: ["사과", "배", "포도", "복숭아"],
    answer: 0,
    explanation: "이 작물은 '사과'입니다. 장미과에 속하며 대표적인 온대 과일입니다."
};

// 개별적으로 수정하고 싶다면 아래에서 덮어쓰기 하시면 됩니다.
// 예: 1주차 정답이 3번이라면?
QUIZ_DATA[1].answer = 2; // (0부터 시작하므로 2가 3번입니다)
