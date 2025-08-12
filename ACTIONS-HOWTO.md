
# GitHub Actions: Windows Installer Build

## 0) 사전 준비
- GitHub 계정
- 새 레포지토리 (Public/Private 아무거나)
- 로컬에 Git, Node.js 설치

## 1) 업로드
```bash
# 압축 해제한 프로젝트 폴더에서
git init
git add .
git commit -m "TubeScout v0.4 with Actions"
git branch -M main
git remote add origin https://github.com/<YOUR_ID>/<YOUR_REPO>.git
git push -u origin main
```

## 2) Actions 실행
- GitHub 레포 → **Actions** 탭 → **Build Windows Installer** 워크플로 선택 → **Run workflow** 클릭
  - 또는 태그 푸시:
    ```bash
    git tag v0.4.0
    git push origin v0.4.0
    ```

## 3) 결과 다운로드
- 워크플로 실행 페이지 → **Artifacts** → **TubeScout-Installer** 클릭 → `.exe` 다운로드  
  (예: `TubeScout-Setup-0.1.0.exe`)

## 4) 환경 변수
- 앱 실행 시 `.env`에서 `YT_API_KEY`를 읽습니다.  
  인스톨러 빌드에는 필요하지 않지만, **실행 PC**에는 `.env`가 필요합니다.

## 5) 코드 서명(선택)
- 개인/기업 코드서명 인증서가 있다면, `electron-builder`에 서명 설정을 추가하세요.
- 없으면 미서명 설치 파일로 배포됩니다.
