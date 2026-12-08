# 디자인

이 문서가 alcolmeter 디자인 규칙의 단일 출처다. 화면, 컴포넌트, CSS, 글 레이아웃에 대한 판단은 이 문서를 근거로 한다. 여기 없는 판단은 "규칙 없음"으로 본다.

일러스트 기준은 article-illustrator 가 관리한다(`.claude/agents/article-manager/article-illustrator.md`).

## 표시 규칙

- **사용자 결정**: 사용자가 직접 정한 항목. 사용자 승인 없이 바꾸지 않는다.
- **확인 필요**: 메인 에이전트가 임시로 정했고 사용자 확인을 기다리는 항목. 확인되면 표시를 지운다.
- **보류**: 측정·확인 전이라 현재 값으로 운영하는 항목. 해소 조건과 기한을 함께 적는다. 해소되면 표시를 지운다. 지금 보류 항목은 없다.
- 표시가 없는 항목은 메인 에이전트가 정한 것이다.

## 레퍼런스 역할 (사용자 결정)

- 당근 SEED Design: ds 구조의 레퍼런스. 토큰 층위(팔레트·스케일 → 역할), 이름 규칙(`$color.fg.neutral-muted` 형식), 텍스트 스타일을 스케일과 역할로 나누는 방식, 컴포넌트 문서 형식(해부·속성·상태·가이드라인), 글쓰기 가이드 형식을 가져왔다. 색 값, 당근 브랜드, 글꼴, 이징 곡선 값은 가져오지 않았다.
- 토스피드: 콘텐츠 페이지와 글·이미지 구성의 레퍼런스. 좁은 단일 본문 칼럼(관찰값: 상세 본문 최대 폭 700px. 채택값은 토큰 절의 `$size.content` 640px), 17px 본문, 목록의 큰 글 1개와 카드 격자를 가져왔다. 글꼴(Toss Product Sans)과 글 속 상품 권유 배너("토스에서 카드 알아보기")는 가져오지 않았다. 관찰: 2026-09-30, https://toss.im/tossfeed 와 https://toss.im/tossfeed/article/installment_payments 의 HTML·CSS.
- SEED 확인 출처: 2026-09-30 GitHub daangn/seed-design 저장소의 `docs/content/foundations/*.mdx` 와 `packages/rootage/*.yaml`.

## 현재 코드와 규칙의 차이 (구현 시 고칠 목록)

- 글꼴이 공식 전체 woff2(굵기당 434~440KB, 2026-10-05 저장소 파일)이고 분할 서브셋과 본문 첫 조각 preload 가 없다(글꼴 절 웹폰트 파일과 로딩).

## 열린 질문

없음.

## 아이덴티티

### 한 줄 정의

글 서비스가 다루는 것은 `apps/articles/README.md` "서비스" 절을 따른다. alcolmeter 의 글은 그것을 검수된 사실과 그림으로 풀어 주는 읽을거리다. (사용자 결정)

### 규모 전제

글 서비스 소개와 발행 계획은 `apps/articles/README.md` 를 따른다. 3년이면 450편 이상이 쌓이므로 규칙은 글이 수백 편 쌓여도 같은 모습이 유지되는 쪽으로 정한다.

### 누구를 위한가

1. **주 독자: `apps/articles/README.md` 의 독자.** 한 편을 끝까지 따라올 수 있어야 한다.
2. **인용하는 사람: 기자, 작가, 교육자, 다른 블로거, 검색 엔진과 AI 답변.** 문장 하나, 수치 하나를 떼어 가도 뜻과 출처가 유지되어야 한다.

두 대상이 부딪히면 1번을 따른다. 사람이 읽기 좋은 글이 결국 인용된다.

### 페이지를 무엇을 위해 구성하는가

페이지는 목록과 상세 두 종류다(사용자 결정).

| 페이지 | 독자가 해야 하는 일 | 그래서 페이지가 하는 일 |
| --- | --- | --- |
| 목록 | 다음에 읽을 글을 고른다 | 그림과 제목, 요약으로 글의 주제를 한눈에 구분하게 한다 |
| 상세 | 한 편을 끝까지 이해하고, 필요한 사실을 가져간다 | 방해 없는 본문, 구획을 설명하는 그림(원칙 3), 작성일, 수정일, 출처를 보이게 둔다 |

### 성격

- **말투**: 정확하고, 차분하고, 친절하다. 설명하는 사람이지 파는 사람이 아니다.
- **시각**: 따뜻한 종이 같은 바탕, 호박색 한 가지 강조, 단색 면으로 그린 평면 2D 일러스트(`.claude/agents/article-manager/article-illustrator.md`). 화면 장식은 최소로 하고 그림이 분위기를 만든다.

### 디자인 원칙

원칙끼리 부딪히면 번호가 앞선 원칙이 이긴다.

#### 1. 읽기가 먼저다

본문 가독성, 이미지 로딩 속도, 접근성(WCAG 2.2 AA)이 장식보다 우선한다.

하지 않는 것:
- 본문을 가리거나 끊는 요소(팝업, 배너, 화면에 고정되는 헤더, 자동 재생)를 두지 않는다.
- 본문 칼럼을 `$size.content`(토큰 절 레이아웃)보다 넓게 만들지 않는다.
- 본문 글자에 음수 자간을 주지 않는다.
- 이미지 위에 글자를 얹지 않는다.

#### 2. 근거가 보인다

공신력은 디자인으로 드러난다. 작성일, 수정일, 출처를 숨기지 않는다.

하지 않는 것:
- 출처 없는 수치를 강조 스타일(굵게, 색)로 돋보이게 하지 않는다.
- 과장하거나 낚는 제목을 쓰지 않는다.
- 수정일이 있는데 작성일만 보여주지 않는다.

#### 3. 그림으로 이해시킨다

그림은 글을 다 쓴 뒤 article-illustrator 가 그린다. 표지 1장과 h2 구획마다 최대 1장이다. **사용자 결정(2026-10-11)** h2 가 없는 글은 본문 그림을 최대 1장 둔다. **사용자 결정(2026-10-19)** 그림은 그 구획의 핵심 하나를 보여주는 정보이지 빈자리를 채우는 장식이 아니다. 보여줄 핵심이 없는 구획은 그림 없이 둔다.

하지 않는 것:
- 이미지 안 글자는 그림 속 대상을 가리키는 짧은 라벨(이름, 수치)만 쓴다. 문장은 넣지 않고 글자만 있는 이미지는 만들지 않는다(WCAG 2.2 1.4.5). **사용자 결정(2026-10-12)**
  - 라벨이 든 이미지의 alt 와 캡션은 `apps/articles/WRITING_GUIDE.md` "이미지 대체 텍스트(alt)와 캡션" 절을 따른다. **사용자 결정(2026-10-12)**
  - 글꼴은 Paperlogy 500 또는 700. 글자 크기는 이미지 폭의 3.75% 이상으로, 이미지를 400px 폭으로 줄였을 때 15px(글꼴 절 최소 t1) 아래로 내려가지 않게 한다.
  - 글자와 바로 뒤 바탕의 대비는 4.5:1 이상(WCAG 2.2 1.4.3).
- 특정 제품의 사진, 상표, 라벨을 쓰지 않는다(사용자 결정).
- 주제와 관계없는 분위기용 이미지를 넣지 않는다.
- 만드는 과정이나 레시피를 단계별로 나눈 그림(1단계, 2단계…)을 만들지 않는다.

#### 4. 한 사람이 만든 것처럼 보인다

모든 화면과 그림은 같은 토큰, 같은 컴포넌트, 같은 일러스트 스타일에서 나온다.

하지 않는 것:
- 글마다 다른 색, 다른 레이아웃, 다른 그림체를 쓰지 않는다.
- 토큰을 거치지 않은 값을 CSS 에 직접 쓰지 않는다.
- `article-illustrator.md` 의 기준을 먼저 고치지 않고 일러스트 스타일을 바꾸지 않는다(`.claude/agents/article-manager/article-illustrator.md`).

#### 5. 적게 만든다

페이지 두 종류, 필요한 컴포넌트만 만든다. 새 색, 새 크기, 새 변형은 기존 것으로 안 되는 이유가 있을 때만 더한다.

하지 않는 것:
- 독자 상호작용 UI(좋아요, 댓글, 구독 팝업)를 만들지 않는다. 독자는 읽기만 한다(사용자 결정).
- "조금 더 눈에 띄게" 수준의 이유로 토큰이나 변형을 늘리지 않는다.

## 서비스 화면 문구

서비스 화면 문구(버튼, 안내 문구, 빈 상태, 날짜 같은 메타 표시, 메타 태그의 고정 문구)의 말투를 정한다. 블로그 글의 말투와 형식은 `apps/articles/WRITING_GUIDE.md` 가 맡는다.

### 어조

- 문체는 해요체만 쓴다. 블로그 글은 해요체와 하십시오체를 섞지만, 화면 문구는 짧아 한 화면 안에서 문체가 섞이면 어긋나 보인다.
  - 좋음: "아직 글이 없어요"
  - 나쁨: "아직 글이 없습니다"
- 문체 말고 어조와 금지 표현(과장, 유행어, 이모지, 음주 권유)은 블로그 글쓰기 문서의 "어조" 절을 따른다. **사용자 결정**
- 화면 문구에는 느낌표를 쓰지 않는다.

### 숫자와 날짜

- 화면에 보이는 숫자, 단위, 날짜 표기는 블로그 글 규칙의 "숫자와 단위" 절을 따른다.

## 토큰

글꼴, 글자 크기, 굵기, 행간은 글꼴 절에 있다. 이 절은 층위, 이름 규칙, 색, 간격, 레이아웃, 모서리, 그림자, 모션을 다룬다.

### 층위

SEED 의 구조를 따른다. 값에 이름을 주는 층과 의도에 이름을 주는 층을 나눈다.

