// Korean (default) and English UI. German names stay German in both modes.
export let LANG = 'ko';
try { LANG = localStorage.getItem('dn_lang') || 'ko'; } catch {}
export function setLang(l) { LANG = l; try { localStorage.setItem('dn_lang', l); } catch {} document.documentElement.lang = l; }

const S = {
  ko: {
    kbCome: '쾰쉬?', kbRefill: '자, 새 쾰쉬 한 잔!', kbCollect: '그럼, 잘 가요!', kbBroke: '돈이 없으면 어쩔 수 없지!', kbIdle: '쾰쉬 한 잔 할래요?', kbRefillToast: 'Köbes가 빈 잔을 새 Kölsch로 바꿔 줬어요 (코스터 {n}줄, €{p})', kbAsk: '한 잔 더?', kbAskTr: 'Köbes: "한 잔 더 할래요?"', kbYes: '한 잔 더! (€{p})', kbNo: '그만 마실래 (코스터)', kbLeave: '그럼 이따 봐요!', kbLeaveToast: '대답이 없어서 Köbes가 돌아갔어요. «Ein Kölsch, bitte!»로 다시 부를 수 있어요', kbChipComing2: 'Köbes가 다가오고 있어요…', kbCancel: 'Kölsch-Ecke를 벗어나서 Köbes가 돌아갔어요', kbNoMoney: '돈이 모자라서 Köbes가 오지 않아요 (새 잔 €2.50)', kbChipBroke: '돈이 모자라서 Köbes가 오지 않아요. 코스터를 올리면 빈 잔을 가져가요', kbChipAway: '빈 잔이에요. Glühwein 노점 앞 Kölsch-Ecke로 가면 Köbes가 새 잔을 가져와요', kbChipHere: 'Kölsch-Ecke예요. Köbes가 곧 알아보고 와요', kbChipComing: 'Köbes가 새 잔을 들고 오는 중…', kbChipCollect: '코스터를 올려 뒀어요. Köbes가 잔을 가져갈 거예요', koelschTip: 'Glühwein 노점 앞 Kölsch-Ecke(바닥의 금빛 원)에서 잔을 비우면 Köbes가 새 잔(€2.50)을 가져와요. 그만 마시려면 «코스터 올리기»!', err_koelschFar: 'Kölsch-Ecke 안에서만 Köbes를 부를 수 있어요', staleFiles: '게임 파일 일부가 예전 버전이에요. 페이지를 새로고침해 주세요.', kbCollectToast: '코스터를 올려 두었더니 Köbes가 잔을 가져갔어요. 오늘 Kölsch {n}잔!',
    coasterOn: '코스터 올리기', coasterOff: '코스터 내리기', coasterTag: '코스터 올림 · 그만 마실래요', emptyStange: '빈 잔 · Kölsch 코너에 가면 Köbes가 채워 줘요', marks: '{n}잔째',
    schedule: '오늘 밤 일정', schedSub: '게임 속 저녁 6시부터 밤 11시까지, 실제 30분 동안 흘러가요. 시간이 되면 모두에게 같은 일이 일어나요.', next: '다음', lightingNow: '트리 점등식', litToast: 'Frohe Weihnachten! 트리에 불이 켜졌어요 ✦',
    ev_announce: '점등식 예고', ev_lighting: '트리 점등식', ev_sale: '반짝 할인', ev_sax: '색소폰 캐롤', ev_choir: '성가대 공연', ev_parade: '니콜라우스 행진', ev_blizzard: '함박눈', ev_closing: '마감 종소리',
    evd_lighting: '트리 앞에 모여 카운트다운! 전구가 한꺼번에 켜져요', evd_sale: '모든 먹거리 €1 할인', evd_sax: '색소폰 연주자가 트리 앞 광장에 와서 «O Tannenbaum», «Jingle Bells»를 연주해요. 대성당 앞 빨간 무대의 성가대는 언제나 노래하고 있어요', evd_parade: '니콜라우스가 지나가며 선물과 동전을 뿌려요. 밟으면 주워져요', evd_blizzard: '함박눈이 펑펑. 눈싸움하기 딱 좋아요', evd_closing: '대성당 종이 울리고 오늘의 결과가 나와요',
    evAnnounce: '곧 트리 점등식이 시작돼요! 트리 앞으로 모여요', evSale: '반짝 할인 시작! 모든 먹거리가 €1 싸요', evSax: '색소폰 연주자가 트리 앞 광장에 왔어요! 캐롤을 들으러 가요', saxTr: '오 탄넨바움 ♪', evParade: 'Ho ho ho! 니콜라우스 행진이 시작됐어요. 떨어진 선물을 주워요', evBlizzard: '함박눈이 쏟아져요! 눈싸움 타임', evClosing: '대성당 종이 울려요. 마켓이 곧 문을 닫아요',
    dayTitle: '오늘 밤 마켓에서', dayQuiet: '조용하고 포근한 저녁이었어요', dayNext: '곧 새로운 저녁이 시작돼요 (18:00)', stSpent: '쓴 돈', stEarned: '번 돈',
    stBought: '산 것', stBites: '먹은 한 입', stSips: '마신 한 모금', stGames: '미니게임', stHugs: '포옹', stCheers: '건배', stSnow: '눈뭉치 명중', stGifts: '선물', stWishes: '소원', stSnowman: '눈사람 손길', stDrops: '주운 선물', stDog: '강아지 구출', stNpc: '찍어 준 사진', stCharms: '행운의 부적', stGold: '황금 머그', stPhotos: '사진',
    wishTree: '소원 트리', wishSub: '소원을 적어 트리에 걸어요. 방에 있는 모두가 볼 수 있고, 트리에 쪽지로 매달려요.', wishPh: '예) 내년에도 같이 오자!', wishHang: '걸기', wishEmpty: '아직 걸린 소원이 없어요',
    snowTitle: '같이 눈사람 만들기', snowSub: '눈을 굴려 세 덩이를 쌓고, 당근과 모자로 꾸며요. 여럿이 같이 굴리면 금방 커져요.', snowRoll: '눈 굴리기', snowReset: '새로 만들기', snowBy: '만든 사람:',
    deco_eyes: '눈과 입', deco_carrot: '당근 코', deco_buttons: '단추', deco_scarf: '목도리', deco_hat: '모자', deco_arms: '나뭇가지 팔',
    promptDog: '강아지 데려가기', promptWish: '소원 걸기', promptSnowman: '눈사람 만들기', promptNpcPhoto: '사진 찍어 주기',
    dogLost: '어디선가 강아지 우는 소리가… 회전목마 옆 Mia가 강아지를 찾고 있어요', dogHero: '{n}님이 강아지 Bello를 찾아 줬어요!', dogHome: 'Bello가 Mia에게 돌아갔어요! 고맙다고 €5를 받았어요', ownerTr: '우리 강아지 Bello가 없어졌어요!', ownerThanksTr: '고마워요! Bello!',
    npcAskToast: '근처 방문객이 사진을 찍어 달래요', npcAskTr: '사진 좀 찍어 줄래요?', npcThanksTr: '정말 고마워요!', npcThanksToast: '사진을 찍어 줬더니 €2를 받았어요', nikolausTr: '호호호! 메리 크리스마스!',
    goldMug: '반짝! 1% 확률의 황금 머그가 나왔어요!', goldTag: '★ 황금 머그', spicyTag: '머스터드 듬뿍', charmFound: '생강빵 하트 속에서 행운의 부적 «{n}»이 나왔어요!', charmsTitle: '행운의 부적', charmHint: '생강빵 하트를 다 먹으면 가끔 나와요',
    pickBag: '돈 주머니를 주웠어요! €{c}', pickTreeGift: '트리가 준 귀여운 선물: {i}!', treeShake: '트리 흔들기', treeSub: '돈 주머니 3개가 떨어져요', treeWait: '{s}초 뒤에 다시', treeTired: '트리가 아직 흔들거려요. {s}초만 기다려요', treeShook: '트리를 흔들었더니 뭔가 떨어졌어요! 주워 보세요',
    pickCoin: '€{c}를 주웠어요!', pickItem: '니콜라우스의 선물: {i}', saleBanner: '반짝 할인 중! 모든 먹거리 €1 할인', senf: 'Extra-Senf (머스터드 듬뿍, 매워요!)', regular1: '또 왔네! 반가워!', regular2: '늘 먹던 걸로?', regularTag: '단골 {n}번째',
    tagline: '친구들과 함께하는 겨울 저녁', create: '마켓 만들기', join: '친구에게 가기', customize: '캐릭터 꾸미기', settings: '설정', howto: '플레이 방법',
    loading: '마켓을 준비하는 중', connecting: '연결 중…', reconnecting: '다시 연결하는 중…', offline: '서버 없이 혼자 노는 미리보기 모드예요. 친구와 함께하려면 Node 서버로 실행해 주세요.',
    roomCode: '방 코드', copyInvite: '초대 링크 복사', copied: '복사했어요!', players: '함께 있는 친구', you: '나', away: '자리 비움', mute: '음소거', unmute: '음소거 해제',
    enterCode: '친구에게 받은 6자리 코드', go: '들어가기', cancel: '취소', close: '닫기', save: '저장', back: '뒤로',
    nickname: '닉네임', hair: '헤어스타일', hairColor: '머리 색', skin: '피부 톤', face: '표정', coat: '코트', scarf: '목도리', hat: '모자', done: '완료',
    chat: '채팅', chatPh: '메시지 입력… (Enter)', send: '보내기', joined: '{n}님이 마켓에 왔어요', left: '{n}님이 돌아갔어요',
    inventory: '가방', balance: '잔액', photo: '사진', emote: '감정 표현', interact: '상호작용', snowball: '눈뭉치',
    cat_food: '먹거리', cat_mugs: '머그컵', cat_souv: '기념품', cat_acc: '액세서리', cat_post: '엽서', cat_frame: '사진 프레임', cat_pet: '동반자',
    empty: '아직 아무것도 없어요', hold: '손에 들기', unhold: '내려놓기', eat: '한 입 먹기', drink: '한 모금 마시기', wear: '착용', unwear: '벗기', equipPet: '함께 다니기', unequipPet: '쉬게 하기',
    give: '선물하기', share: '한 조각 나눠주기', toWhom: '누구에게?', nobodyNear: '근처에 친구가 없어요', sendPost: '엽서 보내기', postMsg: '짧은 메시지…', useVoucher: '비밀 선물 보내기', pickGift: '어떤 선물을 보낼까요?',
    play: '연주하기', shake: '흔들기', album: '머그컵 앨범', albumSub: '모은 머그컵 {a} / {b}', undiscovered: '아직 못 찾았어요', portions: '{n}/{m} 남음', refundable: '보증금 €3 환불 가능', kept: '기념품으로 소장 중',
    menuFor: '받는 사람', me: '나', deposit: '+ 컵 보증금(Pfand) €3', ownMug: '내 머그컵 사용 (보증금 없음)', buy: '사기', returnMug: '빈 컵 반납 (+€3)', notEnough: '돈이 모자라요',
    bought: '{i} 구매!', boughtFor: '{n}님에게 {i}를 사 줬어요', gotTreat: '{n}님이 {i}를 사 줬어요!', refunded: '컵 보증금 €3을 돌려받았어요', gotGift: '{n}님에게서 선물이 왔어요!', gave: '{n}님에게 선물했어요',
    shared: '{n}님이 {i} 한 조각을 나눠줬어요', postcard: '{n}님이 엽서를 보냈어요', postcardSent: '{n}님에게 엽서를 보냈어요', secretGift: '누군가 몰래 선물을 보냈어요… Wichtel?', voucherSent: '{n}님에게 몰래 선물을 보냈어요',
    reqSent: '{n}님에게 요청했어요', declined: '{n}님이 지금은 괜찮대요', wave: '손 흔들기', hug: '안아주기', hands: '손잡기', cheers: '건배', letGo: '손 놓기', sitDown: '앉기', standUp: '일어나기', ride: '회전목마 타기', dismount: '내리기',
    req_hug: '{n}님이 안아주고 싶어해요', req_hands: '{n}님이 손을 잡고 싶어해요', req_cheers: '{n}님이 건배하자고 해요', accept: '좋아요', decline: '다음에',
    err_far: '조금 더 가까이 가 주세요', err_money: '돈이 모자라요', err_nodrink: '둘 다 따뜻한 음료를 들고 있어야 해요', err_seat: '그 자리는 비어 있지 않아요', err_slow: '조금 천천히 말해 주세요', err_noroom: '그 코드의 마켓을 찾을 수 없어요', err_full: '마켓이 가득 찼어요 (최대 6명)', err_invfull: '가방이 가득 찼어요', err_running: '게임이 이미 진행 중이에요', err_claimed: '오늘은 이미 선물을 받았어요', err_notyet: '마켓을 조금 더 즐긴 뒤에 다시 와요', err_worn: '목에 건 하트는 먹을 수 없어요', err_busy: '이미 누군가와 손을 잡고 있어요', err_nofriend: '친구가 근처에 없어요', err_bad: '지금은 할 수 없어요', err_norefund: '반납할 수 없는 컵이에요', err_kicked: '다른 탭에서 접속했어요',
    prompt_stall: '{s}', prompt_angel: '반짝이는 누군가가 있어요…', prompt_carousel: 'Karussell 타기', prompt_seat: '앉기', prompt_booth: '{s}', prompt_player: '{n}',
    shootTitle: 'Sternenschießen', shootSub: '별빛 눈뭉치 사격장 · 45초', memTitle: 'Geschenke-Memory', memSub: '산타의 뒤죽박죽 선물 · 5라운드', lobby: '대기실', joinGame: '참가하기', startGame: '시작!', leaveGame: '나가기', waiting: '참가자', inProgress: '게임 진행 중',
    ammo: '눈뭉치', combo: '콤보', score: '점수', results: '결과', reward: '보상', again: '다시 하기', round: '라운드 {r}/5', remember: '선물을 기억하세요!', whereIs: '어디에 있을까요?', coop: '협동 라운드! 함께 세 가지를 찾아요', coopOk: '모두 성공! 모두에게 +€5', coopFail: '아쉬워요! 그래도 즐거웠어요', mistakes: '남은 기회', unlockAntlers: '새 액세서리: 순록 머리띠!',
    angelName: 'Sternenengel', angelSub: '별의 천사', angelHello: '어서 와. 오늘 밤 마켓은 어땠어?', angelNotYet: '마켓을 조금 더 즐기고 오렴. 따뜻한 걸 사 먹거나, 게임을 하거나, 사진을 찍어도 좋아.', angelClaimed: '오늘의 선물은 이미 너에게 갔어. 즐거운 크리스마스!', angelPick: '세 개의 선물 중 하나를 골라 봐.',
    rw_mug: 'Sternenengel-Tasse', rw_brooch: 'Engelsflügel-Brosche', rw_postcard: 'Kölner Winterpostkarte', rw_frame: 'Engels-Fotorahmen', rw_voucher: 'Geheimer Wichtel-Gutschein', rw_pet: 'Kleiner Engelsgeist',
    photoMode: '사진 모드', pose: '포즈', overlays: '꾸미기', frame: '프레임', names: '이름', date: '날짜', logo: '로고', takePhoto: '찰칵!', groupPhoto: '단체 사진 (3초)', savePng: 'PNG로 저장', retake: '다시 찍기', exitPhoto: '뒤로가기', photoCount: '{n}님이 단체 사진을 찍어요!',
    frame_none: '없음', frame_wood: '나무', frame_snow: '눈꽃', frame_angel: '천사',
    pose_wave: '손 흔들기', pose_smile: '미소', pose_peace: '브이', pose_mugup: '머그컵', pose_heart: '하트', pose_sitpose: '앉기', pose_hugpose: '포옹',
    music: '음악', sfx: '효과음', ambient: '주변 소리', language: '언어', reducedMotion: '움직임 줄이기', showNames: '이름 표시', minimap: '미니맵',
    howtoBody: '<b>이동</b> WASD / 방향키 · <b>달리기</b> Shift · <b>상호작용</b> E · <b>채팅</b> Enter · <b>가방</b> B · <b>사진</b> P · <b>먹기/마시기</b> Q · <b>눈뭉치</b> F (바라보는 방향) · <b>닫기</b> Esc<br><br>모바일에서는 왼쪽 조이스틱으로 움직이고 오른쪽 버튼으로 상호작용해요.<br><br>노점에 다가가 먹거리를 사고, 손에 든 채로 걸으며 조금씩 먹어 보세요. 따뜻한 음료는 머그컵 보증금(Pfand) €3이 붙어요. 다 마신 컵은 반납하거나 기념품으로 간직할 수 있어요.<br><br>마켓 어딘가에 <b>별의 천사</b>가 숨어 있어요. 마켓을 즐긴 뒤 천사를 찾으면 특별한 선물을 받을 수 있어요. 방울 소리와 금빛 반짝임에 귀 기울여 보세요.',
    welcome: 'Köln, Deutschland', eligibleHint: '무언가 하나를 즐기면 천사가 선물을 줄 거예요', angelNear: '어디선가 맑은 방울 소리가…', fromAnon: '보낸 사람: 비밀의 Wichtel', from: '보낸 사람: {n}',
    emo_wave: '손 흔들기', emo_happy: '신나요', emo_heart: '하트', emo_peace: '브이', emo_laugh: '하하', emo_smile: '미소',
    music_play: '{n}님의 오르골이 «Stille Nacht»를 연주해요', mugdesign: '디자인', invite: '초대하기', noFriendsYet: '링크를 보내서 친구를 초대해 보세요!', you_label: '나',
  },
  en: {
    kbCome: 'Kölsch?', kbRefill: 'Here, a fresh Kölsch!', kbCollect: 'Alright then, bye!', kbBroke: 'No money? Then no beer.', kbIdle: 'Fancy a Kölsch?', kbRefillToast: 'The Köbes swapped your empty glass for a fresh Kölsch (stroke {n} on your coaster, €{p})', kbAsk: 'Another one?', kbAskTr: 'Köbes: "Another one?"', kbYes: 'One more! (€{p})', kbNo: 'I\'m done (coaster)', kbLeave: 'Alright, see you in a bit!', kbLeaveToast: 'No answer, so the Köbes walked back. Call him again with «Ein Kölsch, bitte!»', kbChipComing2: 'The Köbes is on his way…', kbCancel: 'You left the Kölsch corner, so the Köbes went back', kbNoMoney: 'Not enough money, so the Köbes stays away (a fresh glass is €2.50)', kbChipBroke: 'Not enough money, so the Köbes stays away. Put your coaster on top and he takes the empty glass', kbChipAway: 'Empty glass. Go to the Kölsch corner in front of the Glühwein stand and the Köbes brings a fresh one', kbChipHere: 'In the Kölsch corner. The Köbes will notice you shortly', kbChipComing: 'The Köbes is bringing a fresh glass…', kbChipCollect: 'Coaster on top. The Köbes will take the glass', koelschTip: 'Empty your glass in the Kölsch corner (the golden circle in front of the Glühwein stand) and the Köbes brings a fresh one (€2.50). Put your coaster on top to stop!', err_koelschFar: 'You can only call the Köbes inside the Kölsch corner', staleFiles: 'Some game files are from an older version. Please reload the page.', kbCollectToast: 'You put your coaster on top, so the Köbes took the glass. {n} Kölsch tonight!',
    coasterOn: 'Coaster on top', coasterOff: 'Take coaster off', coasterTag: 'Coaster on top · no more for me', emptyStange: 'Empty glass · the Köbes refills it in the Kölsch corner', marks: 'glass {n}',
    schedule: "Tonight's programme", schedSub: 'The evening runs from 18:00 to 23:00 in game time, over 30 real minutes. Events happen for everyone at the same moment.', next: 'Next', lightingNow: 'Tree lighting', litToast: 'Frohe Weihnachten! The tree is lit ✦',
    ev_announce: 'Lighting soon', ev_lighting: 'Tree lighting', ev_sale: 'Flash sale', ev_sax: 'Saxophone carols', ev_choir: 'Choir concert', ev_parade: 'Nikolaus parade', ev_blizzard: 'Snowstorm', ev_closing: 'Closing bells',
    evd_lighting: 'Gather at the tree for the countdown and all the lights switch on', evd_sale: '€1 off all food and drinks', evd_sax: 'A saxophonist comes to the plaza by the tree and plays «O Tannenbaum» and «Jingle Bells». The choir on the red stage sings all evening', evd_parade: 'Nikolaus scatters gifts and coins. Walk over them to pick up', evd_blizzard: 'Heavy snowfall, perfect for a snowball fight', evd_closing: 'The cathedral bells ring and you see your evening summary',
    evAnnounce: 'The tree lighting starts soon! Gather at the tree', evSale: 'Flash sale! €1 off all food', evSax: 'A saxophonist has arrived by the tree! Go listen to the carols', saxTr: 'O Christmas tree ♪', evParade: 'Ho ho ho! The Nikolaus parade has begun. Pick up the gifts', evBlizzard: 'Here comes the snowstorm! Snowball time', evClosing: 'The cathedral bells are ringing. The market closes soon',
    dayTitle: 'Your evening at the market', dayQuiet: 'A quiet, cosy evening', dayNext: 'A new evening begins soon (18:00)', stSpent: 'Spent', stEarned: 'Earned',
    stBought: 'Purchases', stBites: 'Bites', stSips: 'Sips', stGames: 'Mini-games', stHugs: 'Hugs', stCheers: 'Cheers', stSnow: 'Snowball hits', stGifts: 'Gifts', stWishes: 'Wishes', stSnowman: 'Snowman help', stDrops: 'Gifts picked up', stDog: 'Puppy rescued', stNpc: 'Photos for visitors', stCharms: 'Lucky charms', stGold: 'Golden mugs', stPhotos: 'Photos',
    wishTree: 'Wish tree', wishSub: 'Write a wish and hang it on the tree. Everyone in the room can read it and see it hanging there.', wishPh: 'e.g. Let\'s come back next year!', wishHang: 'Hang', wishEmpty: 'No wishes yet',
    snowTitle: 'Build a snowman together', snowSub: 'Roll three snowballs, stack them, then decorate. Rolling together makes it grow faster.', snowRoll: 'Roll snow', snowReset: 'Start over', snowBy: 'Built by:',
    deco_eyes: 'Eyes & smile', deco_carrot: 'Carrot nose', deco_buttons: 'Buttons', deco_scarf: 'Scarf', deco_hat: 'Hat', deco_arms: 'Twig arms',
    promptDog: 'Take the puppy', promptWish: 'Hang a wish', promptSnowman: 'Build a snowman', promptNpcPhoto: 'Take their photo',
    dogLost: 'A puppy is whimpering somewhere… Mia by the carousel is looking for it', dogHero: '{n} found Bello the puppy!', dogHome: 'Bello is back with Mia! She thanks you with €5', ownerTr: 'My dog Bello is gone!', ownerThanksTr: 'Thank you! Bello!',
    npcAskToast: 'A visitor nearby would like a photo', npcAskTr: 'Could you take my photo?', npcThanksTr: 'Thank you so much!', npcThanksToast: 'You took their photo and got €2', nikolausTr: 'Ho ho ho! Merry Christmas!',
    goldMug: 'Sparkle! A 1-in-100 golden mug!', goldTag: '★ Golden mug', spicyTag: 'Extra mustard', charmFound: 'A lucky charm «{n}» was hidden in the gingerbread heart!', charmsTitle: 'Lucky charms', charmHint: 'Sometimes found inside a gingerbread heart',
    pickBag: 'Picked up a money bag! €{c}', pickTreeGift: 'A cute gift from the tree: {i}!', treeShake: 'Shake the tree', treeSub: '3 money bags fall out', treeWait: 'again in {s}s', treeTired: 'The tree is still swaying. Wait {s}s', treeShook: 'You shook the tree and things fell out! Pick them up',
    pickCoin: 'Picked up €{c}!', pickItem: 'A gift from Nikolaus: {i}', saleBanner: 'Flash sale! €1 off all food', senf: 'Extra-Senf (extra mustard, spicy!)', regular1: 'Good to see you again!', regular2: 'The usual?', regularTag: 'regular, visit {n}',
    tagline: 'A winter evening with friends', create: 'Create a Market', join: 'Join a Friend', customize: 'Character', settings: 'Settings', howto: 'How to Play',
    loading: 'Setting up the market', connecting: 'Connecting…', reconnecting: 'Reconnecting…', offline: 'Solo preview without a server. Run the Node server to play with friends.',
    roomCode: 'Room code', copyInvite: 'Copy invite link', copied: 'Copied!', players: 'Friends here', you: 'you', away: 'away', mute: 'Mute', unmute: 'Unmute',
    enterCode: 'Six-character code from your friend', go: 'Join', cancel: 'Cancel', close: 'Close', save: 'Save', back: 'Back',
    nickname: 'Nickname', hair: 'Hairstyle', hairColor: 'Hair colour', skin: 'Skin tone', face: 'Face', coat: 'Coat', scarf: 'Scarf', hat: 'Hat', done: 'Done',
    chat: 'Chat', chatPh: 'Type a message… (Enter)', send: 'Send', joined: '{n} arrived at the market', left: '{n} went home',
    inventory: 'Bag', balance: 'Balance', photo: 'Photo', emote: 'Emotes', interact: 'Interact', snowball: 'Snowball',
    cat_food: 'Food & drink', cat_mugs: 'Mugs', cat_souv: 'Souvenirs', cat_acc: 'Accessories', cat_post: 'Postcards', cat_frame: 'Photo frames', cat_pet: 'Companions',
    empty: 'Nothing here yet', hold: 'Hold', unhold: 'Put away', eat: 'Take a bite', drink: 'Take a sip', wear: 'Wear', unwear: 'Take off', equipPet: 'Bring along', unequipPet: 'Let rest',
    give: 'Give as gift', share: 'Share a piece', toWhom: 'To whom?', nobodyNear: 'No friend nearby', sendPost: 'Send postcard', postMsg: 'A short message…', useVoucher: 'Send a secret gift', pickGift: 'Which gift?',
    play: 'Play', shake: 'Shake', album: 'Mug album', albumSub: '{a} / {b} mugs collected', undiscovered: 'Not found yet', portions: '{n}/{m} left', refundable: '€3 deposit refundable', kept: 'Kept as a souvenir',
    menuFor: 'For', me: 'me', deposit: '+ mug deposit (Pfand) €3', ownMug: 'Use my own mug (no deposit)', buy: 'Buy', returnMug: 'Return empty mug (+€3)', notEnough: 'Not enough money',
    bought: 'Bought {i}!', boughtFor: 'You treated {n} to {i}', gotTreat: '{n} treated you to {i}!', refunded: 'Got your €3 mug deposit back', gotGift: 'A gift from {n}!', gave: 'You gave {n} a gift',
    shared: '{n} shared a piece of {i}', postcard: '{n} sent you a postcard', postcardSent: 'Postcard sent to {n}', secretGift: 'Someone sent you a secret gift… a Wichtel?', voucherSent: 'Secret gift sent to {n}',
    reqSent: 'Asked {n}', declined: '{n} would rather not right now', wave: 'Wave', hug: 'Hug', hands: 'Hold hands', cheers: 'Cheers', letGo: 'Let go', sitDown: 'Sit', standUp: 'Stand up', ride: 'Ride carousel', dismount: 'Get off',
    req_hug: '{n} would like a hug', req_hands: '{n} would like to hold hands', req_cheers: '{n} wants to clink mugs', accept: 'Yes!', decline: 'Not now',
    err_far: 'Move a little closer', err_money: 'Not enough money', err_nodrink: 'You both need a warm drink in hand', err_seat: 'That seat is taken', err_slow: 'Slow down a little', err_noroom: 'No market with that code', err_full: 'This market is full (max 6)', err_invfull: 'Bag is full', err_running: 'A game is already running', err_claimed: 'You already received tonight\'s gift', err_notyet: 'Enjoy the market a little first', err_worn: 'You can\'t eat a heart you\'re wearing', err_busy: 'Already holding hands', err_nofriend: 'Friend is not nearby', err_bad: 'Not possible right now', err_norefund: 'This mug can\'t be returned', err_kicked: 'Opened in another tab',
    prompt_stall: '{s}', prompt_angel: 'Someone is glowing here…', prompt_carousel: 'Ride the Karussell', prompt_seat: 'Sit', prompt_booth: '{s}', prompt_player: '{n}',
    shootTitle: 'Sternenschießen', shootSub: 'Starry Snowball Shooting Gallery · 45s', memTitle: 'Geschenke-Memory', memSub: "Santa's Mixed-Up Presents · 5 rounds", lobby: 'Lobby', joinGame: 'Join', startGame: 'Start!', leaveGame: 'Leave', waiting: 'Players', inProgress: 'Game in progress',
    ammo: 'Snowballs', combo: 'Combo', score: 'Score', results: 'Results', reward: 'Reward', again: 'Play again', round: 'Round {r}/5', remember: 'Remember the presents!', whereIs: 'Where is it?', coop: 'Co-op round! Find three together', coopOk: 'Success! +€5 for everyone', coopFail: 'So close! Still fun', mistakes: 'Chances left', unlockAntlers: 'New accessory: reindeer antlers!',
    angelName: 'Sternenengel', angelSub: 'The Star Angel', angelHello: 'Welcome. How has the market been tonight?', angelNotYet: 'Enjoy the market a little first: try something warm, play a game, or take a photo.', angelClaimed: 'Tonight\'s gift has already found you. Merry Christmas!', angelPick: 'Choose one of these three presents.',
    rw_mug: 'Sternenengel-Tasse', rw_brooch: 'Engelsflügel-Brosche', rw_postcard: 'Kölner Winterpostkarte', rw_frame: 'Engels-Fotorahmen', rw_voucher: 'Geheimer Wichtel-Gutschein', rw_pet: 'Kleiner Engelsgeist',
    photoMode: 'Photo mode', pose: 'Pose', overlays: 'Overlays', frame: 'Frame', names: 'Names', date: 'Date', logo: 'Logo', takePhoto: 'Snap!', groupPhoto: 'Group photo (3s)', savePng: 'Save PNG', retake: 'Retake', exitPhoto: 'Back', photoCount: '{n} is taking a group photo!',
    frame_none: 'None', frame_wood: 'Wood', frame_snow: 'Snowflake', frame_angel: 'Angel',
    pose_wave: 'Wave', pose_smile: 'Smile', pose_peace: 'Peace', pose_mugup: 'Mug', pose_heart: 'Heart', pose_sitpose: 'Sit', pose_hugpose: 'Hug',
    music: 'Music', sfx: 'Sound effects', ambient: 'Ambience', language: 'Language', reducedMotion: 'Reduce motion', showNames: 'Show names', minimap: 'Minimap',
    howtoBody: '<b>Move</b> WASD / arrows · <b>Run</b> Shift · <b>Interact</b> E · <b>Chat</b> Enter · <b>Bag</b> B · <b>Photo</b> P · <b>Eat/drink</b> Q · <b>Snowball</b> F (facing direction) · <b>Close</b> Esc<br><br>On mobile, move with the left joystick and interact with the right button.<br><br>Visit a stall, buy something, and nibble it while you walk. Warm drinks come with a €3 mug deposit (Pfand): return the empty mug or keep it as a souvenir.<br><br>A <b>Star Angel</b> hides somewhere in the market. Enjoy any activity first, then find the angel for a special gift. Listen for the bell and look for golden sparkles.',
    welcome: 'Köln, Deutschland', eligibleHint: 'Enjoy any activity and the angel will have a gift for you', angelNear: 'A clear little bell rings somewhere…', fromAnon: 'From: a secret Wichtel', from: 'From: {n}',
    emo_wave: 'Wave', emo_happy: 'Yay!', emo_heart: 'Heart', emo_peace: 'Peace', emo_laugh: 'Haha', emo_smile: 'Smile',
    music_play: "{n}'s music box plays «Stille Nacht»", mugdesign: 'Design', invite: 'Invite', noFriendsYet: 'Send the link to invite friends!', you_label: 'you',
  },
};
export function t(k, v) {
  let s = (S[LANG] && S[LANG][k]) ?? S.en[k] ?? k;
  if (v) for (const [a, b] of Object.entries(v)) s = s.split('{' + a + '}').join(b);
  return s;
}

