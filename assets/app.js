const ASSET_BASE="https://project-crafting.github.io/minecraft-auto-updated-textures-api/items/";
const cleanId=id=>String(id||'').replace(/^minecraft:/,'').replace(/[^a-z0-9_]/gi,'');
// Decide whether an ID is a placeable block. Keep this local: a missing helper
// previously threw a ReferenceError and stopped every item image from rendering.
function isBlockLike(id){
 const s=String(id||'').toLowerCase();
 return /(_block|_planks|_log|_wood|_stem|_hyphae|_ore|_bricks|_stairs|_slab|_wall|_fence|_fence_gate|_door|_trapdoor|_button|_pressure_plate|_wool|_concrete|_terracotta|_glass|_leaves|_sapling|_sign|_hanging_sign|_bed|_carpet|_coral|_shulker_box)$/.test(s) ||
 ['stone','cobblestone','mossy_cobblestone','deepslate','cobbled_deepslate','dirt','sand','gravel','glass','obsidian','bricks','bookshelf','crafting_table','furnace','chest','barrel','anvil','hopper','piston','tnt','torch','lantern','sea_lantern','glowstone','bedrock','netherrack','end_stone','ice','packed_ice','blue_ice','clay','sponge','wet_sponge'].includes(s);
}
// A render endpoint may fail or be unavailable. Use the known per-item asset endpoint
// as a dependable fallback; do not call an undefined renderIsoIcon() function.
const texture=id=>{
 const clean=cleanId(id);
 // Chest is a special entity model; use the official Minecraft Wiki inventory sprite.
 if(clean==='chest') return '/assets/chest.png';
 // Real isometric PNGs rendered from Minecraft block models and textures.
 return 'https://blockrender.dev/render/'+(isBlockLike(clean)?'block/':'item/')+encodeURIComponent(clean)+'.png?size=128';
};
function renderIsoIcon(img,id){
 if(!img)return;
 const wanted=texture(id);
 if(img.dataset.renderedSrc!==wanted){img.dataset.renderedSrc=wanted;img.src=wanted;}
}
const fallbackTexture=id=>'https://blockrender.dev/render/item/'+encodeURIComponent(cleanId(id))+'.png?size=128';
const fallbackBlockTexture=id=>'https://blockrender.dev/render/block/'+encodeURIComponent(cleanId(id))+'.png?size=128';
const chestTexture='/assets/chest.png';
const $=id=>document.getElementById(id);
const HOME_TITLE=document.title, HOME_DESC=document.querySelector('meta[name="description"]')?.content||'';
let currentEdition='java', items=[], itemById=new Map(), dataStatus='';
/* 각 에디션 데이터는 외부에서 불러옵니다. HTML 안에 조합법 전체를 넣지 않습니다.
   브라우저 세션 안에서만 캐시해 전환할 때 같은 데이터를 반복 다운로드하지 않습니다. */
