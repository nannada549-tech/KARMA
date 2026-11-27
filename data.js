// ─────────────────────────────────────────────
//  여기만 수정하면 사이트 내용이 바뀝니다.
//  프롬프트는 `백틱`으로 감싸면 줄바꿈이 그대로 유지돼요.
//  (글 안에 ` 기호가 들어가면 \` 로 써주세요)
//  이미지는 images 폴더에 올리고 "images/파일명.png" 로 적으면 됩니다.
// ─────────────────────────────────────────────
window.DATA = {
  SITE: {
    title: "ARCHIVE",            // 브라우저 탭에 보이는 이름
    subtitle: "Select Character", // 오른쪽 위 작은 글자 (지우고 "" 로 두면 사라져요)
    loadingIcon: "✦"             // 로딩 바를 따라 달리는 아이콘 (이모지도 가능: 🥀 🕊️ 🗝️ ...)
  },

  // 선택창에 나란히 서는 순서대로예요. 몇 명이든 추가할 수 있어요.
  CHARACTERS: [
    {
      id: "noir",                       // 겹치지 않는 영어/숫자 (주소에 쓰여요)
      name: "NOIR",                     // 선택창 모서리에 들어가는 영문 이름
      image: "images/noir.jpg",         // 선택창 판에 들어가는 사진 (세로로 긴 사진, 얼굴이 위쪽에)
      figure: "images/noir-full.png",   // 캐릭터 화면 왼쪽 전신 (투명 PNG)
      appearance: `여기에 NOIR의 외형 프롬프트를 붙여넣으세요.`,
      outfit: `여기에 NOIR의 의상 프롬프트를 붙여넣으세요.`
    },
    {
      id: "karma",
      name: "KARMA",
      image: "images/karma.jpg",
      figure: "images/karma-full.png",
      appearance: `여기에 KARMA의 외형 프롬프트를 붙여넣으세요.`,
      outfit: `여기에 KARMA의 의상 프롬프트를 붙여넣으세요.`
    },
    {
      id: "ang3l",
      name: "ANG3L",
      image: "images/ang3l.jpg",
      figure: "images/ang3l-full.png",
      appearance: `여기에 ANG3L의 외형 프롬프트를 붙여넣으세요.`,
      outfit: `여기에 ANG3L의 의상 프롬프트를 붙여넣으세요.`
    },
    {
      id: "kestrel",
      name: "KESTREL",
      image: "images/kestrel.jpg",
      figure: "images/kestrel-full.png",
      appearance: `여기에 KESTREL의 외형 프롬프트를 붙여넣으세요.`,
      outfit: `여기에 KESTREL의 의상 프롬프트를 붙여넣으세요.`
    }
  ]
};