// German names + translations + short cultural notes
export const ITEMS = {
  gluehwein: { de: 'Glühwein', ko: '뱅쇼(따뜻한 와인)', en: 'Mulled wine', dko: '계피, 정향, 오렌지를 넣어 데운 레드와인. 독일 크리스마스 마켓의 상징이며, 해마다 디자인이 바뀌는 머그컵에 담겨 나와요.', den: 'Red wine warmed with cinnamon, clove and orange: the heart of every German Christmas market, served in a mug whose design changes every year.' },
  kinderpunsch: { de: 'Kinderpunsch', ko: '어린이 펀치', en: 'Fruit punch', dko: '과일 주스와 향신료로 만든 무알코올 따뜻한 펀치. 아이들과 운전하는 어른들을 위한 음료예요.', den: 'A warm, non-alcoholic punch of fruit juices and spices, for children and anyone driving home.' },
  koelsch: { de: 'Kölsch', ko: '쾰쉬 맥주', en: 'Kölsch beer', dko: '쾰른에서만 만드는 맑고 가벼운 맥주. 200ml짜리 가늘고 긴 잔 Stange에 담아 줘요. 다 마시면 종업원 Köbes가 묻지도 않고 새 잔으로 바꿔 주고, 코스터에 한 줄씩 표시해요. 그만 마시려면 잔 위에 코스터를 올려 두면 돼요.', den: 'Cologne\'s own light, clear beer, served in a slim 0.2 l glass called a Stange. When it\'s empty the waiter, the Köbes, swaps it for a fresh one without asking and marks a stroke on your coaster. To stop, put your coaster on top of the glass.' },
  bratwurst: { de: 'Bratwurst', ko: '브라트부어스트', en: 'Grilled sausage', dko: '불 위에서 흔들며 굽는 Schwenkgrill 소시지를 바삭한 빵(Brötchen)에 넣고 겨자(Senf)를 곁들여요.', den: 'A sausage from the swinging grill (Schwenkgrill), tucked into a crusty Brötchen with mustard (Senf).' },
  reibekuchen: { de: 'Reibekuchen', ko: '감자전', en: 'Potato pancakes', dko: '쾰른 사람들이 사랑하는 바삭한 감자전. 사과 소스(Apfelmus)와 함께 먹어요. 다른 지역에서는 Kartoffelpuffer라고 불러요.', den: "Cologne's favourite: crispy grated-potato pancakes with apple sauce (Apfelmus). Elsewhere they're called Kartoffelpuffer." },
  mandeln: { de: 'Gebrannte Mandeln', ko: '설탕 아몬드', en: 'Candied almonds', dko: '구리 냄비에서 설탕과 계피로 볶은 아몬드. 마켓 전체에 달콤한 향이 퍼져요.', den: 'Almonds roasted with sugar and cinnamon in copper kettles. The scent drifts across the whole market.' },
  lebkuchenherz: { de: 'Lebkuchenherz', ko: '생강빵 하트', en: 'Gingerbread heart', dko: '아이싱으로 글씨를 쓴 커다란 생강빵 하트. 리본을 달아 목에 걸고 다니기도 해요. 착용할 수 있어요!', den: 'A large gingerbread heart with an iced message, traditionally worn on a ribbon around the neck. You can wear it!' },
  stollen: { de: 'Christstollen', ko: '슈톨렌', en: 'Christmas stollen', dko: '건포도와 설탕에 절인 과일, 마지판을 넣고 슈가파우더를 듬뿍 뿌린 크리스마스 빵. 드레스덴 슈톨렌이 특히 유명해요.', den: 'Fruit bread with raisins, candied peel and marzipan under a thick coat of powdered sugar. Dresden\'s is the most famous.' },
  teddy: { de: 'Teddybär', ko: '꼬마 테디베어', en: 'Little teddy bear', dko: '빨간 리본을 단 손바닥만 한 곰 인형. 트리를 흔들면 가끔 떨어져요.', den: 'A palm-sized bear with a red bow. Sometimes falls out of the big tree.' },
  tannenmaus: { de: 'Weihnachtsmaus', ko: '산타모자 생쥐 인형', en: 'Christmas mouse plush', dko: '산타 모자를 쓴 말랑한 생쥐 인형이에요. 트리 속에 숨어 살았대요.', den: 'A squishy mouse in a Santa hat. Rumour says it lived inside the tree.' },
  pinguin: { de: 'Mini-Pinguin', ko: '목도리 펭귄 인형', en: 'Mini penguin plush', dko: '줄무늬 목도리를 두른 꼬마 펭귄. 추위엔 끄떡없어요.', den: 'A tiny penguin in a striped scarf. Not bothered by the cold at all.' },
  glaskugel: { de: 'Herz-Glaskugel', ko: '하트 유리 오너먼트', en: 'Heart glass bauble', dko: '하트가 그려진 분홍 유리 장식. 트리에서 똑 떨어졌어요.', den: 'A pink glass bauble with a heart. It dropped right off the tree.' },
  nussknacker: { de: 'Nussknacker', ko: '호두까기 인형', en: 'Wooden nutcracker', dko: '에르츠산맥(Erzgebirge)에서 19세기부터 손으로 깎아 만든 전통 목각 인형이에요.', den: 'A hand-turned wooden figure from the Erzgebirge (Ore Mountains), made there since the 19th century.' },
  dommini: { de: 'Dom-Miniatur', ko: '쾰른 대성당 미니어처', en: 'Cathedral miniature', dko: '1248년에 짓기 시작해 1880년에 완공된 쾰른 대성당. 유네스코 세계유산이며 두 첨탑의 높이는 약 157m예요.', den: 'Cologne Cathedral: begun in 1248, completed in 1880, a UNESCO World Heritage Site with twin spires about 157 m tall.' },
  spieluhr: { de: 'Spieluhr', ko: '오르골', en: 'Music box', dko: '«Stille Nacht(고요한 밤)»을 연주해요. 1818년 오스트리아 오베른도르프에서 처음 불린 노래예요. 연주하면 근처 친구도 들을 수 있어요.', den: 'Plays «Stille Nacht», first sung in 1818 in Oberndorf, Austria. Friends nearby can hear it too.' },
  rentier: { de: 'Holz-Rentier', ko: '나무 순록 장식', en: 'Wooden reindeer', dko: '트리에 거는 손으로 깎은 나무 순록 장식이에요.', den: 'A hand-carved wooden reindeer to hang on the tree.' },
  schneekugel: { de: 'Schneekugel', ko: '스노글로브', en: 'Snow globe', dko: '19세기부터 사랑받아 온 기념품. 흔들면 눈이 내려요.', den: 'A souvenir loved since the 19th century. Shake it and the snow falls.' },
  kerze: { de: 'Weihnachtskerze', ko: '크리스마스 초', en: 'Christmas candle', dko: '대림절(Advent)에는 화환에 네 개의 초를 꽂고 매주 하나씩 불을 붙여요. 손에 들면 주변이 은은하게 밝아져요.', den: 'During Advent, four candles on a wreath are lit one per week. Hold it and it lights up the snow around you.' },
  herzanhaenger: { de: 'Lebkuchenherz-Anhänger', ko: '생강빵 하트 장식', en: 'Gingerbread ornament', dko: '트리에 거는 작은 하트 장식. 목에 걸 수도 있어요.', den: 'A little heart ornament for the tree, or to wear around your neck.' },
  brooch: { de: 'Engelsflügel-Brosche', ko: '천사 날개 브로치', en: 'Angel wing brooch', dko: '별의 천사가 준 작은 날개 브로치. 코트에 달면 모두에게 보여요.', den: "A little wing brooch from the Star Angel. Pin it to your coat and everyone will see it." },
  antlers: { de: 'Rentier-Haarreif', ko: '순록 머리띠', en: 'Reindeer antlers', dko: 'Sternenschießen에서 700점 이상을 얻으면 받는 머리띠예요.', den: 'Earned by scoring 700+ at Sternenschießen.' },
  koeln: { de: 'Kölner Winterpostkarte', ko: '쾰른 겨울 엽서', en: 'Cologne winter postcard', dko: '눈 내리는 대성당과 마켓 불빛이 그려진 엽서. 메시지를 적어 친구에게 보낼 수 있어요.', den: 'The cathedral in falling snow and the market lights. Write a message and send it to a friend.' },
  angel: { de: 'Engels-Fotorahmen', ko: '천사 사진 프레임', en: 'Angel photo frame', dko: '금빛 별과 하얀 깃털로 꾸민 프레임. 사진 모드에서 쓸 수 있어요.', den: 'Golden stars and white feathers. Use it in photo mode.' },
  wichtel: { de: 'Wichtel-Gutschein', ko: '비밀 선물 쿠폰', en: 'Secret gift voucher', dko: 'Wichteln은 독일식 비밀 선물 교환이에요. 친구에게 이름 없이 선물을 보낼 수 있어요.', den: 'Wichteln is the German secret-gift exchange. Send a friend a present without your name on it.' },
  nordic: { de: 'Norweger-Mütze', ko: '노르딕 털모자', en: 'Nordic knit hat', dko: '빨강·흰색 지그재그 무늬의 따뜻한 털모자. 머리 위에 방울이 달려 있어요.', den: 'A warm red-and-white zigzag knit hat with a pompom.' },
  goldbobble: { de: 'Goldene Bommelmütze', ko: '금빛 방울 모자', en: 'Golden bobble hat', dko: '반짝이는 금빛 실로 뜬 모자와 커다란 방울. 사격장에서 열심히 벌어서 사는 목표로 딱이에요.', den: 'Knitted from shimmering golden yarn, with a huge pompom.' },
  reindeerhat: { de: 'Rentiermütze', ko: '순록 모자', en: 'Reindeer hat', dko: '뿔과 귀, 빨간 코가 달린 순록 모자.', den: 'A knit hat with antlers, ears and a red nose.' },
  fluffmuffs: { de: 'Plüsch-Ohrenwärmer', ko: '폭신 귀마개', en: 'Fluffy earmuffs', dko: '구름처럼 폭신한 하얀 귀마개.', den: 'Cloud-soft white earmuffs.' },
  xmasscarf: { de: 'Weihnachtsschal', ko: '크리스마스 목도리', en: 'Christmas scarf', dko: '빨강·초록·금색 줄무늬 목도리.', den: 'Red, green and gold stripes.' },
  flakescarf: { de: 'Schneeflockenschal', ko: '눈꽃 목도리', en: 'Snowflake scarf', dko: '남색 바탕에 하얀 눈송이 무늬.', den: 'Navy with little white snowflakes.' },
  redmittens: { de: 'Rote Fäustlinge', ko: '빨간 벙어리장갑', en: 'Red mittens', dko: '하얀 하트가 그려진 빨간 장갑.', den: 'Red mittens with white hearts.' },
  goldmittens: { de: 'Goldene Fäustlinge', ko: '금빛 벙어리장갑', en: 'Golden mittens', dko: '별 무늬가 들어간 금빛 장갑.', den: 'Golden mittens with a star.' },
  ribbon: { de: 'Große Schleife', ko: '큰 리본', en: 'Big bow', dko: '머리에 다는 커다란 빨간 리본.', den: 'A big red bow for your head.' },
  sparkle: { de: 'Sternenglanz', ko: '별빛 반짝이', en: 'Star shimmer', dko: '걸을 때마다 주변에 금빛 반짝이가 흩날려요. 모두에게 보여요.', den: 'Golden sparkles drift around you as you walk. Everyone can see them.' },
  schornsteinfeger: { de: 'Schornsteinfeger', ko: '굴뚝청소부', en: 'Chimney sweep', dko: '독일에서 굴뚝청소부를 만나면 행운이 온다고 해요. 새해 행운의 상징이에요.', den: 'Meeting a chimney sweep brings good luck in Germany, a classic New Year charm.' },
  gluecksschwein: { de: 'Glücksschwein', ko: '행운의 돼지', en: 'Lucky pig', dko: '마지판으로 만든 분홍 돼지. 독일에서는 "Schwein gehabt!"(운이 좋았다!)라고 말해요.', den: 'A pink marzipan pig. Germans say "Schwein gehabt!" when they got lucky.' },
  kleeblatt: { de: 'Vierblättriges Kleeblatt', ko: '네잎클로버', en: 'Four-leaf clover', dko: '찾기 어려운 만큼 행운을 가져다준다는 네잎클로버.', den: 'Rare to find, and so a symbol of luck.' },
  spirit: { de: 'Kleiner Engelsgeist', ko: '작은 천사 정령', en: 'Mini angel spirit', dko: '작은 날개를 단 반짝이는 별 친구. 함께 다니게 하면 뒤를 졸졸 따라와요.', den: 'A tiny glowing star with little wings. Bring it along and it floats after you.' },
};
export const MUG_INFO = {
  red: { de: 'Klassische Tasse', ko: '클래식 빨간 머그', en: 'Classic red mug' }, dom: { de: 'Dom-Tasse', ko: '파란 대성당 머그', en: 'Blue cathedral mug' },
  boot: { de: 'Stiefel-Tasse', ko: '산타 장화 머그', en: 'Santa boot mug' }, snowman: { de: 'Schneemann-Tasse', ko: '눈사람 머그', en: 'Snowman mug' },
  reindeer: { de: 'Rentier-Tasse', ko: '순록 머그', en: 'Reindeer mug' }, star: { de: 'Sternen-Tasse', ko: '금빛 별 머그', en: 'Golden star mug' },
  ginger: { de: 'Lebkuchenhaus-Tasse', ko: '생강빵 집 머그', en: 'Gingerbread house mug' }, tree: { de: 'Tannenbaum-Tasse', ko: '크리스마스트리 머그', en: 'Evergreen tree mug' },
  angel: { de: 'Sternenengel-Tasse', ko: '별의 천사 머그 (한정)', en: 'Star Angel mug (exclusive)' },
};
export const PFAND_NOTE = { ko: 'Pfand(보증금): 독일 마켓에서는 따뜻한 음료를 머그컵에 담아 주고 보증금을 받아요. 컵을 돌려주면 돈을 돌려받고, 마음에 들면 기념품으로 가져가요.', en: 'Pfand (deposit): German markets serve warm drinks in real mugs for a small deposit. Return the mug for your money, or keep it as a souvenir.' };
export const MEM_NAMES = { nutcracker: 'Nussknacker', cookie: 'Lebkuchenmann', bell: 'Glocke', teddy: 'Teddybär', mug: 'Tasse', candycane: 'Zuckerstange', reindeer: 'Holz-Rentier', snowglobe: 'Schneekugel', ornament: 'Christbaumkugel', star: 'Stern', pinecone: 'Tannenzapfen', mitten: 'Fäustling' };
export const MEM_TR = {
  ko: { nutcracker: '호두까기 인형', cookie: '생강빵 쿠키', bell: '황금 종', teddy: '곰 인형', mug: '머그컵', candycane: '사탕 지팡이', reindeer: '나무 순록', snowglobe: '스노글로브', ornament: '트리 장식볼', star: '별', pinecone: '솔방울', mitten: '벙어리장갑' },
  en: { nutcracker: 'Nutcracker', cookie: 'Gingerbread cookie', bell: 'Golden bell', teddy: 'Teddy bear', mug: 'Mug', candycane: 'Candy cane', reindeer: 'Wooden reindeer', snowglobe: 'Snow globe', ornament: 'Ornament', star: 'Star', pinecone: 'Pine cone', mitten: 'Mitten' },
};
export const PHRASES = [
  ['Herzlich willkommen!', '어서 오세요!', 'Welcome!'], ['Was darf es sein?', '뭘 드릴까요?', 'What would you like?'],
  ['Guten Appetit!', '맛있게 드세요!', 'Enjoy your meal!'], ['Vielen Dank!', '정말 고마워요!', 'Thank you very much!'],
  ['Zum Wohl!', '건강을 위하여!', 'Cheers!'], ['Frohe Weihnachten!', '메리 크리스마스!', 'Merry Christmas!'], ['Viel Spaß!', '즐거운 시간 보내요!', 'Have fun!'],
  ['Schön warm, gell?', '따뜻하죠?', 'Nice and warm, right?'], ['Willkommen auf dem Kölner Weihnachtsmarkt!', '쾰른 크리스마스 마켓에 온 걸 환영해!', 'Welcome to the Cologne Christmas market!'],
];
export function tr(row) { return LANG === 'ko' ? row[1] : row[2]; }
export function itemName(v) {
  if (!v) return '';
  if (v.k === 'mug') return (MUG_INFO[v.design] || MUG_INFO.red).de;
  if (v.k === 'drink') return ITEMS[v.id].de;
  const key = v.k === 'postcard' ? 'koeln' : v.k === 'frame' ? 'angel' : v.k === 'voucher' ? 'wichtel' : v.k === 'pet' ? 'spirit' : v.id;
  return (ITEMS[key] || {}).de || key;
}
export function itemSub(v) {
  if (!v) return '';
  if (v.k === 'mug') return (MUG_INFO[v.design] || MUG_INFO.red)[LANG];
  const key = v.k === 'postcard' ? 'koeln' : v.k === 'frame' ? 'angel' : v.k === 'voucher' ? 'wichtel' : v.k === 'pet' ? 'spirit' : v.id;
  return (ITEMS[key] || {})[LANG] || '';
}
export function itemDesc(v) {
  if (!v) return '';
  if (v.k === 'mug') return PFAND_NOTE[LANG];
  const key = v.k === 'postcard' ? 'koeln' : v.k === 'frame' ? 'angel' : v.k === 'voucher' ? 'wichtel' : v.k === 'pet' ? 'spirit' : v.id;
  const it = ITEMS[key] || {}; return LANG === 'ko' ? it.dko : it.den;
}
