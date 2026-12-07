
/* 페이지: 플러스원(pages/quangkhai030215/index.html)
   만든 사람: 이름(quangkhai030215)
   맡은 기능: 대전 날씨 조회 및 달리기 추천
   수업 밖 문법: async/await, fetch API
<<<<<<< HEAD
   생성형 AI 사용 기록:  사용하지 않음
=======
   생성형 AI 사용 기록: 사용하지 않음
>>>>>>> 8a8b519728e072327396964ee60d5c5da02e0afd
*/

// app.js : 대전 날씨와 달리기 추천

async function loadPlusOne() {
  const result = document.getElementById("result");
  const key = getKey("DATA_GO_KR_KEY");

  if (key === "") {
    setState(result, "error", "keys.js에 DATA_GO_KR_KEY가 없습니다.");
    return;
  }

  setState(result, "loading", "대전 날씨를 불러오는 중입니다.");

  try {
    // 현재 날짜와 시간을 기준으로 발표 시각 계산
    const now = new Date();
    const baseDate = new Date(now);
    baseDate.setHours(baseDate.getHours() - 1);

    const pad = function (n) {
      return String(n).padStart(2, "0");
    };

    const dateText =
      baseDate.getFullYear() +
      pad(baseDate.getMonth() + 1) +
      pad(baseDate.getDate());

    const baseTime = pad(baseDate.getHours()) + "00";

    // 기상청 단기예보 API 주소
    const params = new URLSearchParams({
      serviceKey: key,
      pageNo: "1",
      numOfRows: "1000",
      dataType: "JSON",
      base_date: dateText,
      base_time: baseTime,
      nx: "67",
      ny: "100"
    });

    const url =
      "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst?" +
      params.toString();

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || !data.response ||
        data.response.header.resultCode !== "00") {
      throw new Error(
        data.response?.header?.resultMsg || "날씨 정보를 가져오지 못했습니다."
      );
    }

    const items = data.response.body.items.item;

    // 가장 가까운 예보 시간의 날씨 정보 찾기
    const firstTime = items
      .filter(item => item.category === "TMP")
      .map(item => item.fcstTime)
      .sort()[0];

    const getValue = function (category) {
      const found = items.find(item =>
        item.category === category &&
        item.fcstTime === firstTime
      );
      return found ? found.fcstValue : "-";
    };

    const temperature = Number(getValue("TMP"));
    const rain = getValue("PTY");
    const sky = getValue("SKY");
    const rainAmount = getValue("PCP");

    let skyText = "맑음";

    if (rain !== "0" && rain !== "-") {
      skyText = "비 또는 눈";
    } else if (sky === "4") {
      skyText = "흐림";
    } else if (sky === "3") {
      skyText = "구름 많음";
    }

    let recommendation = "";
    let reason = "";

    if (rain !== "0" && rain !== "-") {
      recommendation = "실내 운동을 추천합니다.";
      reason = "비나 눈이 예상되어 야외 달리기는 주의가 필요합니다.";
    } else if (temperature >= 5 && temperature <= 25) {
      recommendation = "오늘은 달리기 좋은 날이에요!";
      reason = "기온이 달리기에 비교적 적당합니다.";
    } else if (temperature < 5) {
      recommendation = "따뜻하게 입고 짧게 달리세요.";
      reason = "기온이 낮아 체온 유지에 주의해야 합니다.";
    } else {
      recommendation = "무리하지 말고 실내 운동을 추천합니다.";
      reason = "기온이 높아 더위에 주의해야 합니다.";
    }

    result.innerHTML = `
      <div class="weather-card">
        <h2>대전 오늘의 날씨</h2>
        <p>예보 시간: ${firstTime.slice(0, 2)}:${firstTime.slice(2)}</p>
        <p>날씨: ${escapeHTML(skyText)}</p>
        <p>기온: ${temperature}℃</p>
        <p>강수량: ${escapeHTML(rainAmount)}</p>
      </div>

      <div class="recommend-card">
        <h2>오늘의 달리기 추천</h2>
        <p>${escapeHTML(recommendation)}</p>
        <p>${escapeHTML(reason)}</p>
      </div>
    `;

    setState(result, "done", "");

  } catch (err) {
    setState(result, "error", "날씨 정보를 불러오지 못했습니다: " + err.message);
  }
}

loadPlusOne();