| 층 | 이름 예 | 내용 | 누가 참조하나 |
| --- | --- | --- | --- |
| 1층 팔레트 | `$color.palette.amber-700` | 색의 실제 값 | 2층 역할 토큰, 일러스트 기준 문서만 |
| 1층 스케일 | `$dimension.x4`, `$radius.r3`, `$duration.d1` | 크기·시간의 유한한 단계 | 2층 역할 토큰, 컴포넌트 명세 |
| 2층 역할 | `$color.fg.neutral`, `$dimension.gutter`, `$text-style.article-body` | 디자인 의도 | 컴포넌트 명세, 화면 CSS |
| 색 견본(층 밖) | `$color.swatch.pale-yellow` | 글이 말하는 대상의 겉보기 색. 팔레트를 거치지 않고 값을 바로 가진다(아래 "색 견본 색") | ColorSwatch 명세만 |
| 3층 컴포넌트 명세 | `PostCard.title.color = $color.fg.neutral` | 컴포넌트 부위별 토큰 연결 | 구현 코드 |

규칙:
- 화면과 컴포넌트 CSS 의 색은 반드시 2층 역할 토큰을 쓴다. 팔레트 직접 참조는 반려한다. 예외는 ColorSwatch 의 원 칠 하나로, 색 견본 토큰(`$color.swatch.*`)을 쓴다. ColorSwatch 밖에서 색 견본 토큰을 쓰면 반려한다.
- 간격, 모서리, 시간은 역할 토큰이 있으면 역할 토큰, 없으면 스케일 토큰을 쓴다. 스케일에 없는 값은 쓰지 않는다.
- 같은 값이라도 의미가 다르면 다른 역할 토큰으로 둔다. 값이 아니라 의미 단위로 바꿀 수 있어야 한다(SEED 역할 색 원칙).

### 이름 규칙

- 형식: `${분류}.{속성}.{역할}-{변형}-{상태}`. 뒤쪽 조각은 필요할 때만 붙인다.
  - 색: `$color.{fg|bg|stroke}.{역할}[-{변형}][-{상태}]` 예: `$color.fg.neutral-muted`, `$color.bg.critical-weak`
  - 팔레트: `$color.palette.{색 이름}-{단계}` 예: `$color.palette.gray-900`
  - 색 견본: `$color.swatch.{색 이름}` 예: `$color.swatch.pale-yellow`. 색 이름은 대상(맥주 종류)이 아니라 색을 말한다(아래 "색 견본 색")
  - 스케일: `$dimension.x{배수}`(4px 배수), `$radius.r{배수}`, `$duration.d{단계}`, `$font-size.t{단계}`
  - 소수 배수는 밑줄: `$dimension.x0_5`
- 역할 이름은 SEED 어휘를 쓴다: `neutral`, `brand`, `critical`. 변형은 `muted`, `subtle`, `weak`. 새 어휘는 이 문서에 먼저 더한 뒤 쓴다.
- 분류 `swatch` 는 이 사이트가 더한 어휘다. 글이 말하는 대상의 색을 보여주는 값이라 `fg`·`bg`·`stroke` 어느 역할에도 맞지 않는다.
- 영어 소문자와 하이픈만 쓴다.
- CSS 변수로 내보낼 때는 `$` 를 떼고 점을 하이픈으로 바꾸고 접두사 `--am-` 를 붙인다.
  - `$color.fg.neutral-muted` → `--am-color-fg-neutral-muted`
  - `$dimension.x0_5` → `--am-dimension-x0_5`
- 값이 여럿인 간격 토큰은 CSS 변수에서 값마다 접미사를 붙인다: 위 `-top`, 선 아래 `-rule`, 아래 `-bottom`.
  - `$dimension.heading-2-gap` 선 아래 → `--am-dimension-heading-2-gap-rule`

### 테마

- 라이트 테마 하나로 시작한다. **사용자 결정(추천안 승인, 2026-09-30)**
- 역할 토큰은 테마별 값을 가질 수 있는 구조로 만든다. 다크 모드를 더할 때 역할 토큰 값만 추가하고 컴포넌트는 고치지 않는다.
  - 다크 값을 정할 때 지킬 조건: `stroke.neutral-muted` 는 그 테마의 `bg.layer-default`·`bg.neutral-weak` 와 3:1 이상. 색 견본 색(`$color.swatch.*`)은 테마별 값을 두지 않는다(아래 "색 견본 색").
- 움직임은 SEED 처럼 `preferred` 와 `reduced` 두 모드를 둔다(아래 모션).

### 색

#### 1층 팔레트

따뜻한 회색(gray), 호박색(amber), 빨강(red) 세 계열만 둔다. 회색은 노란 기가 약간 도는 종이 톤이다.

| 토큰 | 값 | 토큰 | 값 | 토큰 | 값 |
| --- | --- | --- | --- | --- | --- |
| `gray-00` | `#FFFFFF` | `amber-50` | `#FCF4E8` | `red-50` | `#FDEFED` |
| `gray-50` | `#FAF8F5` | `amber-100` | `#F7E4C7` | `red-100` | `#F9D5D0` |
| `gray-100` | `#F3F0EB` | `amber-200` | `#EFCB94` | `red-600` | `#B42A1F` |
| `gray-200` | `#E7E2DB` | `amber-300` | `#E3AA58` | `red-700` | `#8E2018` |
| `gray-300` | `#D5CEC5` | `amber-400` | `#D18B2C` | | |
| `gray-400` | `#B3ABA1` | `amber-500` | `#B8711A` | | |
| `gray-500` | `#8C847A` | `amber-600` | `#9A5A10` | | |
| `gray-600` | `#6B645C` | `amber-700` | `#7C470D` | | |
| `gray-700` | `#534D47` | `amber-800` | `#5E360B` | | |
| `gray-800` | `#3B3632` | | | | |
| `gray-900` | `#231F1C` | | | | |

팔레트 전체가 UI 에 쓰이지는 않는다. amber 의 중간 단계는 일러스트 색 기준(`.claude/agents/article-manager/article-illustrator.md`)의 기준점이다.

#### 2층 역할 색

| 토큰 | 팔레트 | 쓰임 |
| --- | --- | --- |
| `$color.fg.neutral` | gray-900 | 본문, 제목 |
| `$color.fg.neutral-muted` | gray-700 | 요약, 캡션, 표 머리 |
| `$color.fg.neutral-subtle` | gray-600 | 날짜 등 메타 정보, 푸터 |
| `$color.fg.brand` | amber-700 | 본문 링크 |
| `$color.fg.critical` | red-700 | 주의 콜아웃의 라벨 |
| `$color.bg.layer-default` | gray-00 | 페이지 바탕 |
| `$color.bg.neutral-weak` | gray-50 | 참고 콜아웃, 표 머리, 이미지 로딩 전 자리 |
| `$color.bg.critical-weak` | red-50 | 주의 콜아웃 |
| `$color.stroke.neutral-subtle` | gray-200 | 구분선, 표 선, 본문 h2 구획 선 |
| `$color.stroke.neutral-muted` | gray-500 | 바탕과 3:1 이상으로 갈려야 하는 작은 도형의 경계. 지금은 ColorSwatch 원 테두리뿐 |
| `$color.stroke.focus-ring` | amber-700 | 키보드 focus 표시 |

규칙:
- 브랜드 색(amber)은 링크와 focus 표시에만 쓴다. 제목, 배경, 버튼을 호박색으로 칠하지 않는다. 호박색은 일러스트가 충분히 보여준다.
- 빨강은 안전·법률 관련 주의에만 쓴다. 단순 강조에 쓰지 않는다.
- 색만으로 정보를 전달하지 않는다. 링크는 밑줄, 주의 콜아웃은 "주의" 라벨을 함께 둔다(WCAG 1.4.1).

#### 대비 계산 (WCAG 2.x 상대 휘도 공식으로 계산)

본문 글자는 4.5:1, 큰 글자와 UI 요소 경계·focus 표시는 3:1 이 AA 기준이다(WCAG 2.2 1.4.3, 1.4.11).

| 전경 | 배경 | 대비 | 판정 |
| --- | --- | --- | --- |
| fg.neutral (gray-900) | bg.layer-default (gray-00) | 16.35:1 | 통과 |
| fg.neutral (gray-900) | bg.neutral-weak (gray-50) | 15.43:1 | 통과 |
| fg.neutral (gray-900) | bg.critical-weak (red-50) | 14.60:1 | 통과 |
| fg.neutral-muted (gray-700) | bg.layer-default | 8.33:1 | 통과 |
| fg.neutral-muted (gray-700) | bg.neutral-weak | 7.86:1 | 통과 |
| fg.neutral-subtle (gray-600) | bg.layer-default | 5.83:1 | 통과 |
| fg.neutral-subtle (gray-600) | bg.neutral-weak | 5.50:1 | 통과 |
| fg.brand (amber-700) | bg.layer-default | 7.60:1 | 통과 |
| fg.critical (red-700) | bg.critical-weak | 7.91:1 | 통과 |
| stroke.focus-ring (amber-700) | bg.layer-default | 7.60:1 | 통과(3:1 기준) |
| stroke.focus-ring (amber-700) | bg.neutral-weak | 7.17:1 | 통과(3:1 기준) |
| stroke.focus-ring (amber-700) | bg.critical-weak | 6.78:1 | 통과(3:1 기준) |
| stroke.neutral-muted (gray-500) | bg.layer-default | 3.69:1 | 통과(3:1 기준) |
| stroke.neutral-muted (gray-500) | bg.neutral-weak | 3.48:1 | 통과(3:1 기준) |

참고: gray-500(3.69:1)과 amber-500(3.88:1)은 흰 바탕에서 4.5:1 에 못 미친다. 글자색 역할에 연결하지 않는다. gray-500 은 3:1 기준인 선 역할(`stroke.neutral-muted`)에만 쓴다.

#### 색 견본 색

ColorSwatch(컴포넌트 절)의 원을 칠하는 값이다. 글이 말하는 대상(맥주, 와인 등)의 겉보기 색을 대략 보여준다.

| 토큰 | 값 | 짝이 되는 글 속 색 이름 | 값의 출처 |
| --- | --- | --- | --- |
| `$color.swatch.pale-yellow` | `#F0D56B` | 연한 노란색 | 새 값. 형광 기 없는 밀짚 노랑 |
| `$color.swatch.dark-brown` | `#5E360B` | 짙은 갈색 | 일러스트 대상 색 "고동"과 같은 값(`.claude/agents/article-manager/article-illustrator.md`) |
| `$color.swatch.black` | `#2A2521` | 검은색 | 일러스트 대상 색 "먹"과 같은 값. 순수한 검정은 쓰지 않는다 |

