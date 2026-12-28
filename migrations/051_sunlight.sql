-- 메인 화면이 햇빛 드는 작업실로 바뀌어 기본 글도 맞춘다. 직접 고친 내용은 바꾸지 않는다.
UPDATE post_field_values SET value_text='서울특별시 중구 조립로 5, 3층',updated_at=unixepoch()*1000 WHERE field_id='info-address' AND value_text='서울특별시 중구 조립로 5, 지하 1층';
UPDATE post_field_values SET value_text=replace(value_text,'을지로 골목 안쪽 붉은 전구가 켜진 계단으로 내려오세요','을지로 골목 안쪽, 창이 큰 건물 3층으로 올라오세요'),updated_at=unixepoch()*1000 WHERE field_id='info-notice' AND instr(value_text,'을지로 골목 안쪽 붉은 전구가 켜진 계단으로 내려오세요')=1;
-- 밝은 사진이 메인 화면의 인화지 다섯 장이 되도록 순서를 바꾼다. 관리자 계정이 있거나 순서를 바꾼 사이트는 그대로 둔다.
WITH o(slug,n) AS (VALUES('shots-3',0),('shots-7',1),('shots-10',2),('shots-8',3),('shots-13',4),('shots-11',5),('shots-1',6),('shots-2',7),('shots-4',8),('shots-5',9),('shots-6',10),('shots-9',11),('shots-12',12),('shots-14',13),('shots-15',14))
UPDATE posts SET display_order=(SELECT n FROM o WHERE o.slug=posts.slug) WHERE board='shots' AND slug IN (SELECT slug FROM o)
 AND NOT EXISTS(SELECT 1 FROM users)
 AND (SELECT count(*)=15 AND min(p.slug='shots-'||(p.display_order+1)) FROM posts p WHERE p.board='shots');
