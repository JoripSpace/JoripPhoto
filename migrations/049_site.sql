CREATE INDEX idx_public_posts_order ON posts(board,display_order,id) WHERE deleted_at IS NULL AND approval_status='approved' AND visibility='public';
CREATE INDEX idx_consultation_recent ON form_submissions(form_id,created_at DESC,id,status);
UPDATE site_settings SET setting_value='["dashboard","users","posts","media","settings","modules","audit","forms"]' WHERE setting_key='enabled_modules';
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('info','기본 정보','첫 번째 글의 제목은 스튜디오 이름이며, 전화번호와 주소, 안내가 홈페이지 전체에 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('info-phone','info','phone','전화번호','text',1,'[]','','02-000-0000',0,unixepoch()*1000,unixepoch()*1000),
 ('info-address','info','address','주소','text',1,'[]','','',1,unixepoch()*1000,unixepoch()*1000),
 ('info-hours','info','hours','문의 시간 안내','text',0,'[]','','',2,unixepoch()*1000,unixepoch()*1000),
 ('info-notice','info','notice','오시는 길 안내','textarea',0,'[]','한 줄에 하나씩 적습니다.','',3,unixepoch()*1000,unixepoch()*1000),
 ('info-business','info','business','사업자 정보','text',0,'[]','','사업자등록번호 000-00-00000',4,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('info','info-1','조립사진관','','<p>조립사진관</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('info-1','info-phone','02-000-0000'),
 ('info-1','info-address','서울특별시 중구 조립로 5, 지하 1층'),
 ('info-1','info-hours','오전 11시부터 저녁 8시까지, 월요일은 쉽니다.'),
 ('info-1','info-notice','을지로 골목 안쪽 붉은 전구가 켜진 계단으로 내려오세요
장비가 많으면 건물 앞에 잠시 차를 세울 수 있습니다'),
 ('info-1','info-business','사업자등록번호 000-00-00000'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='info' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('shots','사진','앞의 5개 글이 첫 화면의 인화지가 되고, 전체가 밀착 인화지에 표시됩니다. 대표 이미지로 사진을 올리세요.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('shots-kind','shots','kind','촬영 종류','text',1,'[]','','인물',0,unixepoch()*1000,unixepoch()*1000),
 ('shots-year','shots','year','찍은 해','text',0,'[]','','2026',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('shots','shots-1','여든두 번째 생일','손주가 보내 드린 촬영권으로 오셨습니다. 웃지 않으셔도 된다고 말씀드렸더니 이 표정이 나왔습니다.','<p>손주가 보내 드린 촬영권으로 오셨습니다. 웃지 않으셔도 된다고 말씀드렸더니 이 표정이 나왔습니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-2','다리 위의 연습','공연 전날, 관객이 없는 곳에서 한 번 더 추고 싶다고 했습니다.','<p>공연 전날, 관객이 없는 곳에서 한 번 더 추고 싶다고 했습니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-3','꽃을 든 스물아홉','회사를 그만둔 날 찍었습니다. 꽃은 직접 골라 왔습니다.','<p>회사를 그만둔 날 찍었습니다. 꽃은 직접 골라 왔습니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-4','바닷가의 불꽃','불꽃이 꺼지기까지 40초, 세 장을 찍었습니다.','<p>불꽃이 꺼지기까지 40초, 세 장을 찍었습니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-5','그림자까지 두 사람','식이 끝나고 해가 기울 때 풀밭을 함께 걸었습니다.','<p>식이 끝나고 해가 기울 때 풀밭을 함께 걸었습니다.</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-6','들판에서','바람이 부는 쪽을 보고 서 달라고만 부탁했습니다.','<p>바람이 부는 쪽을 보고 서 달라고만 부탁했습니다.</p>',5,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-7','해 지는 물가','사진은 그만 찍고 앉아서 쉬자고 한 뒤에 찍은 한 장입니다.','<p>사진은 그만 찍고 앉아서 쉬자고 한 뒤에 찍은 한 장입니다.</p>',6,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-8','계단에 쏟아진 색종이','하객이 던진 색종이가 땅에 닿기 전에 찍었습니다.','<p>하객이 던진 색종이가 땅에 닿기 전에 찍었습니다.</p>',7,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-9','아빠와 나','태어난 지 석 달, 저녁 빛이 창으로 들어오는 20분 동안.','<p>태어난 지 석 달, 저녁 빛이 창으로 들어오는 20분 동안.</p>',8,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-10','손을 잡고','아이는 비눗방울을 보느라 한 번도 뒤돌아보지 않았습니다.','<p>아이는 비눗방울을 보느라 한 번도 뒤돌아보지 않았습니다.</p>',9,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-11','오십 년을 함께','금혼식 기념 촬영에서 할머니가 농담을 하셨습니다.','<p>금혼식 기념 촬영에서 할머니가 농담을 하셨습니다.</p>',10,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-12','겹친 찻잔','빛은 왼쪽 창 하나만 썼습니다.','<p>빛은 왼쪽 창 하나만 썼습니다.</p>',11,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-13','공방의 선반','가마에서 나온 순서대로 놓인 그릇을 그대로 찍었습니다.','<p>가마에서 나온 순서대로 놓인 그릇을 그대로 찍었습니다.</p>',12,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-14','창가의 튤립','시들기 직전이 가장 붉었습니다.','<p>시들기 직전이 가장 붉었습니다.</p>',13,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('shots','shots-15','신문 가게 아저씨','매일 지나던 길에서 처음 인사를 나눈 날입니다.','<p>매일 지나던 길에서 처음 인사를 나눈 날입니다.</p>',14,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('shots-1','shots-kind','인물'),
 ('shots-1','shots-year','2026'),
 ('shots-2','shots-kind','무대'),
 ('shots-2','shots-year','2026'),
 ('shots-3','shots-kind','인물'),
 ('shots-3','shots-year','2026'),
 ('shots-4','shots-kind','인물'),
 ('shots-4','shots-year','2025'),
 ('shots-5','shots-kind','결혼식'),
 ('shots-5','shots-year','2025'),
 ('shots-6','shots-kind','인물'),
 ('shots-6','shots-year','2026'),
 ('shots-7','shots-kind','결혼식'),
 ('shots-7','shots-year','2026'),
 ('shots-8','shots-kind','결혼식'),
 ('shots-8','shots-year','2025'),
 ('shots-9','shots-kind','가족'),
 ('shots-9','shots-year','2026'),
 ('shots-10','shots-kind','가족'),
 ('shots-10','shots-year','2025'),
 ('shots-11','shots-kind','가족'),
 ('shots-11','shots-year','2026'),
 ('shots-12','shots-kind','제품'),
 ('shots-12','shots-year','2026'),
 ('shots-13','shots-kind','제품'),
 ('shots-13','shots-year','2025'),
 ('shots-14','shots-kind','제품'),
 ('shots-14','shots-year','2025'),
 ('shots-15','shots-kind','거리'),
 ('shots-15','shots-year','2024'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='shots' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('services','촬영과 비용','제목은 촬영 종류, 요약은 설명이며 시간과 보정본 수, 비용이 함께 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('services-time','services','time','촬영 시간','text',1,'[]','','1시간',0,unixepoch()*1000,unixepoch()*1000),
 ('services-count','services','count','보정본','text',1,'[]','','5장',1,unixepoch()*1000,unixepoch()*1000),
 ('services-price','services','price','비용','text',1,'[]','','200,000원',2,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('services','services-1','인물 사진','프로필, 기념일, 오늘을 남기고 싶은 날','<p>프로필, 기념일, 오늘을 남기고 싶은 날</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('services','services-2','가족 사진','집이나 자주 가는 곳에서 찍습니다','<p>집이나 자주 가는 곳에서 찍습니다</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('services','services-3','결혼식 스냅','준비실부터 마지막 인사까지','<p>준비실부터 마지막 인사까지</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('services','services-4','제품 사진','한 제품에 세 각도, 배경 두 가지','<p>한 제품에 세 각도, 배경 두 가지</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('services','services-5','공연과 행사','소리 나지 않는 카메라로 찍습니다','<p>소리 나지 않는 카메라로 찍습니다</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('services-1','services-time','1시간'),
 ('services-1','services-count','5장'),
 ('services-1','services-price','180,000원'),
 ('services-2','services-time','2시간'),
 ('services-2','services-count','12장'),
 ('services-2','services-price','350,000원'),
 ('services-3','services-time','6시간'),
 ('services-3','services-count','60장'),
 ('services-3','services-price','1,200,000원'),
 ('services-4','services-time','반나절'),
 ('services-4','services-count','15장'),
 ('services-4','services-price','450,000원'),
 ('services-5','services-time','3시간'),
 ('services-5','services-count','40장'),
 ('services-5','services-price','600,000원'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='services' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('steps','촬영 순서','제목과 요약이 순서대로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('steps','steps-1','무엇을 남길지 이야기합니다','전화로 20분쯤, 장소와 옷을 함께 고릅니다.','<p>전화로 20분쯤, 장소와 옷을 함께 고릅니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-2','찍습니다','처음 10분은 카메라를 내려놓고 시작합니다.','<p>처음 10분은 카메라를 내려놓고 시작합니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-3','밀착 인화지를 보내 드립니다','사흘 안에 전체를 작게 뽑아 보내 드리면 마음에 드는 컷에 표시해 주세요.','<p>사흘 안에 전체를 작게 뽑아 보내 드리면 마음에 드는 컷에 표시해 주세요.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-4','보정하고 인화합니다','고른 사진을 2주 안에 파일과 인화지로 드립니다.','<p>고른 사진을 2주 안에 파일과 인화지로 드립니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('faq','자주 묻는 질문','제목은 질문, 요약은 답입니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('faq','faq-1','사진 찍히는 게 어색해요','대부분 그렇게 말씀하십니다. 할 일을 하나 드리고 그동안 찍습니다.','<p>대부분 그렇게 말씀하십니다. 할 일을 하나 드리고 그동안 찍습니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('faq','faq-2','원본도 받을 수 있나요?','고르신 사진의 원본을 함께 드립니다. 나머지는 1년 동안 보관합니다.','<p>고르신 사진의 원본을 함께 드립니다. 나머지는 1년 동안 보관합니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('faq','faq-3','비가 오면 어떻게 하나요?','전날 저녁에 정합니다. 날짜를 옮겨도 비용이 더 들지 않습니다.','<p>전날 저녁에 정합니다. 날짜를 옮겨도 비용이 더 들지 않습니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO forms(id,slug,title,description,kind,fields_json,consent_text,enabled,created_at,updated_at) VALUES('consultation','consultation','촬영 문의','하루 안에 전화드려 날짜와 장소를 함께 정합니다.','consultation','[{"key":"kind","label":"어떤 촬영인가요","type":"select","required":true,"options":["인물","가족","결혼식","제품","공연과 행사","아직 모르겠어요"]},{"key":"place","label":"어디에서 찍을까요","type":"select","required":true,"options":["스튜디오","집이나 가게","야외"]},{"key":"when","label":"언제쯤인가요","type":"select","required":true,"options":["2주 안","한 달 안","석 달 안","정하지 않았어요"]},{"key":"name","label":"이름","type":"text","required":true},{"key":"phone","label":"전화번호","type":"tel","required":true},{"key":"message","label":"남기고 싶은 장면","type":"textarea","required":false}]','이름과 전화번호, 문의 내용을 촬영 상담에 사용하는 데 동의합니다.',1,unixepoch()*1000,unixepoch()*1000);
