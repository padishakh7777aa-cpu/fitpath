/* Видео техники упражнений с YouTube (встраивание официальным плеером, без скачивания и перезаливки).
   Кандидаты найдены поиском; reviewed:false означает «тренер ещё не проверил технику». Проверить доступность: node tools/check_videos.js.
   Чтобы убрать или заменить ролик, поправь id или удали строку: у упражнения останется анимация. */
const EXV={
 squat:{id:'we7ea0tkuR8',title:"КАК ПРИСЕДАТЬ СО ШТАНГОЙ  | ПОДРОБНЫЙ ГАЙД",author:"Тимур Полещук",reviewed:false},
 lunge:{id:'KaovFFQZvwQ',title:"ВЫПАДЫ. Правильная техника выполнения.| Михаил Смалько",author:"Михаил Смалько",reviewed:false},
 pushup:{id:'PiG-gkXvIV8',title:"ОТЖИМАНИЯ ОТ ПОЛА. Правильна техника. | Михаил Смалько",author:"Михаил Смалько",reviewed:false},
 plank:{id:'DIaIHio1r_k',title:"ПЛАНКА От А до Я — Делай ПРАВИЛЬНО",author:"Максим Шутко",reviewed:false},
 deadlift:{id:'ofe8YeSF4F0',title:"ТЕХНИКА СТАНОВОЙ ТЯГИ | КАК ТЯНУТЬ В КЛАССИКЕ",author:"Тимур Полещук",reviewed:false},
 bench:{id:'nWo_m0REGMA',title:"ЖИМ ШТАНГИ ЛЁЖА. Правильная техника. | Михаил Смалько",author:"Михаил Смалько",reviewed:false},
 ohp:{id:'rLTulc8Gbe8',title:"ЖИМ ШТАНГИ СТОЯ/АРМЕЙСКИЙ ЖИМ. Правильная техника. | Михаил Смалько",author:"Михаил Смалько",reviewed:false},
 pullup:{id:'0b4hpICB5iE',title:"ПОДТЯГИВАНИЯ. Правильная техника. |  Михаил Смалько",author:"Михаил Смалько",reviewed:false},
 bridge:{id:'is88r3jC8-w',title:"Как правильно делать ЯГОДИЧНЫЙ МОСТИК. Исправляем ошибки",author:"FitnessoManiya",reviewed:false},
 row:{id:'wGZG4oJVmsU',title:"ТЯГА ШТАНГИ К ПОЯСУ В НАКЛОНЕ. Правильная техника выполнения. | Михаил Смалько",author:"Михаил Смалько",reviewed:false},
 rdl:{id:'bnuDUDfaUOM',title:"РУМЫНСКАЯ ТЯГА СО ШТАНГОЙ. Правильная техника. | Михаил Смалько",author:"Михаил Смалько",reviewed:false},
 curl:{id:'MTEtGEHwUNQ',title:"ПОДЪЕМ ШТАНГИ НА БИЦЕПС СТОЯ. Правильная техника. | Михаил Смалько",author:"Михаил Смалько",reviewed:false},
 calf:{id:'cpehLvL0BRU',title:"Подъем на носки стоя",author:"Viktoria Monchenko",reviewed:false},
 dips:{id:'St9izqb4UW8',title:"ОТЖИМАНИЯ НА БРУСЬЯХ. Правильная техника. | Михаил Смалько",author:"Михаил Смалько",reviewed:false},
 pulldown:{id:'owvUwhgRgnU',title:"Тяга верхнего блока. Техника выполнения",author:"Олександр Попенко",reviewed:false},
 hipthrust:{id:'I9ci49hd9zI',title:"Хиптраст со штангой (Barbell Hip Thrust)",author:"PHYSICAL TRAINING",reviewed:false},
 pushdown:{id:'1WBglMPCRRE',title:"Разгибание рук на верхнем блоке - Техника.",author:"Кузница Спорта",reviewed:false},
 incline:{id:'xRKOvtLwJZE',title:"Жим лежа на наклонной скамье. Техника выполнения",author:"Кузница Спорта",reviewed:false},
 legpress:{id:'yc99T5MwqXM',title:"ЖИМ ПЛАТФОРМЫ. Правильная техника. | Михаил Смалько",author:"Михаил Смалько",reviewed:false},
 lateral:{id:'MjFicf5dkqg',title:"Махи гантелями стоя. Махи гантелями в стороны. Техника выполнения",author:"Олександр Попенко",reviewed:false},
 skull:{id:'NA4eP-L0PRY',title:"Французский жим - Техника выполнения. French press. Трицепс",author:"Кузница Спорта",reviewed:false},
 legext:{id:'90q3AHfoAaw',title:"Разгибание ног в тренажере - Техника. Накачать ноги",author:"Кузница Спорта",reviewed:false},
 legcurl:{id:'IY_s_ZS4ZIY',title:"Сгибание Ног Сидя в Тренажере",author:"Geography Fitness",reviewed:false},
 facepull:{id:'YwZk6pkIq2w',title:"High Face Pull (Высокая тяга к лицу с канатом)",author:"PHYSICAL TRAINING",reviewed:false},
 ohext:{id:'3wRgW4vezgU',title:"Французский жим гантели из-за головы.",author:"Train Hard",reviewed:false}
};
