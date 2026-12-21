# 칸칸대한민국 로고 시안

서비스 로고를 프로젝트 성격(육각 칸, 실제 지도 데이터, 사이트 색)에 맞게 다시 그린 시안 4개입니다. **시안 단계**라 사이트의 아이콘·파비콘·og-image·매니페스트·상단 막대는 바꾸지 않았습니다.

- 비교 화면: [`compare.html`](compare.html). 외부 자원 없이 이 파일 하나로 열립니다.
- 전체 캡처: [`compare.png`](compare.png)
- 시안 SVG: [`svg/`](svg/)

## 시안

| 시안 | 무엇에서 출발했고 무엇이 읽히나 | 약점 | 글자 |
| --- | --- | --- | --- |
| A. 칸칸 두 칸 | 이름의 '칸칸'을 그림으로 옮겼다. 육각 칸 두 개가 이웃 칸 자리로 이어져 한 칸씩 넘어가며 본다는 뜻이 읽힌다. 16px 에서도 그대로 보인다. | 그림만으로는 지도·대한민국이 읽히지 않는다. 육각형 짝은 흔한 모양이다. | 고운바탕 Bold, '칸칸'만 주황 |
| B. 육각 반도 | 실제 1km 칸 4만 개(`web/data/tiles`)를 큰 칸 65개로 묶어 남한과 제주를 그렸다. 시도 경계를 따라 주황 세 가지로 나눴다. 칸으로 된 대한민국 지도라는 게 바로 읽힌다. | 16·32px 에서는 칸 없는 반도 윤곽으로 바꿔야 해서 작은 크기에선 '칸'이 안 보인다. 큰 칸으로 묶으면 울릉도·독도가 빠진다. | Pretendard ExtraBold |
| C. ㅋ 칸 글자 | '칸'의 첫소리 ㅋ을 지도 칸으로 찍어 큰 칸 하나에 담았다. 칸 = 글자 = 지도라는 말장난과 한글이 드러난다. | 칸으로 찍은 ㅋ은 획이 지그재그라 작은 크기에서 덜 또렷하다. 'ㅋ'이 웃음(ㅋㅋ)으로 읽힐 수 있다. | 검은고딕(Black Han Sans) |
| D. 칸 표시(핀) | 지금 아이콘(주황 육각 + 붉은 점)을 이어받아 육각 칸의 아래 꼭짓점을 늘여 지도 핀으로 만들었다. '우리 동네 한 칸을 찍는다'가 읽힌다. 16px 에서 가장 또렷하다. | 지도 앱 핀이라는 흔한 기호라 지도 서비스 일반으로 보일 수 있다. 공공데이터·통계라는 성격은 그림에 없다. | Pretendard ExtraBold, '칸칸'만 주황 |

색은 모두 사이트 CSS 변수에서 가져왔습니다: `--lacquer #1c1915`, `--pearl #f2ead8`, `--food #ea9602`, `--production #d15d4d`(`web/css/style.css`). 붉은색과 푸른색을 함께 쓰는 원형(태극 문양), 정부 상징, 문명 시리즈 상징과 닮지 않게 원과 청홍 짝을 피했습니다.

## 파일

시안마다(`a` ~ `d`):

| 파일 | 쓰는 자리 |
| --- | --- |
| `x-symbol.svg` | 상징 (64 상자, 투명 바탕). 48px 이상 |
| `x-symbol-32.svg` | 32px 판 (B 는 칸 없는 반도 윤곽) |
| `x-symbol-small.svg` | 16px 판 (C 는 칸을 붙여 획을 굵게, D 는 가운데 붉은 칸을 뺌) |
| `x-app-icon.svg` | 512 정사각 앱 아이콘. 원형·둥근 사각으로 잘려도 남는 가운데 80% 안에 상징을 둠(maskable) |
| `x-lockup-dark.svg`, `x-lockup-light.svg` | 상징 + 글자, 어두운 바탕용·밝은 바탕용 |