규칙:
- 대략적인 디자인 값이다. SRM·EBC 같은 측정 단위를 옮긴 값이 아니고 조사 근거가 없다. 글에서 이 값을 수치 근거로 쓰거나 hex 를 보여주지 않는다.
- 이름은 색을 말한다(`pale-yellow`), 대상을 말하지 않는다(`american-lager` 아님). 그래서 맥주와 와인이 같은 토큰을 함께 쓴다.
- 일러스트 대상 색에 맞는 값이 있으면 그 값을 쓴다. 같은 술이 그림과 글 속 원에서 같은 색으로 보이게 한다. 없을 때만 새 값을 정한다.
- 새 값도 일러스트 대상 색의 금지(형광색, 원색 빨강·파랑, 보라, 분홍)를 따른다. 와인의 붉은 색처럼 금지와 부딪히는 색이 필요해지면 그때 따로 정한다.
- 테마와 관계없이 같은 값이다. 대상의 실제 색을 보여주는 값이라 다크 테마에서 바꾸지 않는다. 바탕과의 구분은 테두리(`stroke.neutral-muted`)가 맡는다.
- ColorSwatch 만 참조한다. 글자, 바탕, 선 등 다른 UI 에 쓰지 않는다(브랜드 색 규칙과 같은 이유).
- 표에 없는 색이 글에 필요하면 이 표에 이름·값·짝이 되는 색 이름을 먼저 더한다. 글쓴이가 hex 를 직접 넣는 방식은 두지 않는다(아이덴티티 절 원칙 4, 5).
- 대비 계산(테두리 없이 원만 둘 때): pale-yellow 는 흰 바탕과 1.45:1 이라 원이 바탕에 묻힌다. 테두리가 필요한 이유다. dark-brown 10.46:1, black 15.16:1.

### 간격

#### 1층 스케일 (4px 배수, rem 으로 내보낸다)

| 토큰 | 값 | 토큰 | 값 |
| --- | --- | --- | --- |
| `$dimension.x1` | 4px | `$dimension.x8` | 32px |
| `$dimension.x2` | 8px | `$dimension.x10` | 40px |
| `$dimension.x3` | 12px | `$dimension.x12` | 48px |
| `$dimension.x4` | 16px | `$dimension.x14` | 56px |
| `$dimension.x5` | 20px | `$dimension.x16` | 64px |
| `$dimension.x6` | 24px | `$dimension.x24` | 96px |

#### 2층 역할 간격

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| `$dimension.gutter` | base x4(16px), md 이상 x6(24px) | 화면 가장자리와 콘텐츠 사이. SEED `global-gutter`(16px)와 SEED 레이아웃 md 이상 여백(24px) |
| `$dimension.paragraph-gap` | x6(24px) | 본문 문단, 목록, 표 사이 |
| `$dimension.heading-2-gap` | 위 x12(48px), 선 아래 x6(24px), 아래 x4(16px) | 본문 h2 앞뒤. 위(`-top`)는 앞 내용과 구획 선 사이, 선 아래(`-rule`)는 선과 h2 글자 사이 |
| `$dimension.heading-3-gap` | 위 x10(40px), 아래 x3(12px) | 본문 h3 앞뒤 |
| `$dimension.figure-gap` | x10(40px) | 본문 그림 앞뒤 |
| `$dimension.caption-gap` | x3(12px) | 그림과 캡션 사이 |
| `$dimension.card-gap-x` | x8(32px) | 목록 카드 가로 간격 |
| `$dimension.card-gap-y` | x12(48px) | 목록 카드 세로 간격 |
| `$dimension.section-gap` | x24(96px) | 본문 끝과 참고 자료, 본문 끝과 푸터 등 페이지 큰 구획 사이 |

### 레이아웃

#### 폭 (rem 으로 둔다. 사용자가 글자 크기를 키우면 한 줄 글자 수가 유지된다)

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| `$size.content` | 40rem (640px) | 본문 칼럼. 17px 본문에서 한 줄 공백 포함 약 55자, 한글 음절 약 45자(Paperlogy 글자 폭: 한글 0.88em, 공백 0.22em) |
| `$size.page` | 74rem (1184px) | 목록 격자, 헤더, 푸터. **사용자 결정(2026-10-12)** |

#### 중단점 (모바일 우선)

| 이름 | 시작 폭 | 바뀌는 것 |
| --- | --- | --- |
| base | 0 | 목록 1열, 여백 16px |
| md | 768px | 목록 2열, 여백 24px |
| lg | 1024px | 목록 3열. 화면 1232px(`size.page` + 좌우 여백 48px)부터 폭이 더 늘지 않는다 |

### 모서리

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| `$radius.r3` | 12px | 모든 이미지, 콜아웃, 카드의 focus 표시 |
| `$radius.full` | 9999px | 원·알약 모양이 필요할 때만. 지금은 ColorSwatch 원뿐 |

모서리 값은 이 두 개뿐이다. 표와 인용문에는 모서리를 주지 않는다.

### 그림자

그림자 토큰은 두지 않는다. 떠 있는 UI(고정 헤더, 시트, 대화상자)가 없어서 쓸 곳이 없다. 영역 구분은 바탕색(`bg.neutral-weak`)이나 선(`stroke.neutral-subtle`)으로 한다. 떠 있는 UI 가 생기면 그때 추가한다.

### 모션

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| `$duration.d1` | 100ms | 스케일 |
| `$duration.d2` | 200ms | 스케일 |
| `$duration.color-transition` | d1 | 링크·카드 제목·여닫기 줄(참고 자료, 참고 Callout)의 색과 밑줄 변화 |
| `$timing-function.easing` | `ease-out` | 모든 전환 |

규칙:
- 움직임은 색과 밑줄 변화에만 쓴다. 이미지 확대, 카드 들림, 스크롤 등장 효과, 페이지 전환 애니메이션은 쓰지 않는다.
- `prefers-reduced-motion: reduce` 에서는 모든 duration 을 0 으로 바꾼다(motion `reduced` 모드).
- 200ms 를 넘는 움직임은 만들지 않는다.

## 글꼴

### 서체 (사용자 결정)

