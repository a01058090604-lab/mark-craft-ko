// 조합법 그림(assets/cards/<아이템>.png)이 있는 아이템. 그림은 scripts/make-cards.py로 만듭니다.
window.__cards=['respawn_anchor','lodestone','recovery_compass','crafter','spyglass','lightning_rod','beehive','stonecutter','loom','smoker','lectern','blast_furnace','grindstone','smithing_table','cartography_table','composter','daylight_detector','target','observer','tripwire_hook','end_crystal','wolf_armor','lead','scaffolding','fletching_table','chiseled_bookshelf','calibrated_sculk_sensor','soul_campfire','jukebox','cauldron','turtle_helmet','mace','item_frame'];
// 검색이 많은 아이템의 추가 설명. 키는 아이템 ID(밑줄), html은 레시피 페이지 본문에 그대로 들어갑니다.
// title/desc는 검색 결과에 보이는 제목과 설명입니다. 고친 뒤에는 npm run prerender를 실행하세요.
window.__guides={
armor_stand:{
 title:'마크 갑옷 거치대 조합법 + 팔 달기·포즈 바꾸는 법',
 desc:'갑옷거치대 만드는 배치 그림부터, 팔 달린 거치대 명령어(복사해서 바로 사용), 모바일에서 포즈 13가지 바꾸는 법, 재료인 매끄러운 돌 반 블록 만드는 순서까지 정리했어요.',
 heading:'갑옷 거치대 팔 달기·포즈·재료 만들기',
 html:`<h3>매끄러운 돌 반 블록 만드는 순서</h3>
<ol><li>화로에 조약돌을 구워 돌을 만들어요.</li><li>돌을 화로에 한 번 더 구우면 매끄러운 돌이 돼요.</li><li>매끄러운 돌 3개를 작업대에 가로로 놓으면 <a href="/recipe/smooth-stone-slab">매끄러운 돌 반 블록</a> 6개가 나와요. <a href="/recipe/stonecutter">석재 절단기</a>를 쓰면 1개로 2개를 만들 수 있어요.</li></ol>
<p class="guide-tip">조합이 안 된다면 반 블록 종류를 확인하세요. 그냥 <b>돌 반 블록</b>이나 조약돌 반 블록으로는 만들 수 없어요.</p>
<h3>팔 달린 갑옷 거치대 만들기 (PC 자바)</h3>
<p>자바 에디션의 거치대는 원래 팔이 없어요. 치트가 켜진 월드라면 거치대를 세우고 그 옆에서 이 명령어를 쓰세요.</p>
<pre><code>/data merge entity @e[type=armor_stand,sort=nearest,limit=1] {ShowArms:1b}</code></pre>
<p class="guide-tip">거치대를 부수면 팔도 사라지니 놓을 자리를 먼저 정하세요.</p>
<h3>포즈 바꾸는 법 (모바일·콘솔 베드락)</h3>
<p>베드락 에디션의 거치대는 처음부터 팔이 있어요. 웅크린 상태로 거치대와 상호작용하면 포즈가 하나씩 바뀌고, 모두 13가지예요.</p>`},
ender_eye:{
 title:'마크 엔더의 눈 조합법 + 요새 찾는 법·필요한 개수',
 desc:'엔더의 눈, 몇 개 만들어야 할까요? 던질 때 깨질 확률과 차원문에 들어가는 개수로 넉넉한 준비량을 계산하고, 헤매지 않고 요새 찾는 순서까지 알려드려요.',
 heading:'엔더의 눈 몇 개 필요할까? 요새 찾는 법',
 html:`<h3>몇 개 만들어야 하나요?</h3>
<p>엔드 차원문의 틀은 12칸이라 <b>최대 12개</b>가 들어가요. 칸마다 10% 확률로 눈이 이미 끼워져 있어서 실제로는 조금 덜 들 때가 많아요. 요새를 찾느라 던지는 눈은 20% 확률로 깨지니, <b>15개 정도</b> 준비하면 넉넉해요.</p>
<h3>재료 구하는 법</h3>
<ul><li><b>블레이즈 가루</b>: 네더 요새의 블레이즈를 잡아 막대기를 얻어요. 막대기 1개가 <a href="/recipe/blaze-powder">블레이즈 가루</a> 2개가 되므로, 눈 15개에는 막대기 8개가 필요해요.</li><li><b>엔더 진주</b>: 엔더맨을 잡거나, 네더에서 피글린에게 금 주괴를 주고 교환해요.</li></ul>
<h3>요새 찾는 순서</h3>
<ol><li>오버월드에서 눈을 던지고 날아가는 방향을 확인해요. 네더에서는 요새를 찾을 수 없어요.</li><li>떨어진 눈을 줍고, 옆으로 몇백 블록 옮겨 다시 던져요.</li><li>두 방향이 만나는 지점 근처로 이동해요.</li><li>눈이 앞으로 가지 않고 땅 쪽으로 내려가면 그 아래가 요새예요. 계단식으로 파 내려가세요.</li></ol>`},
brush:{
 title:'마크 솔 조합법 + 수상한 모래 위치·사용법',
 desc:'솔은 만들었는데 어디에 쓰는지 모르겠다면? 수상한 모래와 자갈이 나오는 장소, 아이템을 날리지 않고 꺼내는 법, 늑대 갑옷 재료 얻는 법까지 정리했어요.',
 heading:'솔 사용법과 수상한 모래 찾는 곳',
 html:`<h3>조합이 안 될 때</h3>
<p>세 재료를 <b>세로 한 줄</b>로 놓아야 해요. 위에서부터 깃털, 구리 주괴, 막대기 순서예요. 구리는 원석 그대로는 안 되고 화로에 구운 <a href="/recipe/copper-ingot">구리 주괴</a>여야 해요.</p>
<h3>수상한 모래·자갈이 나오는 곳</h3>
<div class="guide-table"><table><thead><tr><th>장소</th><th>블록</th></tr></thead><tbody><tr><td>사막 사원 (지하 숨은 방)</td><td>수상한 모래</td></tr><tr><td>사막 우물 바닥</td><td>수상한 모래</td></tr><tr><td>따뜻한 바다 폐허</td><td>수상한 모래</td></tr><tr><td>차가운 바다 폐허</td><td>수상한 자갈</td></tr><tr><td>발굴지 유적</td><td>수상한 자갈</td></tr></tbody></table></div>
<h3>발굴하는 법</h3>
<ol><li>솔을 들고 수상한 블록에 사용 버튼을 <b>길게</b> 눌러요.</li><li>약 5초 동안 계속 털면 숨은 아이템이 튀어나와요.</li></ol>
<p class="guide-tip">수상한 블록을 캐거나 아래 블록을 부숴 떨어뜨리면 안에 든 아이템이 사라져요.</p>
<h3>늑대 갑옷 재료 얻기</h3>
<p>아르마딜로에게 솔을 쓰면 인갑이 1개 떨어져요. 6개를 모으면 <a href="/recipe/wolf-armor">늑대 갑옷</a>을 만들 수 있는데, 솔이 많이 닳으니 2개 준비하세요.</p>`},
hopper:{
 title:'마크 호퍼 조합법 + 상자에 연결하는 법',
 desc:'호퍼를 놓으려는데 자꾸 상자만 열리나요? 원하는 방향으로 연결하는 법, 자동 화로 만드는 순서, 호퍼가 안 움직일 때 확인할 것까지 정리했어요.',
 heading:'호퍼 연결하는 법과 자동 화로',
 html:`<h3>상자에 연결하는 법</h3>
<ol><li>호퍼를 손에 들고 <b>웅크려요</b>. 그냥 누르면 상자가 열려요.</li><li>웅크린 채로 아이템을 보낼 상자의 옆면이나 윗면을 눌러 설치해요.</li></ol>
<p class="guide-tip">주둥이 방향은 설치할 때 정해져요. 잘못 놓았다면 곡괭이로 캐서 다시 놓으세요.</p>
<h3>자동 화로 만들기</h3>
<ol><li>완성품을 받을 <a href="/recipe/chest">상자</a>를 놓고, 거기에 연결되게 호퍼를 설치해요.</li><li>그 호퍼 위에 <a href="/recipe/furnace">화로</a>를 올려요.</li><li>화로 <b>윗면</b>에 호퍼를 연결하고 그 위에 상자를 놓아요. 여기에 구울 재료를 넣어요.</li><li>화로 <b>옆면</b>에도 호퍼와 상자를 연결하고 석탄 같은 연료를 넣어요.</li></ol>
<h3>호퍼가 안 움직일 때</h3>
<ul><li><b>레드스톤 신호</b>를 받으면 멈춰요. 옆에 켜진 레버나 레드스톤 횃불이 있는지 보세요.</li><li>주둥이가 다른 곳을 향하고 있지 않은지 확인하세요.</li><li>받는 상자가 가득 차면 더 보내지 못해요.</li></ul>`},
paper:{
 title:'마크 종이 조합법 + 사탕수수 키우는 법·쓰는 곳',
 desc:'책장이나 폭죽을 만들려면 종이가 얼마나 필요할까요? 사탕수수를 다시 심지 않고 계속 수확하는 법, 책장·지도·폭죽에 들어가는 종이 개수까지 정리했어요.',
 heading:'사탕수수 키우는 법과 종이 쓰는 곳',
 html:`<h3>사탕수수 찾고 키우는 법</h3>
<ul><li>강가나 바닷가의 흙·모래 위에서 자주 보여요.</li><li><b>물과 바로 붙은</b> 흙이나 모래 블록에만 심을 수 있어요.</li><li>3칸까지 자라요. <b>맨 아래 칸은 남기고</b> 둘째 칸부터 부수면 다시 심지 않아도 계속 자라요.</li></ul>
<h3>종이가 얼마나 필요할까?</h3>
<div class="guide-table"><table><thead><tr><th>만들 것</th><th>종이</th></tr></thead><tbody><tr><td><a href="/recipe/book">책</a> 1권</td><td>3장</td></tr><tr><td><a href="/recipe/bookshelf">책장</a> 1개 (책 3권)</td><td>9장</td></tr><tr><td>마법 부여대 최고 레벨용 책장 15개</td><td>135장</td></tr><tr><td><a href="/recipe/map">빈 지도</a> 1장</td><td>8장</td></tr><tr><td><a href="/recipe/firework-rocket">폭죽 로켓</a> 3개</td><td>1장</td></tr></tbody></table></div>`},
bread:{
 title:'마크 빵 조합법 + 밀 농사·주민 번식에 쓰는 법',
 desc:'초반 식량으로 빵이 좋은 이유와 회복량, 씨앗부터 밀을 빨리 키우는 순서, 주민을 늘릴 때 필요한 빵 개수까지 한 번에 정리했어요.',
 heading:'밀 농사와 빵 활용법',
 html:`<h3>밀 키우는 순서</h3>
<ol><li>잔디를 부숴 밀 씨앗을 모아요.</li><li>물 근처(4칸 이내)의 흙을 괭이로 갈고 씨앗을 심어요.</li><li>밀이 <b>누렇게 변하면</b> 수확해요. 초록색일 때 캐면 씨앗만 나와요.</li></ol>
<h3>밀이 없을 때</h3>
<p>마을에 있는 <a href="/recipe/hay-block">건초 더미</a>를 찾아보세요. 1개를 풀면 밀 9개가 나오고, 빵 3개를 만들 수 있어요.</p>
<h3>회복량</h3>
<p>빵 1개는 배고픔을 5(고기 아이콘 2칸 반) 채우고, 포만감은 6이에요.</p>
<h3>주민 번식에 쓰기</h3>
<p>주민 한 명에게 빵이 <b>3개</b>씩 필요해요. 두 명이면 6개를 던져 주면 돼요. 아기가 쓸 빈 침대도 있어야 해요.</p>`}
};