let editionLoadSequence=0;
const editionCache=new Map();
let translationsPromise=null;
async function loadKoTranslations(){
 if(!translationsPromise){
  translationsPromise=fetchJson('https://raw.githubusercontent.com/xydesu/minecraft-lang/main/ko_kr.json')
   .catch(err=>{console.warn('한국어 번역 파일을 불러오지 못했습니다.',err);return {};});
 }
 return translationsPromise;
}
const searchAliases={iron_helmet:['철모자','철 헬멧','철 투구'],golden_helmet:['금모자','금 헬멧','금 투구'],diamond_helmet:['다이아 모자','다이아몬드 모자','다이아 헬멧','다이아몬드 헬멧'],leather_helmet:['가죽모자','가죽 모자'],chainmail_helmet:['사슬모자','사슬 투구'],flint_and_steel:['라이터','부싯돌과 부시','부싯돌 부시','불 붙이는 도구'],crafting_table:['제작대','작업대'],iron_chestplate:['철갑옷','철 흉갑'],diamond_chestplate:['다이아 갑옷','다이아몬드 갑옷'],golden_chestplate:['금갑옷','금 흉갑'],leather_chestplate:['가죽갑옷','가죽 튜닉'],iron_leggings:['철 바지','철 레깅스'],iron_boots:['철 신발','철 부츠'],diamond_sword:['다이아검','다이아 칼','다이아몬드 검'],iron_sword:['철검','철 칼'],wooden_sword:['나무칼','나무 검'],diamond_pickaxe:['다이아곡괭이','다이아 곡괭이'],iron_pickaxe:['철곡괭이','철 곡괭이'],wooden_pickaxe:['나무곡괭이','나무 곡괭이'],golden_apple:['황금사과','금사과'],ender_pearl:['엔더진주'],ender_eye:['엔더의눈'],redstone:['레드스톤','레드스톤 가루'],torch:['횃불','토치'],oak_planks:['참나무판자','나무판자'],stick:['막대','스틱'],cobblestone:['조약돌','돌덩이'],furnace:['화로','화덕'],chest:['상자'],bucket:['양동이','버킷'],water_bucket:['물양동이','물 버킷'],elytra:['날개','겉날개'],lead:['목줄','끈'],name_tag:['이름표'],totem_of_undying:['불사의 토템','토템'],shield:['방패'],bow:['활'],arrow:['화살'],trident:['삼지창'],crossbow:['쇠뇌','석궁'],mace:['철퇴'],iron_helmet:['철모','철모자','철 투구'],golden_helmet:['금모','금모자','황금 투구'],diamond_helmet:['다이아 투구','다이아모자','다이아 모자'],netherite_helmet:['네더 투구','네더라이트 모자'],iron_chestplate:['철갑옷','철갑','철 상의'],diamond_chestplate:['다이아갑옷','다이아 갑옷'],iron_leggings:['철바지','철 하의'],diamond_leggings:['다이아 바지'],iron_boots:['철신발'],diamond_boots:['다이아 신발'],flint:['부싯돌'],steel:['부시'],flint_and_steel:['라이터','불쏘시개','불붙이개'],crafting_table:['제작대','작업대','크래프팅 테이블'],stonecutter:['돌절단기','석재 절단기'],smithing_table:['대장장이 작업대'],enchanted_golden_apple:['인챈트 황금사과','마법 황금사과'],golden_carrot:['황금당근','금당근'],experience_bottle:['경험치병','경험치 병'],fire_charge:['화염구','파이어차지'],ender_chest:['엔더상자'],shulker_box:['셜커상자'],elytra:['겉날개','날개'],totem_of_undying:['불사의 토템','토템'],nether_star:['네더의 별'],slime_ball:['슬라임볼','슬라임 공'],gunpowder:['화약'],blaze_rod:['블레이즈막대','블레이즈 막대기'],netherite_ingot:['네더주괴','네더라이트 주괴'],iron_ingot:['철괴','철 주괴'],gold_ingot:['금괴','금 주괴'],diamond:['다이아','다이아몬드'],emerald:['에메','에메랄드'],oak_log:['참나무 통나무','참나무 원목'],spruce_log:['가문비나무 원목'],birch_log:['자작나무 원목'],jungle_log:['정글나무 원목'],acacia_log:['아카시아나무 원목'],dark_oak_log:['짙은 참나무 원목'],mangrove_log:['맹그로브 원목'],cherry_log:['벚나무 원목'],bamboo_block:['대나무 블록'],bamboo_planks:['대나무 판자'],obsidian:['흑요석'],crying_obsidian:['우는 흑요석'],end_crystal:['엔드 수정'],nether_portal:['네더 포탈'],respawn_anchor:['리스폰 정박기','부활 정박기'],lodestone:['자석석'],spyglass:['망원경'],brush:['솔','붓'],recovery_compass:['회복 나침반'],compass:['나침반'],clock:['시계'],map:['지도'],filled_map:['지도'],saddle:['안장'],name_tag:['네임태그','이름표'],lead:['목줄','끈'],minecart:['광산 수레','마인카트'],tnt:['티엔티','폭탄'],piston:['피스톤'],sticky_piston:['끈끈이 피스톤'],hopper:['호퍼'],observer:['관측기'],dispenser:['발사기'],dropper:['공급기'],redstone_repeater:['레드스톤 중계기','중계기'],redstone_comparator:['레드스톤 비교기','비교기'],powered_rail:['전동 레일'],rail:['레일'],activator_rail:['활성화 레일'],detector_rail:['감지 레일'],bread:['빵'],cooked_beef:['스테이크','구운 소고기'],beef:['생 소고기'],cooked_porkchop:['구운 돼지고기'],porkchop:['생 돼지고기'],cooked_chicken:['구운 닭고기'],chicken:['생 닭고기'],golden_apple:['황금사과','금사과'],apple:['사과'],potato:['감자'],baked_potato:['구운 감자'],carrot:['당근'],golden_carrot:['황금 당근'],elytra:['겉날개'],firework_rocket:['폭죽','로켓'],fishing_rod:['낚싯대'],shears:['가위'],bow:['활'],crossbow:['쇠뇌','석궁'],trident:['삼지창'],mace:['철퇴']};
let koTranslations={};
const koNames={oak_planks:'참나무 판자',planks:'판자',stick:'막대기',crafting_table:'작업대',wooden_pickaxe:'나무 곡괭이',stone_pickaxe:'돌 곡괭이',iron_pickaxe:'철 곡괭이',golden_pickaxe:'금 곡괭이',diamond_pickaxe:'다이아몬드 곡괭이',netherite_pickaxe:'네더라이트 곡괭이',wooden_sword:'나무 검',stone_sword:'돌 검',iron_sword:'철 검',golden_sword:'금 검',diamond_sword:'다이아몬드 검',netherite_sword:'네더라이트 검',iron_ingot:'철 주괴',gold_ingot:'금 주괴',diamond:'다이아몬드',emerald:'에메랄드',coal:'석탄',charcoal:'목탄',torch:'횃불',chest:'상자',furnace:'화로',blast_furnace:'용광로',smoker:'훈연기',bow:'활',arrow:'화살',shield:'방패',bread:'빵',apple:'사과',golden_apple:'황금 사과',potion:'물약',water_bucket:'물 양동이',bucket:'양동이',white_bed:'하얀 침대',bed:'침대',paper:'종이',book:'책',leather:'가죽',wheat:'밀',wheat_seeds:'밀 씨앗',sugar_cane:'사탕수수',string:'실',redstone:'레드스톤 가루',redstone_torch:'레드스톤 횃불',iron_chestplate:'철 흉갑',diamond_chestplate:'다이아몬드 흉갑',leather_chestplate:'가죽 튜닉',helmet:'투구',iron_helmet:'철 투구',diamond_helmet:'다이아몬드 투구',elytra:'겉날개',ender_pearl:'엔더 진주',ender_eye:'엔더의 눈',obsidian:'흑요석',glass:'유리',glass_bottle:'유리병',stick:'막대기',ladder:'사다리',stone:'돌',cobblestone:'조약돌',sand:'모래',gravel:'자갈',dirt:'흙',grass_block:'잔디 블록',oak_log:'참나무 원목',oak_door:'참나무 문',oak_sign:'참나무 표지판',barrel:'통',anvil:'모루',enchanting_table:'마법 부여대',bookshelf:'책장',jukebox:'주크박스',compass:'나침반',clock:'시계',map:'지도',fishing_rod:'낚싯대',shears:'가위',flint_and_steel:'부싯돌과 부시',crossbow:'쇠뇌',trident:'삼지창',mace:'철퇴',honey_bottle:'꿀이 든 병',cake:'케이크',cookie:'쿠키',pumpkin_pie:'호박 파이',cooked_beef:'스테이크',cooked_porkchop:'익힌 돼지고기',baked_potato:'구운 감자'};
function humanName(id,display){id=String(id||'').replace(/^minecraft:/,'');if(koNames[id])return koNames[id];const translated=koTranslations['item.minecraft.'+id]||koTranslations['block.minecraft.'+id];if(translated)return translated;if(display&&/[가-힣]/.test(display))return display;return (display||id.replace(/_/g,' ')).replace(/\b\w/g,c=>c.toUpperCase())}
function norm(s){return String(s||'').toLowerCase().replace(/[\s._-]/g,'')}
// Block images come from a renderer that returns isolated isometric PNGs.
function makeImg(id,cls=''){const img=document.createElement('img');img.src=texture(id);img.alt=humanName(id);img.className=(cls+(cleanId(id)==='chest'?' chest-icon':'' )).trim();img.loading='lazy';img.style.imageRendering=cleanId(id)==='chest'?'auto':'pixelated';img.onerror=()=>{if(img.dataset.isoRendered)return;if(id==='chest'){img.style.visibility='hidden';return}if(!img.dataset.fallback){img.dataset.fallback='item';img.src=fallbackTexture(id)}else if(img.dataset.fallback==='item'){img.dataset.fallback='block';img.src=fallbackBlockTexture(id)}else{img.style.visibility='hidden'}};if(id)renderIsoIcon(img,id);return img}
function asItemId(v,byNumeric){if(v==null)return null;if(typeof v==='number')return byNumeric.get(v)?.name||null;if(Array.isArray(v)){for(const part of v){const id=asItemId(part,byNumeric);if(id)return id}return null}if(typeof v==='object'){if(v.id!=null)return typeof v.id==='number'?(byNumeric.get(v.id)?.name||null):String(v.id).replace(/^minecraft:/,'');if(v.item)return String(v.item).replace(/^minecraft:/,'');if(v.name)return String(v.name).replace(/^minecraft:/,'')}if(typeof v==='string')return v.replace(/^minecraft:/,'');return null}
function recipeOutputId(r,byNumeric){const result=r?.result??r?.output??r?.out??null;return asItemId(result,byNumeric)}
function gridFromRecipe(r,byNumeric){let shape=r.inShape||r.shape||r.pattern;if(!shape&&Array.isArray(r.ingredients)){const out=[];for(const x of r.ingredients){let id=asItemId(x,byNumeric);if(Array.isArray(x)&&x.length>1&&typeof x[0]==='number')id=asItemId(x[0],byNumeric);out.push(id)}return out.slice(0,9)}if(!Array.isArray(shape))return [];const rows=shape.map(row=>Array.isArray(row)?row.map(x=>asItemId(x,byNumeric)):[]);const flat=[];for(let y=0;y<3;y++)for(let x=0;x<3;x++)flat.push(rows[y]?.[x]||null);return flat}
const ingredientGroups={stone:{ids:/^(cobblestone|stone|mossy_cobblestone|blackstone|cobbled_deepslate)$/,label:'조약돌',example:'조약돌을 기본으로 표시하며, 다른 돌 계열 재료는 조합법에 따라 달라요'},planks:{ids:/^(oak|spruce|birch|jungle|acacia|dark_oak|mangrove|cherry|bamboo|crimson|warped|pale_oak)_planks$/,label:'판자',example:'참나무·가문비나무·자작나무 등 다른 종류의 판자'},slabs:{ids:/^(oak|spruce|birch|jungle|acacia|dark_oak|mangrove|cherry|bamboo|crimson|warped|pale_oak)_slab$/,label:'나무 반 블록',example:'참나무·가문비나무·자작나무 등 다른 나무 반 블록'},logs:{ids:/^(stripped_)?(oak|spruce|birch|jungle|acacia|dark_oak|mangrove|cherry|crimson|warped|pale_oak)_(log|wood|stem|hyphae)$/,label:'원목',example:'다른 나무 종류의 원목'},wool:{ids:/^(white|orange|magenta|light_blue|yellow|lime|pink|gray|light_gray|cyan|purple|blue|brown|green|red|black)_wool$/,label:'양털',example:'다른 색상의 양털'}, };
// 실제로 여러 종류를 받는 조합법에서만 '아무 판자'처럼 묶습니다. 가문비나무 계단처럼 종류가 정해진 재료는 그대로 보여줍니다.
function recipeRawIds(r){const n=window.__numericItems||new Map();return [...new Set((r.inShape||r.ingredients||r.input||[]).flat(Infinity).map(x=>asItemId(x,n)).filter(Boolean))]}
function itemGroups(item){const all=new Set((item.recipeVariants||[]).flatMap(recipeRawIds));return Object.entries(ingredientGroups).filter(([,g])=>[...all].filter(id=>g.ids.test(id)).length>1).map(([key,g])=>({key,...g}))}
function ingredientGroup(id,groups){return groups.find(g=>g.ids.test(id||''))||null}
function representativeIngredient(id,groups){const group=ingredientGroup(id,groups);if(!group)return id;if(group.key==='planks')return 'oak_planks';if(group.key==='stone')return 'cobblestone';if(group.key==='wool')return 'white_wool';if(group.key==='logs')return 'oak_log';if(group.key==='slabs')return 'oak_slab';return id}
function recipeParts(item){const r=item.recipeRaw;if(!r)return {grid:[],materials:[],note:'조합법 데이터가 없습니다.'};const byNumeric=window.__numericItems||new Map();const groups=itemGroups(item);let grid=gridFromRecipe(r,byNumeric).map(id=>id?representativeIngredient(id,groups):null);if(r.type&&/furnace|smoker|campfire|stonecutter|smithing|blast_furnace/i.test(r.type)){const source=(r.ingredients||r.input||[]).map(x=>asItemId(x,byNumeric)).filter(Boolean).map(id=>representativeIngredient(id,groups));grid=source.slice(0,9)}const counts=new Map();if(Array.isArray(r.ingredients)&&!r.inShape){for(const x of r.ingredients){const rawId=asItemId(x,byNumeric);const id=rawId?representativeIngredient(rawId,groups):null;if(id)counts.set(id,(counts.get(id)||0)+1)}}else for(const id of grid)if(id)counts.set(id,(counts.get(id)||0)+1);let materials=[...counts].map(([id,count])=>{const group=ingredientGroup(id,groups);return [id,group?group.label:humanName(id),count,group]});const shaped=!!(r.inShape||r.shape||r.pattern);let note=shaped?'재료를 표시된 위치에 배치하세요.':'재료를 제작창에 자유롭게 배치할 수 있는 조합법입니다.';if(r.type&&/furnace|smoker|campfire|stonecutter|smithing|blast_furnace/i.test(r.type))note='이 아이템은 '+({furnace:'화로',smoker:'훈연기',blast_furnace:'용광로',campfire:'모닥불',soul_campfire:'영혼 모닥불',stonecutter:'석재 절단기',smithing_table:'대장장이 작업대'}[r.type]||r.type.replace(/_/g,' '))+'에서 만들 수 있어요.';const variants=item.recipeVariants||[];if(variants.length>1)note+=' 다른 조합법도 '+(variants.length-1)+'개 있어요.';return {grid,materials,note,variants}}
function recipePath(id){return '/recipe/'+String(id||'').replace(/^minecraft:/,'').replace(/_/g,'-')}
function card(item){const el=document.createElement('a');el.className='item-card';el.href=recipePath(item.id);const art=document.createElement('div');art.className='item-art';art.append(makeImg(item.id));el.append(art);const h=document.createElement('h3');h.textContent=item.name;el.append(h);const tags=document.createElement('div');tags.className='tags';const t=document.createElement('span');t.className='tag';t.textContent=item.category||'아이템';tags.append(t);const t2=document.createElement('span');t2.className='tag';t2.textContent=item.recipeRaw?'조합 가능':'조합법 없음';tags.append(t2);el.append(tags);const b=document.createElement('span');b.className='recipe-btn';b.textContent='조합법 보기 →';el.append(b);el.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();navigateToRecipe(item.id)};return el}
const extraSearchAliases={'diamond_pickaxe':['다곡', '다곡괭이', '다이아곡', '다이아곡괭이', '다이아 곡괭이', '다이아픽', '다이아픽액스'],'iron_pickaxe':['철곡', '철곡괭이', '철픽', '철픽액스'],'wooden_pickaxe':['나곡', '나무곡', '나무곡괭이', '목곡'],'stone_pickaxe':['돌곡', '돌곡괭이', '돌곡괭'],'golden_pickaxe':['금곡', '금곡괭이', '황금곡괭이'],'netherite_pickaxe':['네더곡', '네더곡괭이', '네더라곡'],'diamond_sword':['다검', '다이아검', '다이아칼', '다이아 소드'],'iron_sword':['철검', '철칼', '철 소드'],'wooden_sword':['목검', '나무검', '나무칼'],'stone_sword':['돌검', '돌칼'],'golden_sword':['금검', '황금검'],'netherite_sword':['네더검', '네더라검', '네더라이트검'],'diamond_axe':['다도', '다이아도끼', '다도끼'],'iron_axe':['철도', '철도끼'],'wooden_axe':['나도', '나무도끼'],'stone_axe':['돌도끼'],'golden_axe':['금도끼', '황금도끼'],'netherite_axe':['네더도끼', '네더라이트도끼'],'diamond_shovel':['다삽', '다이아삽', '다이아 삽'],'iron_shovel':['철삽'],'wooden_shovel':['나무삽', '목삽'],'stone_shovel':['돌삽'],'diamond_hoe':['다괭', '다이아괭이'],'iron_hoe':['철괭이'],'diamond_helmet':['다모', '다이아모', '다이아투구', '다이아 헬멧'],'diamond_chestplate':['다갑', '다이아갑', '다이아흉갑', '다이아 갑옷'],'diamond_leggings':['다바', '다이아바지', '다이아레깅스'],'diamond_boots':['다신', '다이아신발', '다이아부츠'],'iron_helmet':['철모', '철헬멧', '철투구'],'iron_chestplate':['철갑', '철흉갑', '철갑바'],'iron_leggings':['철바', '철레깅스'],'iron_boots':['철신', '철부츠'],'netherite_helmet':['네더모', '네더헬멧'],'netherite_chestplate':['네더갑', '네더흉갑'],'netherite_leggings':['네더바지', '네더레깅스'],'netherite_boots':['네더신발', '네더부츠'],'golden_helmet':['금모', '황금모자'],'golden_chestplate':['금갑', '황금갑옷'],'golden_leggings':['금바지'],'golden_boots':['금신발'],'leather_helmet':['가죽모', '가죽헬멧'],'leather_chestplate':['가죽갑', '가죽상의'],'leather_leggings':['가죽바지'],'leather_boots':['가죽신발'],'crafting_table':['작업대', '제작대'],'furnace':['화로', '화덕', '퍼니스'],'blast_furnace':['용광로', '고로'],'smoker':['훈연기', '스모커'],'chest':['상자', '체스트'],'barrel':['통', '나무통'],'ender_chest':['엔상', '엔더상자', '엔더체스트'],'shulker_box':['셜커', '셜커상자'],'bedrock':['베드락', '기반암'],'obsidian':['흑요', '옵시디언'],'cobblestone':['조돌', '조약돌', '코블스톤'],'stone':['돌', '스톤'],'oak_planks':['참나무판자', '오크판자', '판자'],'spruce_planks':['가문비판자', '가문비나무판자'],'birch_planks':['자작판자', '자작나무판자'],'jungle_planks':['정글판자', '정글나무판자'],'acacia_planks':['아카시아판자'],'dark_oak_planks':['짙은참나무판자', '다크오크판자'],'mangrove_planks':['맹그로브판자'],'cherry_planks':['벚나무판자'],'bamboo_planks':['대나무판자'],'stick':['막대기', '스틱'],'iron_ingot':['철괴', '철주괴'],'gold_ingot':['금괴', '금주괴'],'netherite_ingot':['네더주괴', '네더라주괴'],'diamond':['다이아', '다이아몬드'],'emerald':['에메', '에메랄드'],'lapis_lazuli':['청금석', '라피스'],'redstone':['레드스톤', '레드스톤가루', '레드가루'],'coal':['석탄', '숯'],'charcoal':['목탄'],'flint_and_steel':['라이터', '부싯돌부시', '불붙이개'],'torch':['횃불', '토치'],'soul_torch':['영혼횃불', '소울토치'],'lantern':['랜턴', '등불'],'soul_lantern':['영혼랜턴', '소울랜턴'],'ladder':['사다리'],'scaffolding':['비계', '발판'],'glass':['유리'],'glass_pane':['유리판'],'paper':['종이'],'book':['책'],'bookshelf':['책장', '책꽂이'],'lectern':['독서대'],'anvil':['모루'],'enchanting_table':['인챈트테이블', '마법부여대'],'brewing_stand':['양조기'],'cauldron':['가마솥'],'water_bucket':['물양동이', '물바가지'],'bucket':['양동이', '버킷'],'shears':['가위'],'fishing_rod':['낚싯대', '낚시대'],'bow':['활'],'crossbow':['석궁', '쇠뇌'],'arrow':['화살'],'spectral_arrow':['발광화살'],'tipped_arrow':['효과화살', '포션화살'],'shield':['방패'],'elytra':['겉날개', '날개'],'firework_rocket':['폭죽', '폭죽로켓'],'golden_apple':['황금사과', '금사과'],'enchanted_golden_apple':['마법황금사과', '인챈트황사', '갓사과'],'golden_carrot':['황금당근', '금당근'],'carrot':['당근'],'potato':['감자'],'baked_potato':['구운감자'],'bread':['빵'],'cake':['케이크'],'cookie':['쿠키'],'pumpkin_pie':['호박파이'],'cooked_beef':['스테이크', '구운소고기'],'beef':['생소고기', '소고기'],'cooked_porkchop':['구운돼지고기'],'porkchop':['돼지고기'],'cooked_chicken':['구운닭고기'],'chicken':['닭고기'],'ender_pearl':['엔더진주', '엔펄'],'ender_eye':['엔더의눈', '엔눈'],'blaze_rod':['블레이즈막대', '블레이즈봉'],'blaze_powder':['블레이즈가루'],'ghast_tear':['가스트눈물'],'slime_ball':['슬라임볼', '슬라임공'],'magma_cream':['마그마크림'],'gunpowder':['화약', '건파우더'],'lead':['목줄', '끈'],'name_tag':['이름표', '네임태그'],'saddle':['안장'],'minecart':['마인카트', '광산수레'],'rail':['레일', '철도'],'powered_rail':['전동레일', '파워레일'],'redstone_torch':['레드횃불', '레횃'],'repeater':['중계기', '레드스톤중계기'],'redstone_repeater':['중계기', '레드스톤중계기'],'redstone_comparator':['비교기', '레드스톤비교기'],'comparator':['비교기'],'piston':['피스톤'],'sticky_piston':['끈끈이피스톤', '슬라임피스톤'],'observer':['관측기', '옵저버'],'dispenser':['발사기', '디스펜서'],'dropper':['공급기', '드로퍼'],'hopper':['호퍼'],'tnt':['티엔티', '폭탄'],'iron_door':['철문'],'oak_door':['참나무문', '나무문'],'oak_trapdoor':['참나무덫문', '나무덫문'],'white_bed':['침대', '흰색침대'],'nether_star':['네더의별', '네더별'],'end_crystal':['엔드수정'],'respawn_anchor':['리스폰정박기', '부활정박기'],'lodestone':['자석석'],'spyglass':['망원경'],'brush':['솔', '붓'],'compass':['나침반'],'clock':['시계'],'map':['지도'],'filled_map':['지도', '완성지도'],'book_and_quill':['책과깃펜', '깃펜책'],'item_frame':['아이템액자', '액자'],'glow_item_frame':['발광액자', '빛나는액자'],'flower_pot':['화분'],'armor_stand':['갑옷거치대', '갑옷거치'],'iron_bars':['철창'],'chain':['사슬'],'beacon':['신호기', '비콘'],'conduit':['도관'],'end_rod':['엔드막대'],'purpur_block':['퍼퍼블록'],'quartz_block':['석영블록'],'bricks':['벽돌'],'brick':['벽돌'],'stone_bricks':['석재벽돌', '돌벽돌'],'polished_andesite':['윤나는안산암'],'granite':['화강암'],'diorite':['섬록암'],'andesite':['안산암'],'prismarine':['프리즈머린'],'sea_lantern':['바다랜턴'],'glowstone':['발광석'],'nether_bricks':['네더벽돌'],'end_stone_bricks':['엔드돌벽돌'],'packed_ice':['꽁꽁언얼음', '팩아이스'],'blue_ice':['푸른얼음', '블루아이스'],'honey_block':['꿀블록'],'honey_bottle':['꿀병'],'slime_block':['슬라임블록'],'cartography_table':['지도제작대'],'fletching_table':['화살제작대'],'smithing_table':['대장장이작업대'],'grindstone':['숫돌'],'stonecutter':['석재절단기', '돌절단기'],'loom':['베틀'],'composter':['퇴비통'],'campfire':['모닥불'],'soul_campfire':['영혼모닥불'],'jukebox':['주크박스'],'note_block':['음표블록'],'daylight_detector':['햇빛감지기'],'lightning_rod':['피뢰침'],'copper_ingot':['구리주괴'],'copper_block':['구리블록'],'crafter':['자동제작기', '크래프터'],'wind_charge':['바람돌격', '윈드차지'],'mace':['철퇴', '메이스'],'heavy_core':['무거운핵', '헤비코어'],'trial_key':['시련열쇠'],'ominous_trial_key':['불길한시련열쇠'],'heart_of_the_sea':['바다의심장'],'nautilus_shell':['앵무조개껍데기'],'phantom_membrane':['팬텀막'],'leather':['가죽'],'string':['실'],'feather':['깃털'],'egg':['달걀'],'glass_bottle':['유리병'],'fermented_spider_eye':['발효된거미눈'],'nether_wart':['네더사마귀'],'gold_nugget':['금조각'],'iron_nugget':['철조각'],'quartz':['네더석영', '석영'],'lapis_block':['청금석블록'],'coal_block':['석탄블록'],'iron_block':['철블록'],'gold_block':['금블록'],'diamond_block':['다이아블록'],'emerald_block':['에메랄드블록'],'netherite_block':['네더라이트블록'],'redstone_block':['레드스톤블록'],'raw_iron_block':['철원석블록'],'raw_gold_block':['금원석블록'],'raw_copper_block':['구리원석블록']};
function matches(q){const craftable=items.filter(x=>x.recipeRaw);const n=norm(q);if(!n)return craftable.slice(0,32);return craftable.filter(x=>[x.name,x.id,x.displayName,x.english,...(x.aliases||[])].some(v=>norm(v).includes(n)))}
function renderCategories(){const host=$('categories');host.replaceChildren();const cats=[{name:'무기',id:'diamond_sword',test:/^(wooden|stone|iron|golden|diamond|netherite)_sword$|^(bow|crossbow|trident|mace)$/},{name:'도구',id:'diamond_pickaxe',test:/^(wooden|stone|iron|golden|diamond|netherite)_(pickaxe|axe|shovel|hoe)$|^(shears|fishing_rod|flint_and_steel|brush|spyglass)$/},{name:'방어구',id:'iron_chestplate',test:/^(leather|chainmail|iron|golden|diamond|netherite)_(helmet|chestplate|leggings|boots)$|^(turtle_helmet|shield|elytra)$/},{name:'식량',id:'apple',test:/^(apple|golden_apple|enchanted_golden_apple|bread|beef|cooked_beef|porkchop|cooked_porkchop|chicken|cooked_chicken|carrot|golden_carrot|potato|baked_potato|cookie|cake|pumpkin_pie|beetroot_soup|mushroom_stew|rabbit_stew|salmon|cooked_salmon|cod|cooked_cod|melon_slice|dried_kelp|honey_bottle)$/},{name:'블록',id:'grass_block',test:/(_planks|_log|_wood|_stem|_hyphae|_block|_bricks|_slab|_stairs|_fence|_fence_gate|_door|_trapdoor|_glass|_pane|_wool)$|^(stone|cobblestone|glass|bricks|crafting_table|furnace|chest|barrel|bookshelf|obsidian|sand|gravel|dirt|grass_block)$/},{name:'레드스톤',id:'redstone',test:/^(redstone|redstone_|piston$|sticky_piston$|hopper$|observer$|dispenser$|dropper$|lever$|target$|daylight_detector$|tripwire_hook$|repeater$|comparator$|rail$|powered_rail$|detector_rail$|activator_rail$)/},{name:'물약',id:'potion',test:/^(potion|splash_potion|lingering_potion|tipped_arrow)$/},{name:'기타',id:'ender_pearl',test:/.*/}];cats.forEach((c,index)=>{const b=document.createElement('button');b.className='category';b.append(makeImg(c.id));const label=document.createElement('span');label.textContent=c.name;b.append(label);b.onclick=()=>{let found;if(c.name==='기타'){found=items.filter(x=>x.recipeRaw&&!cats.slice(0,-1).some(other=>other.test.test(x.id)))}else{found=items.filter(x=>x.recipeRaw&&c.test.test(x.id));}renderResults(found);$('results').scrollIntoView({behavior:'smooth',block:'start'})};host.append(b);});}
function renderResults(found){$('resultGrid').replaceChildren();$('results').classList.add('show');$('panelSearchStatus')?.remove();if(!found.length){const e=document.createElement('div');e.className='empty';e.textContent='검색 결과가 없어요. 다른 검색어를 입력해 보세요.';$('resultGrid').append(e)}else found.slice(0,180).forEach(x=>$('resultGrid').append(card(x)));}
function runSearch(q){$('search').value=q;renderResults(matches(q));$('results').scrollIntoView({behavior:'smooth',block:'start'});$('suggestions').classList.remove('show')}
function renderSuggestions(){const host=$('suggestions'),q=$('search').value.trim();host.replaceChildren();if(!q){host.classList.remove('show');return}const found=matches(q).slice(0,7);if(!found.length){host.classList.remove('show');return}found.forEach(item=>{const b=document.createElement('button');b.className='suggestion';b.append(makeImg(item.id));const text=document.createElement('span');const strong=document.createElement('strong');strong.textContent=item.name;const small=document.createElement('small');small.textContent=item.recipeRaw?'조합법 있음':'아이템 정보';text.append(strong,small);b.append(text);b.onclick=()=>navigateToRecipe(item.id);host.append(b)});host.classList.add('show')}
function renderRecipe(item){for(const target of [$('recipeImage'),$('outputImage')]){target.classList.toggle('chest-icon',item.id==='chest');target.style.imageRendering=item.id==='chest'?'auto':'pixelated';target.src=texture(item.id);renderIsoIcon(target,item.id);target.onerror=()=>{if(target.dataset.isoRendered)return;if(item.id==='chest'){target.style.visibility='hidden';return}if(!target.dataset.fallback){target.dataset.fallback='item';target.src=fallbackTexture(item.id)}else if(target.dataset.fallback==='item'){target.dataset.fallback='block';target.src=fallbackBlockTexture(item.id)}else target.style.visibility='hidden'}}$('recipeName').textContent=item.name;if($('crumbName'))$('crumbName').textContent=item.name+' 조합법';if($('recipeSummary'))$('recipeSummary').textContent=recipeSummary(item);renderLinks(item);const p=recipeParts(item);$('note').textContent=p.note;const grid=$('craftGrid');grid.replaceChildren();let arr=p.grid||[];if(arr.length===4)arr=[arr[0],arr[1],null,arr[2],arr[3],null,null,null,null];while(arr.length<9)arr.push(null);arr.slice(0,9).forEach(id=>{const slot=document.createElement('div');slot.className='slot';if(id)slot.append(makeImg(id));grid.append(slot)});const mats=$('materials');mats.replaceChildren();if(!p.materials.length){const msg=document.createElement('p');msg.textContent='표시할 재료 정보가 없습니다.';mats.append(msg)}p.materials.forEach(([id,name,count,group])=>{const row=document.createElement('div');row.className='material';const displayId=group&&group.key==='planks'?'oak_planks':group&&group.key==='stone'?'cobblestone':id;row.append(makeImg(displayId));const label=document.createElement('span');label.textContent=group&&group.key==='planks'?'참나무 판자':group&&group.key==='stone'?'조약돌':name;const n=document.createElement('b');n.textContent='× '+count;row.append(label,n);mats.append(row);if(group){const alt=document.createElement('small');alt.className='alternative-note';alt.textContent='다른 재료도 가능: '+group.example+' (버전에 따라 다를 수 있어요)';mats.append(alt)}});if(p.variants&&p.variants.length>1){const box=document.createElement('div');box.className='recipe-variants';const title=document.createElement('strong');title.textContent='다른 조합법';box.append(title);p.variants.slice(1,8).forEach((r,i)=>{const line=document.createElement('p');const ids=(r.inShape||r.ingredients||r.input||[]).flat(Infinity).map(x=>asItemId(x,window.__numericItems||new Map())).filter(Boolean);line.textContent='조합법 '+(i+2)+': '+[...new Set(ids)].map(humanName).join(' + ');box.append(line)});mats.append(box)}}