글자는 모두 윤곽선(path)이라 글꼴이 없어도 같게 보입니다.

## 글꼴과 라이선스

세 글꼴 모두 SIL Open Font License 1.1 입니다. 상업적 이용과 로고 사용이 허용되고, 글자를 윤곽선으로 바꿔 넣은 그림은 글꼴 파일 배포에 해당하지 않습니다. 글꼴 파일은 저장소에 넣지 않았습니다.

| 글꼴 | 시안 | 출처 | 라이선스 |
| --- | --- | --- | --- |
| Gowun Batang Bold (고운바탕) | A | github.com/google/fonts `ofl/gowunbatang` | OFL 1.1 (Copyright 2021 The Gowun Batang Project Authors) |
| Pretendard ExtraBold | B, D | github.com/orioncactus/pretendard | OFL 1.1 (Copyright 2021 Kil Hyung-jin, Reserved Font Name 'Pretendard') |
| Black Han Sans (검은고딕) | C | github.com/google/fonts `ofl/blackhansans` | OFL 1.1 (Copyright 2015 The Black Han Sans Project Authors) |

## 다시 만들기

```bash
sh docs/brand/logo-concepts/src/fetch_fonts.sh                                    # 글꼴 (글자를 바꿀 때만)
uv run --no-project --with fonttools docs/brand/logo-concepts/src/glyphs.py       # 글자 → 윤곽선 (glyphs.json)
node docs/brand/logo-concepts/src/grid.mjs                                        # 실제 칸 → 큰 칸 (grid.json)
uv run --no-project --with pillow docs/brand/logo-concepts/src/crop.py            # 운영 화면 캡처에서 상단 막대 (topbar.png)
node docs/brand/logo-concepts/src/build.mjs                                       # svg/ 와 compare.html
cd tests && node ../docs/brand/logo-concepts/src/shot.mjs                         # compare.png (tests 의 Playwright)
```

## 상단 막대 글자 "대한민국"에 대해

`web/index.html` 의 상단 막대 글자는 `<span class="brand-name">대한민국</span>` 이지만, 첫 공개 커밋(8d72a97, 2026-11-30)부터 `web/js/app.js` 가 `site.json` 을 읽은 뒤 이 글자를 `SITE.name`("칸칸대한민국")으로 바꿉니다. `site.json` 의 `name_status` 에는 "decided by the owner on 2026-11-30; change only here" 라고 적혀 있습니다. 그래서 HTML 의 "대한민국"은 일부러 줄인 이름이 아니라 스크립트가 돌기 전 잠깐 보이는 자리표시 글자입니다. 운영 화면 캡처(`docs/media/intro/*-desktop.png`)에도 "칸칸대한민국"으로 나옵니다. 다만 폭 760px 이하에서는 `.brand-name { display: none }`(`web/css/style.css`) 으로 글자가 아예 숨고 상징만 남습니다.

같이 확인한 것: 상단 막대의 상징은 CSS 의 육각 도장(`.seal`)이 아니라, `css/logos.css` 가 불린 뒤 정부 상징 그림(`web/assets/logos/nation/korea.png`)으로 바뀝니다. 앱 아이콘(`web/icons/*.png`)과 파비콘(`web/index.html` 안의 SVG)은 주황 테두리 육각형 안 붉은 원이고, 공유 그림(`web/og-image.png`)에는 상징이 없습니다. 아이콘 PNG 를 만드는 스크립트는 저장소에 없습니다.

## 추천

**B. 육각 반도.** 상징 그림만으로 '칸'과 '대한민국 지도'가 함께 읽히는 것은 B 뿐이고, 사이트가 그리는 실제 1km 칸에서 바로 만들어 이 프로젝트에만 있는 그림이다. 작은 크기에서 칸 없는 반도 윤곽으로 바뀌는 것이 약점이라, 모든 크기에서 같은 그림 하나를 원하면 A(칸칸 두 칸)가 다음 선택이다.