- 사이트 전체를 **Paperlogy(페이퍼로지)** 한 벌로 쓴다. 제목과 본문 모두 같은 서체이고, 위계는 크기·굵기·행간·색으로만 만든다.
- 제작: 이주임 리디자인, 김도균 기획, 저작권 PT&(피티앤). 한글은 G마켓산스, 라틴은 Montserrat 자형을 바탕으로 한다. 출처: 공식 배포본 v1.001 폰트 파일의 name 테이블(ID 0, 9), 공식 배포 페이지.
- 원본은 공식 배포 페이지(https://freesentation.blog/paperlogyfont)가 연결하는 GitHub 저장소(https://github.com/Freesentation/paperlogy)의 `woff2/` 폴더 파일을 그대로 받는다. 서브셋도 같은 저장소의 같은 버전 파일에서 만든다. 2026-10-05 기준 v1.001. 받은 버전, 날짜, 폴더를 ds 패키지의 글꼴 폴더 README 에 적는다. 비공식 미러(GitHub fonts-archive 등)의 파일은 쓰지 않는다.

### 쓰는 굵기: 3개

| 토큰 | 파일 | 값 | 쓰임 |
| --- | --- | --- | --- |
| `$font-weight.light` | Paperlogy-3Light | 300 | 17px 이상 본문 텍스트(본문, 요약) |
| `$font-weight.medium` | Paperlogy-5Medium | 500 | 17px 미만의 모든 텍스트, 본문 안 강조(`strong`), 표 |
| `$font-weight.bold` | Paperlogy-7Bold | 700 | 모든 제목(h1, h2, h3, 카드 제목) |

이 3개 말고는 쓰지 않는다. Paperlogy 는 9단계를 주지만 굵기마다 파일이 따로 있어서 굵기 하나가 늘 때마다 내려받을 글꼴 파일이 는다. 본문·작은 글자·제목 세 역할에 하나씩이면 위계가 선다.

- 본문이 Regular(400)가 아니라 Light(300)인 이유: 2026-09-30 에 macOS 에서 같은 17px 로 렌더링해 비교했을 때 Paperlogy 400 의 획이 Apple SD Gothic Neo Regular 보다 눈에 띄게 두껍고, Paperlogy 300 이 일반 본문 서체의 Regular 와 비슷한 획 굵기다. 이름이 아니라 보이는 굵기로 고른다.
- 17px 미만을 500 으로 올리는 이유: SEED 포용적 디자인 문서(foundations/inclusive-design)는 본문이 아닌 텍스트에 대해 "폰트 크기가 16px 미만인 경우 bold weight를 사용"하게 한다. 이 사이트의 가장 작은 크기가 15px 이라 같은 방향으로 한 단계 굵게 한다. 예외인 13px(t0)도 500 이다. 700 은 제목 전용이라 쓰지 않는다.
- `font-synthesis: none` 을 건다. 브라우저가 없는 굵기나 기울임을 가짜로 만들지 않게 한다.
- Paperlogy 에는 이탤릭이 없다. `em` 은 기울이지 않고 본문과 같게 표시한다. 강조가 필요하면 `strong`(500)만 쓴다.

### 장문 가독성 위험 (숨기지 않고 적는다)

Paperlogy 는 공식 배포 페이지에 "파워포인트를 위한 최고의 선택"이라고 소개된 발표용 서체다. 긴 본문용으로 소개된 서체가 아니다. 폰트 파일을 직접 확인해 찾은 위험과 대응을 적는다.

| 위험 | 근거 | 대응 |
| --- | --- | --- |
| 같은 이름 굵기가 일반 본문 서체보다 무겁다 | 17px 렌더 비교에서 400 이 Apple SD Gothic Neo Regular 보다 두꺼움 | 본문 300 |
| 300 의 가는 획이 다른 환경에서 흐릴 수 있다 | 렌더 비교를 macOS 에서만 했다 | 본문 300 유지. Windows 렌더 확인은 하지 않는다(사용자 결정) |
| 라틴 글자가 넓다 | 같은 영문 문자열 폭이 Apple SD Gothic Neo 보다 약 18% 넓다(Montserrat) | 영문 병기는 괄호 안 짧은 용어로만. 영문 장문 인용은 번역문만 본문에 두고 원문은 참고 자료의 출처로 대신한다(본문 각주 없음) |
| 커닝이 없다 | 폰트에 GPOS 테이블이 없다 | 영문 제목을 쓰지 않는다 |
| 숫자가 모두 같은 폭이다 | 0~9 의 너비가 모두 600 units(고정폭) | 표의 숫자 열이 자리 맞춤된다 |
| `℃` 글리프가 없다 | 폰트 cmap 에 U+2103 없음 | 온도는 `°C`(U+00B0 + C) 두 글자로 쓴다(`apps/articles/WRITING_GUIDE.md`) |

본문 가독성을 위한 설정:
- 본문 17px / 행간 30px(1.76). 크기는 토스피드 상세 본문 CSS(17px, 행간 1.6, 2026-09-30 관찰)를 따랐다. 행간 1.76 은 1.6 과 나란히 비교한 뒤 유지했다(사용자 결정).
- 자간은 모든 텍스트 스타일에서 0. 한글 본문에 음수 자간을 주지 않는다.
- `word-break: keep-all` 로 어절 단위 줄바꿈, `overflow-wrap: anywhere` 로 긴 URL 이 칼럼을 뚫지 않게 한다.
- 본문 칼럼 최대 폭은 `$size.content` 다. 값과 한 줄 글자 수는 토큰 절 레이아웃이 원본이다.

### 글자 크기와 행간

#### 1층 스케일

크기와 행간은 같은 번호끼리 짝을 지어 쓴다(SEED 방식). rem 은 1rem = 16px 기준이다.

| 번호 | `$font-size` | `$line-height` | 비율 |
| --- | --- | --- | --- |
| t0 | 0.8125rem (13px) | 1.25rem (20px) | 1.54 |
| t1 | 0.9375rem (15px) | 1.5rem (24px) | 1.60 |
| t2 | 1.0625rem (17px) | 1.875rem (30px) | 1.76 |
| t3 | 1.25rem (20px) | 1.75rem (28px) | 1.40 |
| t4 | 1.5rem (24px) | 2.125rem (34px) | 1.42 |
| t5 | 1.75rem (28px) | 2.375rem (38px) | 1.36 |
| t6 | 2.25rem (36px) | 2.875rem (46px) | 1.28 |

7단계뿐이다. 15px 보다 작은 글자는 만들지 않는다.
- 예외는 t0 하나다. t0 은 `$text-style.table-as-of`(표 기준 시점) 하나에만 쓴다. 다른 요소에는 넓히지 않는다. 날짜는 꼭 읽어야 하는 정보가 아니라 부가 정보라 읽기 쉬움을 조금 양보한다. **사용자 결정(2026-10-15)**
- 행간 20px 은 다른 단계처럼 4px 배수로 맞췄다. 이미지 라벨 최소 크기(아이덴티티 절 원칙 3, 15px)는 이 예외를 따르지 않는다.

#### 2층 텍스트 스타일

| 토큰 | 크기 | 굵기 | 색 | 쓰임 |
| --- | --- | --- | --- | --- |
| `$text-style.article-title` | base t5, md 이상 t6 | bold | fg.neutral | 상세 h1 |
| `$text-style.article-heading-2` | t4 | bold | fg.neutral | 본문 h2 (위에 구획 선, 컴포넌트 절 Prose) |
| `$text-style.article-heading-3` | t2 | bold | fg.neutral | 본문 h3. 본문과 크기가 같고 굵기(700 대 300)로 구분한다 |
| `$text-style.article-body` | t2 | light | fg.neutral | 본문 문단, 목록 |
| `$text-style.article-note` | t1 | medium | fg.neutral-muted | 캡션, 표, 참고 자료 항목 |
| `$text-style.meta` | t1 | medium | fg.neutral-subtle | 날짜, 푸터 |
| `$text-style.table-as-of` | t0 | medium | fg.neutral-subtle | 표 기준 시점만(컴포넌트 절). t0 을 쓰는 유일한 스타일 |
| `$text-style.card-title` | t3 | bold | fg.neutral | 목록 카드 제목 |
| `$text-style.card-title-feature` | base t4, md 이상 t5 | bold | fg.neutral | 목록 첫 카드 제목 |
| `$text-style.card-summary` | t1 | medium | fg.neutral-muted | 목록 카드 요약 |

위계 규칙:
- 제목은 굵기(700)와 크기로, 본문은 300 으로, 보조 텍스트는 작은 크기·500·옅은 색으로 구분한다.
- 본문 제목 위계는 h1 > h2 > h3 마다 크기가 한 단계 이상 벌어진다: h1 t5·t6, h2 t4 + 구획 선, h3 t2. h2 와 h3 를 붙은 단계(t4·t3)로 두지 않는다.
- 쓰는 제목 단계는 `apps/articles/WRITING_GUIDE.md` "글 구조" 절을 따른다.
- 화면 CSS 는 텍스트 스타일 토큰을 쓴다. 크기·굵기·행간을 따로 조합하지 않는다.

### 웹폰트 파일과 로딩

#### 파일 형식
- woff2 만 배포한다. TTF, OTF, woff 는 배포하지 않는다.

#### 분할 서브셋 (unicode-range)
- 공식 저장소 `woff2/` 의 v1.001 Light 전체 파일은 434,052바이트다(2026-10-05, `packages/ds/src/fonts/paperlogy/Paperlogy-3Light.woff2`). 한자·일본어를 뺀 한글·라틴만 남기면 약 135KB 다(2026-09-30 fontTools 로 v1.001 TTF 를 woff2 로 바꿔 측정. 같은 방식의 전체 파일은 약 410KB 라 공식 woff2 보다 약 5% 작다). 한 번에 받지 않고 나눈다.
- 한글 음절은 사용 빈도순으로 약 100자씩 조각으로 나눈다. KS X 1001 의 2,350자가 앞쪽 조각에 오게 한다. 나머지 음절까지 11,172자 전체를 조각으로 덮는다.
- 공식 배포 페이지에는 "한글 2,780자만 사용"이라고 쓰여 있지만, v1.001 폰트 파일의 cmap 에는 한글 음절 11,172자가 모두 있다(측정). 규칙은 파일 기준이다. 새 버전을 받으면 다시 센다.
- 첫 조각에는 기본 라틴(U+0020~007E), 본문에서 쓰는 기호(`° · – — ‘ ’ “ ” … ×`), 한글 자모, 가장 자주 쓰는 한글 음절을 넣는다.
- 일본어(가나 181자)와 한자(2,135자)는 v1.001 에 들어 있지만 넣지 않는다. 한자 병기가 필요해지면 조각을 추가한다.
- 조각마다 `@font-face` 를 따로 선언하고 `unicode-range` 로 범위를 적는다. 브라우저는 페이지에 나온 글자가 속한 조각만 받는다.
- 서브셋을 만들 때 폰트의 name 테이블(저작권, 라이선스 문구)을 지우지 않는다(라이선스 항목 참고).

#### font-display
- 세 굵기 모두 `font-display: swap`.
- `optional` 을 쓰지 않는다. `font-display` 는 `@font-face` 조각마다 따로 적용된다(CSS Fonts Level 4, font-display 서술자). 늦게 온 조각만 대체 글꼴로 남으면 한 문단 안에 두 글꼴이 섞인다.
- `swap` 으로 글꼴이 바뀔 때 레이아웃 이동을 줄이려고 대체 글꼴에 크기 보정값을 준다(아래).

#### 미리 받기(preload)
- 본문 굵기(300)의 첫 조각 하나만 preload 한다. 나머지는 preload 하지 않는다.

### 대체 글꼴 스택

```
"Paperlogy", "Paperlogy Fallback Apple", "Paperlogy Fallback Malgun",
"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", system-ui, sans-serif
```

- `Paperlogy Fallback Apple` 은 `local("Apple SD Gothic Neo")` 를 가리키는 `@font-face` 로, Paperlogy 와 줄 높이·너비가 맞게 보정한다.
  - 측정값(fontTools, Paperlogy v1.001, macOS 의 Apple SD Gothic Neo): 한글 음절 폭 Paperlogy 0.88em, 같은 한글 문자열 폭 차이 0.1% 미만. Paperlogy 의 hhea ascent 0.978em, descent 0.2em, line gap 0.
  - 보정: `size-adjust: 100%`, `ascent-override: 97.8%`, `descent-override: 20%`, `line-gap-override: 0%`.
- `Paperlogy Fallback Malgun` 은 `local("Malgun Gothic")` 을 같은 방식으로 보정한다. `ascent-override`, `descent-override`, `line-gap-override` 는 Paperlogy 값이라 Apple 과 같다.
  - `size-adjust` 는 주지 않는다(100% 와 같음). 맑은 고딕 폭 측정은 하지 않는다(사용자 결정).
- Android 는 기기·OS 버전·제조사에 따라 기본 한글 글꼴이 달라서(SEED foundations/typography) `local()` 보정을 하지 않고 `Noto Sans KR`, `system-ui` 로 떨어진다.
- 행간을 모든 텍스트 스타일에서 고정 길이로 주기 때문에 글꼴이 바뀌어도 줄 높이는 변하지 않는다.

### 라이선스 (공식 배포 페이지, 공식 v1.001 폰트 파일, OFL FAQ 에서 확인)

- **SIL Open Font License 1.1** 이다. 공식 배포 페이지 문구: "SIL 오픈폰트라이선스(OFL)에 따라 글꼴 단독 판매 또는 글꼴 라이선스 변경을 제외한 모든 상업적 행위 및 수정, 재배포가 가능". 폰트 name 테이블(ID 13)에도 OFL 1.1 문구가 있다.
- 상업적 사용: 허용.
- 웹폰트 제공: 허용. OFL FAQ(https://openfontlicense.org/ofl-faq/) 2.1 은 `@font-face` 로 제공하는 방법을 권하고, 2.4 는 저작자·저작권·라이선스 정보가 사용자에게 충분히 보이게 하라고 한다.
- woff2 변환과 서브셋: OFL FAQ 2.2, 2.6 에 따라 수정에 해당하고, OFL 은 수정을 허용한다. 수정본은 예약 글꼴 이름(RFN)을 쓸 수 없는데, Paperlogy 저작권 문구(name ID 0 "Copyright © 2024 PT&")에는 RFN 선언이 없어서 수정본도 "Paperlogy" 이름을 쓸 수 있다.
- 지킬 것:
  - 폰트를 단독으로 팔지 않는다.
  - ds 패키지의 글꼴 폴더에 OFL 전문(`OFL.txt`)과 저작권 표기를 함께 둔다.
  - 서브셋 파일에서 저작권·라이선스 name 레코드를 지우지 않는다.
  - 수정본도 OFL 로만 배포한다.
- 확인 못 한 것: 한글 자형의 바탕인 G마켓산스 원래 라이선스와 OFL 재배포의 관계. 제작자 쪽 문서에서 찾지 못했다. 법률 검토는 아니다.
- 새 버전을 받으면 name 테이블 ID 0, 13, 14 를 다시 확인한다.

## 컴포넌트

컴포넌트 명세 형식은 SEED 를 따른다: 해부(부위), 속성(변형), 상태, 토큰 연결, 가이드라인. 목록과 상세 두 페이지(사용자 결정)에 필요한 것만 둔다. 새 컴포넌트는 기존 것으로 안 되는 이유가 있을 때만 이 문서에 명세를 더한 뒤 추가한다.

### 공통 상태 규칙

인터랙션이 있는 요소는 링크(카드 링크, 본문 링크, 헤더 로고)와 여닫기 줄(SourceList `summary`, 참고 Callout `summary`)뿐이다.

| 상태 | 표시 |
| --- | --- |
| 기본 | 본문 링크: `fg.brand` + 밑줄. 카드·로고·여닫기 줄: 자기 색, 밑줄 없음 |
| hover | 본문 링크: 밑줄 두께 2px. 카드: 제목에 밑줄. 여닫기 줄: 라벨(참고 Callout 은 "참고: 제목")에 밑줄. hover 밑줄은 모두 두께 2px, 글자 아래 3px 띄움 |
| focus-visible | `stroke.focus-ring` 2px 실선, 요소 바깥 2px 띄움(`outline-offset: 2px`). 카드는 카드 전체를 감싸고 모서리 `radius.r3` |
| 방문함(visited) | 따로 표시하지 않는다 |

- focus 표시는 절대 지우지 않는다(`outline: none` 금지).
- 헤더를 화면에 고정하지 않으므로 focus 된 요소가 가려지지 않는다(WCAG 2.2 2.4.11).
- 스크롤 상자(`overflow` 가 `visible` 이 아닌 요소) 안에서 focus 받는 요소는 focus 표시가 상자에 잘리면 안 된다. 상자 안쪽 여백이나 요소 둘레 여백을 focus 표시 폭+띄움(4px, `x1`) 이상 둔다.
- 전환은 `duration.color-transition` 만 쓴다.
- 누를 수 있는 영역은 24×24px 이상(WCAG 2.2 2.5.8). 헤더 로고는 세로 44px 이상을 권장한다(SEED 포용적 디자인).

### 페이지 레이아웃

#### 공통 뼈대

```
SiteHeader (폭 size.page)
main
SiteFooter (폭 size.page)
```

- 모든 컨테이너는 가운데 정렬, 좌우 여백 `dimension.gutter`.
- 헤더는 스크롤을 따라오지 않는다.
- SiteHeader 와 main 사이 `x6`. SiteHeader 아래 간격 `x6` 과 합쳐 로고 줄에서 첫 콘텐츠까지 `x12` 다. 목록·상세 공통.

#### 목록 페이지

```
SiteHeader
h1 (시각적으로 숨김, 사이트 이름)
PostCard feature   ← 최신 글 1개
PostGrid           ← 나머지 글, PostCard default
SiteFooter
```

- 최신 글 1개를 크게 보여주고 나머지를 격자로 둔다(토스피드 목록의 큰 글 1개 + 격자 구조, 2026-09-30 관찰).
- PostCard feature 와 PostGrid 사이 `card-gap-y`.
- 격자 열 수: base 1열, md 2열, lg 3열. 가로 간격 `card-gap-x`, 세로 간격 `card-gap-y`.
- 격자 폭은 `size.page`. lg 칸 폭은 1024px 화면 304px, 1232px 이상 373px.
- PostCard feature 이미지만 즉시 로딩하고 가장 먼저 받는다. PostGrid 는 첫 줄도 지연 로딩한다.

#### 상세 페이지

한 칼럼이다. 화면 폭과 관계없이 배치가 같다.

```
SiteHeader
article
  ArticleHeader     ← 폭 size.content
  Cover             ← 폭 size.content
  Prose             ← 폭 size.content
  SourceList        ← 폭 size.content, 위 간격 section-gap
SiteFooter          ← 위 간격 section-gap
```

- 간격: ArticleHeader 아래 `x10`, Cover 아래 `x10`, SourceList 위 `section-gap`. ArticleHeader·Cover 간격은 스케일 값이다. `figure-gap` 은 본문 그림 전용이라 쓰지 않는다. SourceList 는 본문이 끝나고 보조 영역이 시작되는 큰 구획이라 `section-gap` 을 쓴다.
- 목차는 두지 않는다. 글을 짧게 쓰기 때문이다(구획 수는 `apps/articles/WRITING_GUIDE.md` "글 구조" 절). 그 규칙 전에 쓴 글도 목차 없이 보여 준다. **사용자 결정(2026-10-19)**
- 본문 폭은 `size.content` 로 고정한다(값과 한 줄 글자 수는 토큰 절 레이아웃). 상세 페이지의 이미지와 표도 모두 이 폭 안에 있다. 본문 칼럼 밖으로 나가는 요소는 없다.
- 본문 흐름을 끊는 요소(배너, 공유 버튼 줄, 구독 안내)를 두지 않는다.

### 컴포넌트 명세

#### SiteHeader

- 부위: 로고(텍스트 "alcolmeter", 첫 화면 링크).
- 로고는 `text-style.card-title`(t3, bold), `fg.neutral`.
- 위아래 간격 `x6`. 메뉴는 없다.
- 심볼을 붙이지 않는다(아래 "심볼과 파비콘").

#### SiteFooter

- `text-style.meta`. 위 간격 `section-gap`, 아래 간격 `x12`.

#### PostCard

카드 전체가 하나의 링크다. 배경과 테두리가 없다. 이미지와 글자만으로 카드를 만든다.

- 부위: 이미지, 제목, 요약, 날짜.
- 변형:

| 변형 | 이미지 | 제목 | 요약 | 쓰는 곳 |
| --- | --- | --- | --- | --- |
| `feature` | 16:9, 폭 `size.page` | `card-title-feature` | `card-summary`, 최대 3줄 | 목록 첫 글 |
| `default` | 16:9, 칸 폭 | `card-title` | `card-summary`, 최대 3줄 | 목록 격자 |

- 간격: 이미지와 제목 `x4`, 제목과 요약 `x2`, 요약과 날짜 `x2`. 글에 요약(`description`)이 없으면 요약 부위를 그리지 않고 제목과 날짜 사이를 `x2` 로 둔다.
- 날짜는 `text-style.meta`, 수정일이 있으면 수정일을 보여준다.
- 이미지 alt 는 글의 `coverAlt`. 카드 링크의 이름은 제목이 된다.
- 제목은 줄 수 제한을 두지 않는다(제목 30자 규칙으로 관리). 요약만 3줄 넘으면 말줄임.

#### PostGrid

- PostCard default 를 격자로 놓는다. 열 수와 간격은 위 목록 페이지 규칙.
- 목록 마크업은 `ul`/`li`.

#### ArticleHeader

- 부위와 순서: 제목(h1) → 메타 줄. 요약(`description`)은 보여주지 않는다. **사용자 결정(2026-10-10)**
- 제목 `text-style.article-title`, 메타 `text-style.meta`.
- `description` 을 쓸지는 `apps/articles/WRITING_GUIDE.md` 요약 절을 따른다. 쓰이는 곳은 이 문서의 PostCard 다.
- 메타 줄: "작성 2026년 9월 30일 · 수정 2026년 10월 2일". 수정일이 없으면 작성일만. 메타 줄에 무엇을 더 넣을지는 ds 범위 밖이다.
- 간격: 제목과 메타 `x4`, 헤더와 커버 `x10`.
- 읽는 시간, 조회수, 작성자 사진은 넣지 않는다.

#### Cover

- 16:9, 폭 `size.content`(본문과 같은 폭, 화면이 좁으면 본문과 같이 줄어듦), 모서리 `radius.r3`.
- 즉시 로딩하고 가장 먼저 받게 한다.
- 캡션 없음. alt 는 `coverAlt`.
- 아래 간격 `x10`(상세 페이지 간격).

#### Prose (본문)

본문 마크다운 요소의 스타일 묶음이다.

| 요소 | 스타일 | 간격 |
| --- | --- | --- |
| p, ul, ol | `article-body`, 목록 들여쓰기 `x6` | 사이 `paragraph-gap` |
| h2 | `article-heading-2`(t4), 위에 `stroke.neutral-subtle` 1px 구획 선(본문 폭 전체, `border-top`), 선과 글자 사이 `x6`(`padding-top`) | `heading-2-gap`: 앞 내용과 선 사이 `x12`, 아래 `x4` |
| h3 | `article-heading-3`(t2, bold). 선·색·장식 없음 | `heading-3-gap`: 위 `x10`, 아래 `x3` |
| a | `fg.brand` + 밑줄(1px, 글자 아래 3px 띄움) | |
| strong | 굵기 medium, 색 그대로 | |
| em | 본문과 같게(기울임 없음) | |
| blockquote | `article-body`, 왼쪽 `stroke.neutral-subtle` 3px 선, 왼쪽 안쪽 여백 `x5` | 사이 `paragraph-gap` |
| table | 폭 100%(`size.content`). `article-note`, 머리 행 `bg.neutral-weak`, 가로선만 `stroke.neutral-subtle`. 칸 여백 위아래 `x2`·좌우 `x3`. 머리 칸 굵기는 `article-note` 그대로(medium), 정렬은 열 정렬을 따른다 | 사이 `paragraph-gap` |
| hr | 쓰지 않는다. 구획은 h2 로 나눈다 | |
| del, s (취소선) | 쓰지 않는다. Prose 에 스타일을 두지 않는다. 마크다운의 `~`(물결)는 범위 표시(3~6%)로만 쓰고 취소선을 만들지 않는다 | |

- h2 와 h3 위계: h2 는 구획 선 + 24px + 앞 간격 48px(보이는 구획 경계 72px), h3 는 선 없이 40px. 크기는 h2 24px, h3 17px(본문과 같은 크기, 굵기 700 대 300). Prose 의 첫 요소가 h2 면 선과 위 간격을 주지 않는다(커버 바로 아래라 선으로 나눌 앞 내용이 없다). 글 구조 규칙상 리드를 두지 않으므로 첫 요소가 h2 인 경우가 흔하다.
- 제목과 그림이 붙으면 제목 간격이 그림 간격보다 우선한다. 그림 뒤 h2 는 위 `x12`(선까지), h3 는 위 `x10`. h2 바로 뒤 그림은 위 `x4`, h3 바로 뒤 그림은 위 `x3`.
- 표는 열이 적어도 항상 본문 칼럼 폭을 채운다(`width: 100%`). 더 좁은 표는 없다. **사용자 결정(2026-10-10)**
- 좁은 화면에서는 먼저 칸 안 글자를 줄바꿈한다(본문과 같은 `word-break: keep-all`, 단어 중간에서 끊지 않음). 줄바꿈해도 가장 긴 단어들의 합이 칼럼보다 넓으면 그때 표만 가로 스크롤한다. 페이지 전체가 가로로 밀리지 않게 한다.
- 숫자 열은 마크다운에서 오른쪽 정렬(`---:`)로 표시한 열이다. 다른 판별(내용 검사, 클래스)은 두지 않는다. 숫자 열은 머리 칸과 칸 모두 줄바꿈하지 않는다(`white-space: nowrap`). 수치와 단위가 두 줄로 갈리지 않게 하고, Paperlogy 숫자가 고정폭이라 오른쪽 정렬로 자리가 맞는다.
- 모든 본문 표는 스크롤 상자로 감싼다: `tabindex="0"`, `role="region"`, `aria-label="표"`. 키보드로 focus 해 방향키로 스크롤할 수 있어야 한다(WCAG 2.2 2.1.1). focus 표시는 공통 상태 규칙을 따르고 모서리는 주지 않는다.

##### 표 기준 시점 (TableAsOf)

표 바로 아래 오른쪽에 표 자료의 기준 시점을 짧게 적는 요소다. 표 아래에 시점을 줄글로 풀어 쓰는 대신 쓴다. **사용자 결정(2026-10-14)**: 표 아래 오른쪽, 작은 글씨, 짧은 표기.

- 부위: 글자 하나. 아이콘, 라벨("출처:" 등), 괄호를 붙이지 않는다.
- 문구: "{연}년 {월}월 기준" 하나로 고정한다. 예: "2026년 10월 기준". 월은 앞자리 0 없이 쓴다. 날짜 표기는 블로그 글 규칙의 "숫자와 단위" 날짜 형식과 ArticleHeader 메타 줄에 맞춘다(`apps/articles/WRITING_GUIDE.md` 숫자와 단위). 일 단위, 범위, 다른 꼬리말("확인", "현재")은 두지 않는다. **사용자 결정(2026-10-14)**: 날짜 형식 규칙에 예외를 두지 않는다("2026.10" 형식 쓰지 않음).
- 글자: `text-style.table-as-of`(t0 13px/20px, medium, `fg.neutral-subtle`). 15px 최소 크기의 유일한 예외다(글꼴 절 1층 스케일). **사용자 결정(2026-10-15)** 표 글자(`article-note`, t1, `fg.neutral-muted`)보다 작고 옅어 부가 정보로 읽힌다.
  - 더 옅게 하지 않는다. 색은 `fg.neutral-subtle` 이 4.5:1 을 넘는 가장 옅은 글자 역할이다(다음 단계 gray-500 은 3.69:1). 굵기는 글꼴 절 "17px 미만 500" 규칙대로 500 이다. 300 은 13px 에서 획이 더 가늘어져 읽기를 해친다(아이덴티티 절 원칙 1).
- 정렬: 오른쪽(`text-align: end`). 줄바꿈하지 않는다(`white-space: nowrap`, 가장 긴 문구도 13px 에서 약 130px 이라 320px 화면에서 한 줄).
- 위치와 간격: 표 스크롤 상자 바깥, 바로 뒤. 표와 사이 `x2`(8px, 칸 위아래 여백과 같다), 뒤 요소와 사이 `paragraph-gap`. 표와 기준 시점을 한 덩어리로 보고, 표 뒤 `paragraph-gap` 은 기준 시점 뒤로 옮긴다. 표 마지막 가로선에 바짝 붙여 따로 선 줄이 아니라 표에 딸린 꼬리표로 읽히게 한다(근접성). 그림 캡션 간격(`caption-gap`, x3)과 값이 달라 그 역할 토큰을 쓰지 않는다. 표가 가로 스크롤돼도 기준 시점은 칼럼 오른쪽 끝에 그대로 있다.
- 개수: 표 하나에 0개 또는 1개. 선택 요소다. 구조: 마크다운 표 하나를 감싸는 컴포넌트다(마크다운 표는 속성을 받지 못한다). 감싼 표가 정확히 1개가 아니면 빌드가 실패해야 한다.
- 글쓴이는 시점 값(`YYYY-MM`)만 넣고 문구는 컴포넌트가 만든다. 형식이 틀리면 빌드가 실패해야 한다.
- 한 표 안에서 행마다 시점이 다르면 그 시점은 칸 안에 쓰고(블로그 글 규칙), 기준 시점은 나머지 행 전체의 시점만 적는다.

마크업과 접근성 (WCAG 2.2):
- `caption`, `figure`/`figcaption` 을 쓰지 않는다. 둘 다 표의 접근 가능한 이름이 되는데, "2026년 10월 기준"은 표가 무엇인지 말해 주지 않아 이름으로 맞지 않다. 그리고 `caption` 은 스크롤 상자 안에서 표와 같이 밀린다.
- 출력은 표 스크롤 상자 바로 뒤의 형제 `p` 다(감싸는 요소를 더 만들지 않아 Prose 간격 규칙이 그대로 걸린다). 그 안 날짜를 `<time datetime="YYYY-MM">` 로 감싼다. 검색 엔진과 인용하는 쪽이 시점을 기계로 읽는다.
- `table` 에 `aria-describedby` 로 이 `p` 의 `id` 를 연결한다. 표에 들어갈 때 스크린 리더가 기준 시점을 표 설명으로 읽고(1.3.1), 읽기 순서상으로도 표 바로 뒤에 온다. `id` 는 페이지 안에서 겹치지 않아야 한다.
- 대비: `fg.neutral-subtle`/`bg.layer-default` 5.83:1, 4.5:1 통과(1.4.3, 토큰 절 대비 표). 13px 은 큰 글자가 아니라 4.5:1 기준을 쓴다.
- 크기는 rem 이라 브라우저 글자 크기 설정과 200% 확대를 따른다(1.4.4).
- 인터랙션 없음. focus 를 받지 않는다.

#### ColorSwatch (색 견본)

글이 대상(맥주, 와인 등)의 겉보기 색을 말할 때 색 이름 앞에 그 색을 칠한 작은 원을 두는 줄 안 요소다. 원은 이해를 돕는 장식이고, 뜻은 색 이름 글자가 전한다.

```mdx
| 맥주 | 색 | 맛 |
| --- | --- | --- |
| 미국식 라거 | <ColorSwatch color="pale-yellow">연한 노란색</ColorSwatch> | … |

슈바르츠비어는 <ColorSwatch color="dark-brown">짙은 갈색</ColorSwatch>이에요.
```

- 부위: 원, 색 이름(글자). 순서는 원 → 색 이름 하나뿐이다. 원만 두거나 글자 뒤에 원을 두는 형태는 없다.
- 속성:

| 속성 | 값 | 필수 | 없거나 틀리면 |
| --- | --- | --- | --- |
| `color` | 토큰 절 "색 견본 색" 표의 이름(`pale-yellow`, `dark-brown`, `black`) | 필수 | 빌드 실패. 표에 없는 이름, hex, CSS 색 이름도 빌드 실패 |
| children | 색 이름 글자(예: "연한 노란색") | 필수 | 비었으면 빌드 실패 |

- 변형, 크기 옵션, 상태는 없다.

원:
- 크기 `x3`(12px) 정사각, 모서리 `radius.full`(원). 본문(t2 17px)·표(t1 15px) 어디서나 같은 크기다. Paperlogy 한글 글자 높이(17px 에서 약 14px, 15px 에서 약 13px)보다 조금 작아 글자보다 앞서 보이지 않는다. rem 이라 브라우저 글자 크기 설정을 따른다.
- 칠: `$color.swatch.{color}`.
- 테두리: `stroke.neutral-muted` 1px 실선, 원 안쪽에 그린다(`box-sizing: border-box`, 바깥 지름은 12px 그대로). 연한 색(pale-yellow, 흰 바탕과 1.45:1)도 원 모양이 보이게 하는 장치다. 테두리는 바탕과 3:1 이상이라(`bg.layer-default` 3.69:1, `bg.neutral-weak` 3.48:1) 칠한 색과 관계없이 원 경계가 보인다. `stroke.neutral-subtle`(흰 바탕과 1.29:1)은 연한 원을 가르지 못해 쓰지 않는다.
- 그림자, 광택, 그러데이션을 넣지 않는다.

배치와 정렬:
- 원과 색 이름 사이 `x1`(4px). 17px 본문의 낱말 사이 공백(약 3.7px)과 비슷해 줄 안에 구멍을 내지 않고, 원과 이름이 한 덩어리로 읽힌다.
- 세로 정렬: 원의 가운데를 한글 글자의 세로 가운데에 맞춘다. 원을 `display: inline-block` 으로 두고 `vertical-align: calc(0.39em - var(--am-dimension-x3) / 2)`. 0.39em 은 Paperlogy 글자 상자(ascent 0.978em, descent 0.2em)의 가운데이고, 실측한 한글 글리프 가운데(0.395~0.398em, v1.001 Light·Medium, "연한노란색짙은갈검")와 0.01em 안이다. 대체 글꼴도 같은 ascent·descent 로 보정돼 있어 같은 자리에 온다(글꼴 절 대체 글꼴 스택).
  - `vertical-align: middle` 은 쓰지 않는다. 라틴 x-height(0.58em) 기준이라 원 가운데가 0.29em 에 와 한글보다 약 0.1em(17px 에서 1.8px) 낮다.
- 줄 높이를 바꾸지 않는다. 원(12px)이 행간(본문 30px, 표 24px)보다 작다. 감싸는 요소에 `height`, `line-height` 를 따로 주지 않는다(사용자의 글자 간격 조정을 막지 않는다, WCAG 2.2 1.4.12).
- 줄바꿈: 컴포넌트 전체에 `white-space: nowrap`. 원이 줄 끝에 홀로 남거나 색 이름이 두 줄로 갈리지 않는다. 그래서 색 이름은 짧게 쓴다(아래 작성).
- 앞뒤 간격을 따로 주지 않는다. 앞 낱말과는 글의 공백으로, 뒤 조사("짙은 갈색이에요")와는 붙여 쓴다.

색 이름 글자:
- 놓인 곳의 텍스트 스타일과 색을 그대로 물려받는다(본문 `article-body`, 표 `article-note`). 굵게, 색, 밑줄을 더하지 않는다(아이덴티티 절 원칙 2: 근거 없는 강조 금지).

토큰 연결:
- `ColorSwatch.dot.size = $dimension.x3`
- `ColorSwatch.dot.radius = $radius.full`
- `ColorSwatch.dot.fill = $color.swatch.{color}`
- `ColorSwatch.dot.stroke = $color.stroke.neutral-muted` (1px)
- `ColorSwatch.gap = $dimension.x1`
- `ColorSwatch.label = inherit`

다크 테마:
- 지금은 라이트 테마 하나다(토큰 절 테마, 사용자 결정). 컴포넌트는 다크 테마를 위해 따로 고칠 곳이 없게 만든다.
- 원의 칠은 테마와 관계없이 같은 값이다(대상의 실제 색이라). 검은 원이 어두운 바탕에, 연한 원이 밝은 바탕에 묻히지 않게 하는 일은 테두리 하나가 맡는다. 테두리 토큰 `stroke.neutral-muted` 의 다크 값을 다크 바탕과 3:1 이상으로 정하면, 칠이 무엇이든 원과 바탕 사이에 늘 보이는 경계가 생긴다(토큰 절 테마 조건).
- 강제 색 모드(Windows 고대비 등)에서는 원에만 `forced-color-adjust: none` 을 준다. 두지 않으면 칠이 지워진 빈 고리만 남아 뜻 없는 기호가 된다. 색 이름 글자는 시스템 색을 그대로 따른다.

마크업과 접근성 (WCAG 2.2):
- 출력: `<span class="…">` 안에 원 `<span aria-hidden="true"></span>` 과 색 이름 글자. 감싸는 요소에 `role`, `aria-label`, `title` 을 달지 않는다. 원에도 `role="img"`, `aria-label`, `title` 을 달지 않는다.
- 스크린 리더는 원을 건너뛰고 색 이름 글자만 읽는다("연한 노란색"). 같은 색을 두 번 읽지 않는다.
- 색만으로 정보를 전하지 않는다. 색 이름 글자가 항상 함께 있고, 원은 글자 없이 쓰이지 않는다(1.4.1).
- 원은 뜻을 전하지 않는 장식이라 1.4.11(비텍스트 대비) 적용 대상이 아니다. 그래도 테두리를 3:1 로 둬 모양이 보이게 한다.
- 감싸는 요소는 `display: inline`(기본값) 으로 둔다. `inline-flex` 로 바꾸지 않는다. 일부 스크린 리더 읽기 모드가 flex 상자를 앞뒤 글과 다른 항목으로 끊어 읽어, "슈바르츠비어는 / 짙은 갈색 / 이에요" 처럼 문장이 갈릴 수 있다.
- 인터랙션 없음. focus 를 받지 않는다.

작성:
- 글이 대상의 겉보기 색을 말할 때만 쓴다. 표의 색 열, 줄글에서 대상의 색을 말하는 자리(p, li, 표 칸)다.
- 쓰지 않는 곳: 제목(h1~h3), 참고 Callout 의 `summary` 제목, 그림 캡션과 alt(그림이 이미 색을 보여준다), 참고 자료, 요약(`description`), 링크 글자 안.
- 쓰지 않는 경우: 색이 아닌 비유("커피 같은 맛"), 대상의 색이 아닌 과정 설명("갈색으로 변한다"처럼 반응을 말할 때). 색 이름 없이 원만 두는 경우.
- 표에서는 색 열의 모든 행에 쓰거나 모두 쓰지 않는다. 일부 행만 원이 있으면 원 없는 행이 다른 뜻으로 읽힌다. 맞는 색 견본 토큰이 없는 행이 있으면 먼저 토큰을 더한다. 예외로 사용자가 특정 행에서 빼라고 하면 그 행만 뺀다.
- 줄글에서는 같은 색에 원을 한 글에서 처음 한 번만 단다.
- children 은 색 이름 글자만 넣는다. 다른 낱말, 조사, 강조(`strong`), 링크, 다른 컴포넌트를 넣지 않는다. 공백 포함 10자 이하(줄바꿈하지 않으므로 좁은 표 칸을 넓히지 않게 한다).
- `color` 는 children 과 짝이 맞아야 한다. 짝은 토큰 절 "색 견본 색" 표의 "짝이 되는 글 속 색 이름" 열이 정한다. 글 속 색 이름에 맞는 토큰이 없으면 가까운 토큰으로 대신하지 않고 메인 에이전트에 토큰 추가를 요청한다. 짝 검사는 디자인 리뷰가 한다(빌드는 이름이 표에 있는지만 검사한다).
- 글 속 색 이름 표현(어떤 말로 색을 부를지)은 블로그 글 규칙(`apps/articles/WRITING_GUIDE.md`)이 정한다. 이 컴포넌트는 그 말 앞에 원을 둘 뿐이다.

#### Figure

- 부위: 이미지, 캡션(선택).
- 변형:

| 변형 | 비율 | 폭 | 쓰는 곳 |
| --- | --- | --- | --- |
| `content` (기본) | 16:9 | `size.content` | h2 구획의 핵심을 보여주는 그림. 마크다운 이미지(`![]()`)도 이 변형과 같다 |
| `square` | 1:1 | `size.content` | 도구·재료 하나를 보여주는 그림 |

- 모든 그림은 본문 칼럼 폭(`size.content`)을 꽉 채운다. 더 넓지도 좁지도 않다. `wide` 변형은 없앴다. **사용자 결정(2026-10-10)**

- 모서리 `radius.r3`. 캡션은 `article-note`, 이미지와 `caption-gap`, 왼쪽 정렬.
- 앞뒤 간격 `figure-gap`. 제목과 붙을 때는 제목 간격이 우선한다(Prose).
- 두 장 나란히 놓기는 하지 않는다. 모바일에서 너무 작아진다.
- 그림 수는 아이덴티티 절 원칙 3을 따른다.
- 이미지가 오기 전 자리는 `bg.neutral-weak` 로 채우고 비율을 미리 잡아 레이아웃 이동을 막는다.

#### Callout

- 부위: 라벨, 제목(`note` 만), 화살표(`note` 만), 내용.
- 변형:

| 변형 | 라벨 | 제목 | 바탕 | 라벨 색 | 여닫기 | 쓰는 곳 |
| --- | --- | --- | --- | --- | --- | --- |
| `note` (기본) | "참고:" | 필수(`title`) | `bg.neutral-weak` | `fg.neutral-muted` | 접고 편다, 기본 닫힘 | 흐름 밖 보충 설명 |
| `caution` | "주의" | 없음 | `bg.critical-weak` | `fg.critical` | 없음, 항상 펼침 | 안전·법률 관련만 |

**사용자 결정(2026-10-12)**: 참고는 접고 펼 수 있고 기본으로 닫혀 있다. 주의는 항상 펼쳐 둔다(안전·법률 경고를 숨기지 않는다). 참고는 닫혀 있을 때 보이는 짧은 제목을 단다.

공통:
- 모서리 `radius.r3`, 테두리·아이콘·그림자 없음. 바깥 앞뒤 간격은 본문 요소와 같은 `paragraph-gap`.
- 내용 `article-body`, `fg.neutral`. 내용 안 문단 사이 `paragraph-gap`.
- 한 글에 합쳐서 4개 이하(`apps/articles/WRITING_GUIDE.md`).

`caution` (바뀌지 않음):
- 마크업: `aside` 안에 라벨 `p` 와 내용. `details` 를 쓰지 않는다.
- 안쪽 여백 `x5`. 라벨 `text-style.meta`(medium), `fg.critical`. 라벨과 내용 사이 `x2`.

`note` 마크업:
- 네이티브 `<details>`(`open` 속성 없음) 안에 `<summary>` 와 내용. 클라이언트 JS 0 으로 동작한다. 바탕은 `details` 에 준다.
- `summary` 안 순서: 글자 묶음(라벨 "참고:" + 공백 + 제목) → 화살표. 글자 묶음은 한 요소로 감싼다(hover 밑줄 대상).
- `summary` 안에는 글자와 화살표만 둔다. 제목 요소(h2·h3), 링크, 다른 인터랙션 요소를 넣지 않는다.

`note` 여닫기 줄(summary):
- 글자: 라벨과 제목 모두 `text-style.meta` 의 크기·굵기(t1, medium). 라벨 "참고:" 는 `fg.neutral-muted`, 제목은 `fg.neutral`. 지금 라벨과 같은 크기라 닫힌 콜아웃이 본문(t2 light)이나 h3(t2 bold)와 시선을 다투지 않고, 색 차이로 라벨과 제목이 갈린다.
- 제목이 길면 줄바꿈한다(`word-break: keep-all`, 말줄임 없음).
- 화살표: 글자 묶음 오른쪽 끝에 `↓`(U+2193), 제목과 같은 색(`fg.neutral`)·크기. `aria-hidden="true"` 인 `span`. 열리면 180도 돌려 `↑` 방향. 전환 효과 없음. 글자 묶음과 화살표 사이 최소 `x3`. 제목이 여러 줄이면 화살표는 첫 줄에 맞춘다(위 정렬).
- 브라우저 기본 삼각형은 숨긴다: `list-style: none`, `::-webkit-details-marker` 숨김.
- 누를 영역: `summary` 가 콜아웃 폭 전체를 채운다. 안쪽 여백 `x5`(사방). 닫힌 콜아웃은 상자 전체가 누를 영역이다(한 줄 제목 기준 높이 64px). `cursor: pointer`.
- 상태(SourceList 와 같음):
  - hover: 글자 묶음에 밑줄(2px, 글자 아래 3px). 화살표는 밑줄 없음. 바탕색은 바꾸지 않는다.
  - focus-visible: `stroke.focus-ring` 2px 실선, 바깥 2px(`outline-offset: 2px`). 모서리 `radius.r3`(`summary` 에 `border-radius: r3`). 닫혀 있으면 상자 전체를, 열려 있으면 여닫기 줄을 감싼다.
  - 전환은 `duration.color-transition` 만.

`note` 열린 상태:
- `summary` 의 아래 안쪽 여백이 `x5` → `x2` 로 바뀐다. 그래서 제목 글자와 내용 사이가 `x2`(8px)로, `caution` 의 라벨-내용 간격과 같다.
- 내용은 안쪽 여백 위 0, 좌우·아래 `x5`.
- 바탕, 모서리, 크기 외 다른 변화 없음. 여닫을 때 높이 애니메이션 없음.

`note` 작성:
- 제목은 `title` 속성으로 필수다. `title` 이 없거나 빈 문자열이면 빌드가 실패해야 한다(조용히 기본 제목을 넣지 않는다).
- `title` 은 HTML `title` 속성으로 내보내지 않는다(툴팁이 생기고 스크린 리더가 이름을 두 번 읽을 수 있다).
- `caution` 에 `title` 을 주면 빌드가 실패해야 한다.
- 제목 문구(길이, 형태)는 블로그 글 규칙이 정한다(`apps/articles/WRITING_GUIDE.md`).

```mdx
<Callout title="미국의 스위트 사이다와 하드 사이다">

본문 문단.

</Callout>

<Callout variant="caution">

본문 문단.

</Callout>
```

접근성 (WCAG 2.2):
- 접근 가능한 이름은 `summary` 의 글자 그대로 "참고: {제목}"이다(4.1.2). `aria-label`, `aria-labelledby`, `role` 을 달지 않는다.
- 열림·닫힘 상태는 `details`/`summary` 가 알린다. `aria-expanded`, `aria-controls` 를 달지 않는다.
- 키보드: Tab 으로 `summary`, Enter·Space 로 여닫기(브라우저 기본, 2.1.1). focus 표시는 위 상태 규칙(2.4.7).
- 상태를 색이 아니라 화살표 방향과 내용 노출로 보인다(1.4.1).
- 대비: 제목 `fg.neutral`/`bg.neutral-weak` 15.43:1, 라벨 `fg.neutral-muted`/`bg.neutral-weak` 7.86:1, focus 표시는 상자 바깥 페이지 바탕 위 7.60:1(토큰 절 대비 표).
- 닫힌 상태에서도 내용은 HTML 에 있다. 검색 엔진과 AI 답변이 읽는다.
- `caution` 은 `details` 를 쓰지 않는다. 경고는 접힌 채로 지나칠 수 없게 항상 보인다.

#### SourceList (참고 자료)

글 끝에 출처를 모아 두는 접힌 목록이다. 본문에는 각주 번호와 출처 링크가 없다. 출처는 최대 5개이고 기본으로 닫혀 있다. **사용자 결정(2026-10-10)**

- 마크업: 네이티브 `<details>`(`open` 속성 없음) 안에 `<summary>` 와 목록. 클라이언트 JS 0 으로 동작한다.
- 부위: 여닫기 줄(`summary`: 라벨 + 화살표), 출처 목록(`ul`).
- 바탕 없음, 모서리 없음. `details` 위아래에 `stroke.neutral-subtle` 1px 선.

여닫기 줄(summary):
- 라벨 "참고 자료 {N}개"(N 은 출처 수). 라벨은 제목 요소가 아니다. `summary` 안에 h2 를 넣지 않는다.
- 라벨 `text-style.article-body`, `fg.neutral`.
- 화살표: 라벨 오른쪽 끝에 `↓`(U+2193, Paperlogy 에 있는 글자), 라벨과 같은 색·크기. `aria-hidden="true"` 인 `span` 으로 넣는다. 열리면 `↑` 방향이 되도록 180도 돌린다. 돌릴 때 전환 효과는 주지 않는다(토큰 절 모션, 공통 상태 규칙).
- 브라우저 기본 표시(삼각형)는 숨긴다: `summary` 의 `list-style: none`, `::-webkit-details-marker` 숨김.
- 줄 전체가 누를 영역이다. 폭 `size.content` 전체, 위아래 안쪽 여백 `x2`(높이 46px). `cursor: pointer`.
- 상태: hover 때 라벨에만 밑줄(2px, 띄움 3px). focus-visible 은 공통 규칙(`stroke.focus-ring` 2px, 바깥 2px), 모서리 없음.

출처 목록(열린 상태):
- `ul`, 본문 목록과 같은 점 표시·들여쓰기 `x6`. 번호를 붙이지 않는다(번호로 가리킬 각주가 없다).
- 여닫기 줄과 목록 사이 별도 간격 없음. 목록 아래 안쪽 여백 `x4`. 항목 사이 `x2`.
- 항목 `article-note`. 항목 안 URL 은 본문 링크 스타일(`fg.brand` + 밑줄). 긴 URL 은 `overflow-wrap: anywhere` 로 칼럼 안에서 끊긴다.
- 항목 형식(저자, 제목, 발행처, 연도, URL)은 `apps/articles/WRITING_GUIDE.md` 출처 절을 따른다.

접근성:
- 열림·닫힘 상태와 버튼 역할은 `details`/`summary` 가 스크린 리더에 알린다. `aria-expanded` 를 따로 달지 않는다.
- 키보드: Tab 으로 `summary` 에 가고 Enter·Space 로 여닫는다(브라우저 기본 동작).
- `summary` 안에 링크나 다른 인터랙션 요소를 넣지 않는다.
- 닫힌 상태에서도 출처는 HTML 에 있다. 검색 엔진과 AI 답변이 읽을 수 있다.

운영:
- 출처가 없는 글은 발행하지 않는 것이 원칙이라 항상 있다. 6개 이상이면 이 컴포넌트는 그대로 다 보여주므로, 개수 제한은 글 쪽에서 지킨다.
- 페이지에 한 번, Prose 뒤에만 둔다.

### 심볼과 파비콘

- 심볼은 정사각 타일 위 원 3개("거품 3개")다. 리부트 전 마크(git `db9a7e2^:apps/web/static/favicon.svg`)를 다시 쓴다. **사용자 결정(2026-10-21)**
- 도형(viewBox 0 0 32 32): 타일 32×32, 모서리 없음. 원 `cx11 cy13 r4.5`, `cx21 cy13 r3.5`, `cx16 cy22 r4`. 좌표와 크기는 원본 그대로이며, 픽셀 격자에 맞추려고 원 크기를 바꾸지 않는다. **사용자 결정(2026-10-21)**
- 색: 바탕 병 초록 `#4A7A55`, 원 셋 모두 쌀 흰색 `#FBF8F1`(대비 4.71:1). **사용자 결정(2026-10-21)**
- 심볼 색은 일러스트 팔레트(`.claude/agents/article-manager/article-illustrator.md` 색)에서만 가져온다. 사이트 CSS 토큰(토큰 절)에 넣지 않고, 화면 CSS 가 이 값을 참조하지 않는다.
- 심볼에 글자(영문 표기 포함)를 넣지 않는다. 헤더 로고는 텍스트 워드마크(SiteHeader)를 그대로 쓰고, 페이지 안에 심볼을 두지 않는다. **사용자 결정(2026-10-21)**
- 다크 모드 변형을 두지 않는다. 타일이 불투명해서 어떤 탭 바 위에서도 같게 보인다.
- 파일: `favicon.svg`(원본), `favicon.ico`(16·32px), `apple-touch-icon.png`(180×180, 불투명, 모서리 없음). 홈 화면 아이콘 모서리는 OS 가 깎는다.
- 웹 앱 manifest 아이콘과 기본 OG 이미지는 아직 정하지 않았다.

### 이미지 비율과 배치

| 쓰임 | 비율 | 표시 폭 | 원본 최소 가로 |
| --- | --- | --- | --- |
| 커버 | 16:9 | `size.content` | 2400px (목록 feature 카드 폭 `size.page` 1184px 의 2배 2368px 을 올림) |
| 목록 카드 | 16:9 (커버를 그대로 사용) | 칸 폭 | 커버와 같음 |
| OG 이미지 | 1.91:1, 1200×630 (Meta 공유 이미지 권장값, developers.facebook.com/docs/sharing/webmasters/images) | - | 커버에서 가운데 잘라 만든다 |
| 본문 `content` | 16:9 | `size.content` | 1280px |
| 본문 `square` | 1:1 | `size.content` | 1280px |

- 비율은 16:9 와 1:1 두 개뿐이다. 다른 비율은 쓰지 않는다.
- 커버 하나로 커버, 카드, OG 를 모두 만든다. 글마다 썸네일을 따로 만들지 않는다.
- 커버 안전 영역(사용자 결정): OG 는 16:9 에서 위아래를 약 3.5% 씩 잘라낸다. 그래서 커버의 안전 영역은 위아래 가장자리 5%, 좌우 가장자리 8% 다. 주 대상을 이 안쪽에 둔다. 본문 그림(`content`, `square`)은 잘리지 않으므로 안전 영역 규칙이 없다.
- 원본 최소 가로는 화면 표시 폭 중 가장 큰 폭의 2배(고해상도 화면)다. 커버는 상세에서 640px 이지만 목록 feature 카드에서 1184px 까지 커지므로 2400px 이다.
- 화면에 나가는 파일은 AVIF 또는 WebP, 크기에 맞는 여러 폭(`srcset`)으로 만든다. 무게 기준: 2400px 커버 250KB 이하, 1280px 본문 그림 150KB 이하. 넘으면 인코딩 품질을 낮추고, 그래도 넘으면 도형 수를 줄여 다시 만든다(`.claude/agents/article-manager/article-illustrator.md`).
- 모든 이미지에 `width`/`height`(또는 비율)를 지정해 레이아웃 이동을 막는다.
