-- 원래 문구 그대로인 글과 안내만 다듬는다. 직접 고친 내용은 바꾸지 않는다.
UPDATE posts SET body='<p>매일 지나던 길에서 인사를 나눈 날입니다.</p>' WHERE board='shots' AND slug='shots-15' AND body='<p>매일 지나던 길에서 처음 인사를 나눈 날입니다.</p>';
UPDATE posts SET excerpt='매일 지나던 길에서 인사를 나눈 날입니다.' WHERE board='shots' AND slug='shots-15' AND excerpt='매일 지나던 길에서 처음 인사를 나눈 날입니다.';
UPDATE posts SET body='<p>10분은 카메라를 내려놓고 시작합니다.</p>' WHERE board='steps' AND slug='steps-2' AND body='<p>처음 10분은 카메라를 내려놓고 시작합니다.</p>';
UPDATE posts SET excerpt='10분은 카메라를 내려놓고 시작합니다.' WHERE board='steps' AND slug='steps-2' AND excerpt='처음 10분은 카메라를 내려놓고 시작합니다.';
UPDATE boards SET description='맨 위 글의 제목은 스튜디오 이름이며, 전화번호와 주소, 안내가 홈페이지 전체에 표시됩니다.' WHERE slug='info' AND description='첫 번째 글의 제목은 스튜디오 이름이며, 전화번호와 주소, 안내가 홈페이지 전체에 표시됩니다.';
UPDATE boards SET description='앞의 5개 글이 메인 화면의 인화지가 되고, 전체가 밀착 인화지에 표시됩니다. 대표 이미지로 사진을 올리세요.' WHERE slug='shots' AND description='앞의 5개 글이 첫 화면의 인화지가 되고, 전체가 밀착 인화지에 표시됩니다. 대표 이미지로 사진을 올리세요.';
