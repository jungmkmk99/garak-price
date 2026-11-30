# 가락시장 시세

정연규 님(땅두릅·아스파라거스·건고추·고춧가루·쌀, 가락시장 출하)을 위한 휴대폰 시세 앱입니다. 설치는 [설치안내.md](설치안내.md)를 보세요.

## 구성

| 경로 | 내용 |
|---|---|
| `docs/` | 앱 (GitHub Pages로 공개). `index.html`, `app.js`, `sw.js`(오프라인·업데이트), `manifest.webmanifest`, `icons/` |
| `docs/data/config.json` | 작물 설정 (상자 크기, 등급, 출하 철 안내 문구, 자료 출처) |
| `docs/data/crops/*.json` | 날짜별 kg당 가격 `{"d","p":{"특","상","중"},"v":거래량kg}` |
| `docs/data/meta.json` | 받은 날(`fetched_at`), 자료 마지막 날(`data_end`), 작물별 예시/실제 여부 |
| `docs/data/holidays.json` | 그래프에 표시하는 날 (설날·추석·정월대보름·신정)과 시장 쉬는 날 |
| `scripts/fetch_prices.py` | 실제 시세 수집 (표준 라이브러리만 사용). 설정은 `scripts/sources.json` |
| `scripts/make_sample_data.py` | 인증키 오기 전 예시 자료 만들기 |
| `.github/workflows/daily-prices.yml` | 매일 06:00(KST) 수집 후 `docs/data` 저장 |
| `design-proposal.html`, `출시전-수정-프롬프트.md` | 설계안·시안과 출시 전 수정 명령 |

## 로컬에서 보기

```
py -m http.server 8765 --directory docs
```
→ http://localhost:8765

## 자료 출처

- 땅두릅·아스파라거스: 한국농수산식품유통공사 전국 공영도매시장 정산정보(`B552845/katSale/trades`), 가락시장(110001). 2026-11-29 실제 응답으로 확인했습니다. 한 행은 법인·등급·산지별 묶음이고, 상·중·하는 가락시장 공식 시황 방식에 맞춰, 그날 기준 포장(땅두릅 2kg, 아스파라거스 1kg) 상자들을 값 순서로 줄 세워 상자 수 가중으로 위 20%·가운데 60%·아래 20%의 평균을 냅니다(상자 값 = `totprc / 상자 수`). 경매 등급 이름은 법인마다 달라 쓰지 않습니다. 땅두릅은 소분류 '땅두릅'만, 아스파라거스는 '수입'을 뺍니다. 작물당 하루 요청 1번입니다.
- 건고추(200/241/00 화건, 도매 상품·중품)·쌀(100/111/01, 도매 상품)·고춧가루(200/248/00, 소매 상품): KAMIS `periodProductList`. 건고추는 가락시장 경매에 나오지 않아 KAMIS를 씁니다.
- 응답 모양을 다시 볼 때: GitHub Actions의 **가락시장 응답 확인**을 실행하면 `scripts/probe/garak_probe.json`에 결과(인증키 제외)가 저장됩니다.
- 명절: 2026년까지 `scripts/common.py`의 표. 이후는 한국천문연구원 특일 정보에서 받습니다.

## 앱을 고친 뒤

`docs/sw.js`의 `VERSION`을 올리세요(예: `garak-v2`). 그래야 휴대폰에 설치된 앱이 다음에 열 때 새 화면으로 바뀝니다.
