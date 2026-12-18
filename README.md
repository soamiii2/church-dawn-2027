# 2027 신년축복 특별새벽기도회 · Vercel 배포
1. Neon에서 PostgreSQL 데이터베이스를 만든 뒤 SQL Editor에서 schema.sql 전체를 한 번 실행합니다.
2. ZIP을 풀고 package.json이 있는 폴더 전체를 Git 저장소에 올려 Vercel에서 Import합니다. Framework Preset은 Other, Node.js는 22.x를 선택합니다. 빌드와 경로 설정은 vercel.json에 있습니다.
3. Vercel 프로젝트의 Environment Variables에 DATABASE_URL(Neon 연결 문자열), ADMIN_USERNAME(교역자용 로그인 이름), ADMIN_PASSWORD(새로 만든 긴 전용 비밀번호)를 등록합니다. 관리자 로그인은 이 사이트 전용입니다. Google이나 ChatGPT 계정 비밀번호를 입력하지 마세요.
4. Deploy를 누릅니다. 환경 변수를 나중에 추가했다면 Redeploy합니다.
5. 메인 페이지에서 테스트 은혜기대를 작성하고 다른 브라우저에서 조회합니다. 각 요일 페이지에서 기도제목을 제출한 뒤 /admin/prayers 에서 관리자 아이디와 비밀번호로 확인합니다. 공개 댓글 목록에는 기도제목이 표시되지 않습니다.

운영 데이터는 Neon에 저장됩니다. 기존 특새 사이트에 작성된 글은 이 패키지에 포함되지 않습니다. QR코드나 교회 도메인을 새 배포로 연결하려면 새 주소를 사용하세요.
요일별 정보는 src/days.json, 영상 링크는 src/media.json, 이미지는 public/에 있습니다.
