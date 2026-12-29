# 이재우 — 개발자 포트폴리오

이재우의 개인 포트폴리오 사이트입니다.

**[사이트 보기](https://gugukorn.github.io/)**

## 콘텐츠 수정

- 이력과 프로젝트 문구는 `index.html`의 해당 섹션에서 수정합니다.
- 연락처 링크는 `#contact .contact-secondary`에서 추가하거나 수정합니다.
- 제목과 설명에는 기관, 역할, 기간, 실제 수행한 업무를 적습니다.
- 소개는 특정 기술이나 직무로 한정하지 않고, 경력 다음에 프로젝트를 보여줍니다.
- 프로젝트 설명에서는 본인 담당 기능과 팀 전체의 결과를 구분합니다.
- 기존에 공유한 프로젝트 앵커 주소는 내용을 옮겨도 유지합니다.

## 경력기술서

- 공개 PDF: `assets/documents/jaewoo-lee-career.pdf`
- 소개 영역, 경력 제목 옆, 연락처 영역에서 새 탭으로 열 수 있습니다.
- PDF를 갱신할 때는 같은 파일명을 사용하고, 세 곳의 쪽수 표시를 함께 확인합니다.
- PDF는 `.gitattributes`에서 바이너리 파일로 관리합니다.

## 포트폴리오 PDF

- 공개 PDF: `assets/documents/jaewoo-lee-portfolio.pdf`
- 경력 섹션과 연락처 영역의 `포트폴리오 PDF 다운로드`로 내려받습니다. 첨부 경력기술서 PDF와는 별개의 문서입니다.
- 내용을 수정한 뒤 `npm ci`와 `npm run build:pdf`를 실행하면 현재 페이지 내용으로 PDF를 다시 만듭니다. Chrome이 설치되어 있거나 `CHROME_PATH`가 지정되어 있어야 합니다.
- 배포 브랜치에 `index.html`, `styles.css`, 프로젝트 이미지 등이 push되면 GitHub Actions(`.github/workflows/portfolio-pdf.yml`)가 PDF를 다시 만들고, 바뀐 경우에만 PDF를 커밋합니다.

경력 / 개인·팀 프로젝트 / 자격증 / 교육사항을 하나의 페이지에서 확인할 수 있도록 구성했으며, **HTML, CSS, JavaScript**를 기반으로 제작했습니다.

- 저장소: [gugukorn/gugukorn.github.io](https://github.com/gugukorn/gugukorn.github.io)
- 배포 주소: [gugukorn.github.io](https://gugukorn.github.io/)
- 기본 브랜치: `codex/recruiter-portfolio`
- GitHub Pages: **Deploy from a branch → codex/recruiter-portfolio → / (root)**

`codex/recruiter-portfolio` 브랜치에 push하면 GitHub Pages가 사이트를 빌드하고 배포합니다. 진행 상태는 저장소의 Actions에서 확인할 수 있습니다.