// ---- SEO용 공통 함수: 빌드 스크립트(사전 렌더링)와 브라우저가 같은 코드를 씁니다 ----
function hasJong(w){const c=String(w||'').trim().slice(-1).charCodeAt(0);if(c>=0xAC00&&c<=0xD7A3)return (c-0xAC00)%28!==0;return /[013678lmn]$/i.test(String(w||'').trim())}
function josa(w,a,b){return w+(hasJong(w)?a:b)}
function euro(w){const c=String(w||'').trim().slice(-1).charCodeAt(0);if(c>=0xAC00&&c<=0xD7A3){const j=(c-0xAC00)%28;return w+(j===0||j===8?'로':'으로')}return w+'로'}
function recipeShapeSize(r){const shape=r&&(r.inShape||r.shape||r.pattern);if(Array.isArray(shape)){const h=shape.length;const w=Math.max(0,...shape.map(row=>Array.isArray(row)?row.length:String(row).length));return {w,h}}if(r&&Array.isArray(r.ingredients)){const n=r.ingredients.length;return {w:n<=4?2:3,h:n<=4?2:3}}return null}
function resultCount(r){const res=r&&(r.result??r.output);if(res&&typeof res==='object'&&!Array.isArray(res)&&res.count)return Number(res.count)||1;if(Array.isArray(res)&&typeof res[1]==='number')return res[1];return 1}
let usesIndex=null,usesFor=null;
function getUses(id){if(usesFor!==items){usesFor=items;usesIndex=new Map();for(const it of items){if(!it.recipeRaw)continue;for(const [m] of recipeParts(it).materials){if(m===it.id)continue;if(!usesIndex.has(m))usesIndex.set(m,[]);usesIndex.get(m).push(it)}}}return usesIndex.get(id)||[]}
function relatedItems(item){const same=items.filter(x=>x.recipeRaw&&x.id!==item.id&&x.category===item.category);const stem=item.id.split('_').slice(-1)[0];const prefix=item.id.split('_')[0];const score=x=>(x.id.endsWith('_'+stem)||x.id===stem?2:0)+(x.id.startsWith(prefix+'_')?1:0);return same.map(x=>[score(x),x]).sort((a,b)=>b[0]-a[0]).slice(0,12).map(x=>x[1])}
function recipeSummary(item){const r=item.recipeRaw;if(!r)return '';const p=recipeParts(item);const mats=p.materials.map(([id,name,count,group])=>(group?group.label:name)+' '+count+'개');const cnt=resultCount(r);const size=recipeShapeSize(r);let text=josa(item.name,'은','는')+' ';if(/furnace|smoker|campfire|stonecutter|smithing|blast_furnace/i.test(r.type||'')){text+=(mats.length?euro(mats.join(', ')):'재료로')+' 만들 수 있으며, 작업대가 아닌 전용 블록에서 제작합니다.'}else{text+=(mats.length?euro(mats.join(', ')):'재료로')+' 만들 수 있어요. 한 번 조합하면 '+cnt+'개가 나옵니다.';if(size&&size.w<=2&&size.h<=2)text+=' 2×2 칸에 들어가는 조합법이라 작업대 없이 인벤토리 제작칸에서도 만들 수 있어요.';else text+=' 3×3 칸이 필요해서 작업대에서 만들어야 해요.';if(!(r.inShape||r.shape||r.pattern))text+=' 재료 위치는 자유롭게 놓아도 됩니다.'}const uses=getUses(item.id);if(uses.length)text+=' '+josa(item.name,'은','는')+' '+uses.slice(0,3).map(x=>x.name).join(', ')+' 등 '+uses.length+'가지 아이템의 재료로도 쓰여요.';text+=' (분류: '+(item.category||'기타')+', 자바 에디션 1.21 기준)';return text}
function linkChip(x){const li=document.createElement('li');const a=document.createElement('a');a.href=recipePath(x.id);a.append(makeImg(x.id));a.append(document.createTextNode(x.name+' 조합법'));a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();navigateToRecipe(x.id)};li.append(a);return li}
function renderLinks(item){const uses=getUses(item.id).slice(0,16);if($('usesList')){$('usesTitle').textContent=euro(item.name)+' 만들 수 있는 아이템';$('usesList').replaceChildren(...uses.map(linkChip));$('usesPanel').hidden=!uses.length}const rel=relatedItems(item);if($('relatedList')){$('relatedTitle').textContent='같은 분류('+(item.category||'기타')+')의 다른 조합법';$('relatedList').replaceChildren(...rel.map(linkChip));$('relatedPanel').hidden=!rel.length}}
// 검색이 많은 아이템의 추가 설명(assets/guides.js). 설명이 없는 아이템에서는 칸 자체를 만들지 않습니다.
const guideFor=id=>(window.__guides||{})[id]||null;
function renderGuide(item){
 $('guidePanel')?.remove();
 const g=guideFor(item.id);if(!g)return;
 const s=document.createElement('section');s.className='panel related-panel guide-panel';s.id='guidePanel';
 s.innerHTML='<h2 class="panel-heading">📖 <span>'+g.heading+'</span></h2>'+g.html;
 $('usesPanel').before(s);
}
// 조합법 그림 한 장: 이미지 검색과 공유 미리보기용
function cardFor(item){if(!item||!(window.__cards||[]).includes(item.id))return null;return {src:'/assets/cards/'+item.id.replace(/_/g,'-')+'.png',alt:item.name+' 조합법 - '+recipeParts(item).materials.map(([id,name,count])=>name+' '+count+'개').join(', ')}}
function renderCard(item){
 $('cardPanel')?.remove();
 const c=cardFor(item);if(!c)return;
 const s=document.createElement('section');s.className='panel related-panel card-panel';s.id='cardPanel';
 const h=document.createElement('h2');h.className='panel-heading';h.textContent='🖼️ '+item.name+' 조합법 그림';
 const img=document.createElement('img');img.setAttribute('src',c.src);img.setAttribute('alt',c.alt);img.setAttribute('width','1200');img.setAttribute('height','630');img.setAttribute('loading','lazy');
 const p=document.createElement('p');p.textContent='길게 눌러 저장하거나 친구에게 보내세요.';
 s.append(h,img,p);$('usesPanel').before(s);
}
function navigateToRecipe(id){
 const slug=String(id||'').replace(/^minecraft:/,'').replace(/_/g,'-');
 history.pushState({},'', '/recipe/'+slug);
 route();
}
function updateSeo(title,description,path,item){
 document.title=title;
 let meta=document.querySelector('meta[name="description"]');
 if(!meta){meta=document.createElement('meta');meta.name='description';document.head.append(meta)}
 meta.content=description;
 let canonical=document.querySelector('link[rel="canonical"]');
 if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical)}
 canonical.href='https://mark-craft-ko.vercel.app'+path;
 const ogTitle=document.querySelector('meta[property="og:title"]');if(ogTitle)ogTitle.content=title;
 const ogDesc=document.querySelector('meta[property="og:description"]');if(ogDesc)ogDesc.content=description;
 const twTitle=document.querySelector('meta[name="twitter:title"]');if(twTitle)twTitle.content=title;
 const twDesc=document.querySelector('meta[name="twitter:description"]');if(twDesc)twDesc.content=description;
 const ogUrl=document.querySelector('meta[property="og:url"]');if(ogUrl)ogUrl.content=canonical.href;
 const card=cardFor(item),image='https://mark-craft-ko.vercel.app'+(card?card.src:'/assets/og-image.png');
 for(const q of ['meta[property="og:image"]','meta[name="twitter:image"]']){const m=document.querySelector(q);if(m)m.content=image}
 const schema=document.getElementById('seoStructuredData');
 if(schema){
  const data=item?{
   "@context":"https://schema.org",
   "@type":"WebPage",
   "name":title,
   "description":description,
   "url":canonical.href,
   "inLanguage":"ko-KR",
   "isPartOf":{"@type":"WebSite","name":"Mark Craft Ko","url":"https://mark-craft-ko.vercel.app/"},
   "breadcrumb":{"@type":"BreadcrumbList","itemListElement":[
    {"@type":"ListItem","position":1,"name":"홈","item":"https://mark-craft-ko.vercel.app/"},
    {"@type":"ListItem","position":2,"name":item.name+" 조합법","item":canonical.href}
   ]},
   "mainEntity":{"@type":"Thing","name":item.name,"alternateName":[item.id.replace(/_/g,' '),item.id.replace(/_/g,'-')]}
  }:{
   "@context":"https://schema.org",
   "@type":"WebSite",
   "name":"Mark Craft Ko",
   "alternateName":["마크 조합법","마크크래프트"],
   "url":"https://mark-craft-ko.vercel.app/",
   "inLanguage":"ko-KR",
   "description":"마인크래프트 아이템별 조합 재료와 제작 방법을 한국어로 검색하고 확인하는 팬 제작 가이드."
  };
  if(card)data.primaryImageOfPage={"@type":"ImageObject","contentUrl":image,"caption":card.alt};
  schema.textContent=JSON.stringify(data);
 }
}
function route(){
 const pathMatch=location.pathname.match(/^\/recipe\/([a-z0-9-]+)\/?$/i);
 const hashMatch=location.hash.match(/^#\/recipe\/([a-z0-9_:-]+)$/i);
 const slug=pathMatch?pathMatch[1].replace(/-/g,'_'):hashMatch?hashMatch[1].replace(/^minecraft:/,''):null;
 if(slug&&!items.length)return; // 데이터 로딩 전: 미리 렌더링된 HTML을 그대로 둡니다.
 if(slug){
  const item=itemById.get(slug)||items.find(x=>x.id===slug);
  if(item&&item.recipeRaw){
   $('home').style.display='none';$('recipePage').classList.add('show');renderRecipe(item);renderGuide(item);renderCard(item);window.scrollTo(0,0);
   const path='/recipe/'+String(item.id).replace(/_/g,'-');
   const mats=recipeParts(item).materials.map(([id,name,count,group])=>(group?group.label:name)+' '+count+'개').join(', ');
   const r=item.recipeRaw,size=recipeShapeSize(r),cnt=resultCount(r),station=/furnace|smoker|campfire|stonecutter|smithing|blast_furnace/i.test(r.type||'');
   const where=station?'전용 블록에서 제작':(size&&size.w<=2&&size.h<=2?'작업대 없이 인벤토리에서 제작 가능':'작업대 필요');
   const uses=getUses(item.id).length;
   const title='마크 '+item.name+' 조합법'+(mats&&mats.length<=18?' ('+mats+')':'')+' - 배치 그림으로 한눈에';
   const desc='✅ 재료: '+(mats||'조합법 참고')+' ✅ '+where+' ✅ 한 번에 '+cnt+'개 제작. '+item.name+' 만드는 법을 조합대 배치 그림으로 바로 확인하세요.'+(uses?' '+euro(item.name)+' 만드는 아이템 '+uses+'가지도 함께 정리했어요.':'');
   const guide=guideFor(item.id);
   updateSeo(guide?guide.title:title,guide?guide.desc:desc,path,item);
   return;
  }
 }
 $('home').style.display='block';$('recipePage').classList.remove('show');
 updateSeo(HOME_TITLE,HOME_DESC,'/');
}
async function fetchJson(url){const r=await fetch(url);if(!r.ok)throw new Error('데이터 요청 실패 '+r.status+' '+url);return r.json()}
function classify(id){if(/^(wooden|stone|iron|golden|diamond|netherite)_sword$|^(bow|crossbow|trident|mace)$/.test(id))return '무기';if(/^(wooden|stone|iron|golden|diamond|netherite)_(pickaxe|axe|shovel|hoe)$|^(shears|fishing_rod|flint_and_steel|brush|spyglass)$/.test(id))return '도구';if(/^(leather|chainmail|iron|golden|diamond|netherite)_(helmet|chestplate|leggings|boots)$|^(turtle_helmet|shield|elytra)$/.test(id))return '방어구';if(/^(apple|golden_apple|enchanted_golden_apple|bread|beef|cooked_beef|porkchop|cooked_porkchop|chicken|cooked_chicken|carrot|golden_carrot|potato|baked_potato|cookie|cake|pumpkin_pie|beetroot_soup|mushroom_stew|rabbit_stew|salmon|cooked_salmon|cod|cooked_cod|melon_slice|dried_kelp|honey_bottle)$/.test(id))return '식량';if(/^(potion|splash_potion|lingering_potion|tipped_arrow)$/.test(id))return '물약';if(/^(redstone|redstone_|piston$|sticky_piston$|hopper$|observer$|dispenser$|dropper$|lever$|target$|daylight_detector$|tripwire_hook$|repeater$|comparator$|rail$|powered_rail$|detector_rail$|activator_rail$)/.test(id))return '레드스톤';if(/(_planks|_log|_wood|_stem|_hyphae|_block|_bricks|_slab|_stairs|_fence|_fence_gate|_door|_trapdoor|_glass|_pane|_wool)$|^(stone|cobblestone|glass|bricks|crafting_table|furnace|chest|barrel|bookshelf|obsidian|sand|gravel|dirt|grass_block)$/.test(id))return '블록';return '기타'}
async function loadEdition(edition){
 const requestId=++editionLoadSequence;
 currentEdition=edition;
 $('editionJava').classList.toggle('selected',edition==='java');
 $('editionBedrock').classList.toggle('selected',edition==='bedrock');
 $('editionJava').setAttribute('aria-pressed',String(edition==='java'));
 $('editionBedrock').setAttribute('aria-pressed',String(edition==='bedrock'));
 $('dataStatus').textContent='조합법 데이터를 불러오는 중…';

 try{
  let dataset=editionCache.get(edition);
  if(!dataset){
   const base='https://raw.githubusercontent.com/PrismarineJS/minecraft-data/master/data/';
   const itemVersion=edition==='java'?'pc/1.21.4':'bedrock/1.21.0';
   // PrismarineJS의 bedrock/1.21.0 폴더에는 recipes.json이 없어 404가 발생합니다.
   // 따라서 베드락 아이템 목록과 PC 1.21.4 조합 데이터/ID 맵을 별도로 불러옵니다.
   // 아이템 이름을 기준으로 매칭해 PC와 베드락의 숫자 ID 차이로 재료가 뒤바뀌지 않게 합니다.
   const [rawItems,recipeItems,rawRecipes,translations]=await Promise.all([
    fetchJson(base+itemVersion+'/items.json'),
    edition==='java'?Promise.resolve(null):fetchJson(base+'pc/1.21.4/items.json'),
    fetchJson(base+'pc/1.21.4/recipes.json'),
    loadKoTranslations()
   ]);
   // 번역은 두 버전에서 공통으로 사용합니다.
   koTranslations=translations;
   const numericSource=recipeItems||rawItems;
   const numeric=new Map(numericSource.map(x=>[Number(x.id),x]));
   const recipesByOutput=new Map();
   const addRecipe=(outId,r)=>{
    if(!outId||!r)return;
    if(!recipesByOutput.has(outId))recipesByOutput.set(outId,[]);
    const list=recipesByOutput.get(outId);
    const signature=JSON.stringify(r);
    if(!list.some(old=>JSON.stringify(old)===signature))list.push(r);
   };
   if(rawRecipes&&typeof rawRecipes==='object'&&!Array.isArray(rawRecipes)){
    for(const [key,value] of Object.entries(rawRecipes)){
     const entries=Array.isArray(value)?value:[value];
     for(const r of entries){
      if(!r)continue;
      let outId=recipeOutputId(r,numeric);
      if(!outId&&/^\d+$/.test(key))outId=numeric.get(Number(key))?.name||null;
      if(!outId&&r.output)outId=recipeOutputId({output:r.output},numeric);
      addRecipe(outId,r);
     }
    }
   }
   const preparedItems=rawItems.map(raw=>{
    const id=String(raw.name||'').replace(/^minecraft:/,'');
    const rare=r=>gridFromRecipe(r,numeric).filter(x=>/^(charcoal|soul_soil|red_sand)$|_pillar$/.test(x||'')||/^(chiseled|cut)_/.test(x||'')&&!/copper/.test(x)||/^waxed_/.test(x||'')&&!/^waxed_/.test(id)).length;const variants=(id==='air'?[]:recipesByOutput.get(id)||[]).slice().sort((a,b)=>rare(a)-rare(b));
    const r=variants[0]||null;
    const aliases=[id.replace(/_/g,' '),id,...(searchAliases[id]||[]),...(extraSearchAliases[id]||[])];
    const name=humanName(id,raw.displayName);
    return {
     id,name,displayName:raw.displayName||id,english:raw.displayName||id,aliases,
     desc:r?name+' 조합법과 필요한 재료를 확인하세요.':'조합법 데이터 없음',
     recipeRaw:r,recipeVariants:variants,category:classify(id)
    };
   });
   dataset={
    items:preparedItems,
    itemById:new Map(preparedItems.map(x=>[x.id,x])),
    numeric,
    translations
   };
   editionCache.set(edition,dataset);
  }

  // 사용자가 전환을 빠르게 눌렀다면 오래된 요청이 최신 화면을 덮지 않게 합니다.
  if(requestId!==editionLoadSequence)return;
  koTranslations=dataset.translations;
  window.__numericItems=dataset.numeric;
  items=dataset.items;
  itemById=dataset.itemById;
  $('dataStatus').textContent=edition==='java'
   ?'PC 자바 데이터 · 제작 가능한 아이템 '+items.filter(x=>x.recipeRaw).length.toLocaleString()+'개'
   :'모바일 베드락 아이템 · 공통 조합법 데이터 · 제작 가능한 아이템 '+items.filter(x=>x.recipeRaw).length.toLocaleString()+'개';
  renderCategories();
  renderPopular();
  const q=$('search').value.trim();
  if(q)renderResults(matches(q));
  if(location.hash.startsWith('#/recipe/')||location.pathname.startsWith('/recipe/'))route();
 }catch(err){
  console.error(err);
  if(requestId!==editionLoadSequence)return;
  // 로딩 실패 시 이전 에디션의 아이템을 남기지 않아 PC/모바일 조합법이 섞이지 않게 합니다.
  items=[];
  itemById=new Map();
  window.__numericItems=new Map();
  $('dataStatus').textContent='데이터 연결 실패 · 인터넷 연결을 확인하고 다시 눌러주세요';
  renderCategories();
  renderPopular();
  if($('search').value.trim())renderResults([]);
  if(location.pathname.startsWith('/recipe/')||location.hash.startsWith('#/recipe/'))route();
 }
}
function renderPopular(){const preferred=['armor_stand','ender_eye','brush','hopper','paper','bread','crafting_table','diamond_pickaxe'];const list=preferred.map(id=>itemById.get(id)).filter(Boolean);if(list.length||!$('popular').querySelector('a'))$('popular').replaceChildren(...list.map(card));if(!list.length&&!$('popular').children.length)$('popular').innerHTML='<div class="empty">데이터를 불러오는 중입니다…</div>'}
function starterItems(){return ['crafting_table','stick','wooden_pickaxe','stone_pickaxe','iron_pickaxe','diamond_pickaxe','torch','chest','furnace','iron_sword','diamond_sword','white_bed','bread','paper','book','shield'].map(id=>({id,name:humanName(id),aliases:[id],desc:'기본 아이템',recipeRaw:null,category:classify(id)}))}
$('search').addEventListener('input',renderSuggestions);$('search').addEventListener('keydown',e=>{if(e.key==='Enter')runSearch($('search').value);if(e.key==='Escape')$('suggestions').classList.remove('show')});$('goSearch').onclick=()=>runSearch($('search').value);$('focusSearch').onclick=()=>$('search').focus();$('showMore').onclick=()=>runSearch('');$('allCategories').onclick=()=>document.querySelector('.categories').scrollIntoView({behavior:'smooth'});$('editionJava').onclick=()=>loadEdition('java');$('editionBedrock').onclick=()=>loadEdition('bedrock');document.addEventListener('click',e=>{if(!e.target.closest('.hero'))$('suggestions').classList.remove('show')});window.addEventListener('hashchange',route);window.addEventListener('popstate',route);if(!window.__PRERENDER__){renderCategories();renderPopular();route();loadEdition('java');}
window.__app={loadEdition,route,recipeSummary,relatedItems,getUses,recipePath,texture,get items(){return items}};
