/* ===== English interface (partial) =====
   Переводятся навигация, главный экран, выбор курса, тренировка с гидом, итоги, «Моя форма», названия упражнений и программ.
   Исследовательские карточки, юридические тексты и длинные пояснения пока остаются на русском: так честнее, чем машинный перевод
   со ссылками на источники. Источники (названия работ) всегда на языке оригинала. */
const LANG_KEY='lang';
const getLang=()=>{try{const v=localStorage.getItem('fp_'+LANG_KEY);if(v)return JSON.parse(v)}catch(e){}
  try{const l=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user&&tg.initDataUnsafe.user.language_code;if(l&&/^en/i.test(l))return 'en'}catch(e){}return 'ru'};
let LANG=getLang();
const EN={
'Давай начнём':'Let\'s get started','Два вопроса — и твоя тренировка готова':'Two questions and your workout is ready','Какая у тебя цель?':'What is your goal?',
'Набрать мышцы':'Build muscle','Похудеть и подтянуться':'Lose fat and tone up','Стать сильнее':'Get stronger',
'Приложение не заменяет врача. При проблемах со здоровьем сначала посоветуйся с врачом.':'This app does not replace a doctor. If you have health problems, see a doctor first.',
'Сегодня':'Today','Питание':'Nutrition','Прогресс':'Progress','Ещё':'More','‹ Назад':'‹ Back','‹ Ещё':'‹ More',
'Какой у тебя опыт?':'What is your experience?','Только начинаю':'Just starting','Не тренировался или давно не ходил':'Never trained or took a long break',
'Тренируюсь больше года':'Training for over a year','Знаю базовые упражнения':'I know the basic exercises','Опытный атлет':'Experienced athlete','Серьёзные веса, свой режим':'Heavy weights, my own routine',
'🥜 Новичок':'🥜 Beginner','🔥 Продвинутый':'🔥 Advanced','👑 Про':'👑 Pro','Новичок':'Beginner','Продвинутый':'Advanced','Про':'Pro',
'нед.':'wk','▶ Начать тренировку':'▶ Start workout','Я покажу, что делать, и подскажу вес. Ничего считать не нужно.':'I will show what to do and suggest the weight. Nothing to calculate.',
'На этой неделе':'This week','План недели выполнен!':'Weekly plan done!','📈 Квест недели':'📈 Weekly quest','🎯 Квест недели':'🎯 Weekly quest','🏗️ Квест недели':'🏗️ Weekly quest','⚖️ Квест недели':'⚖️ Weekly quest','🫀 Квест недели':'🫀 Weekly quest',
'Побей личный рекорд в любом упражнении':'Beat a personal record in any exercise','Подними больше, чем на прошлой неделе':'Lift more than last week','Запиши вес тела дважды':'Log your body weight twice','Сделай два кардио-занятия':'Do two cardio sessions',
'выполнен':'done','🌍 Минимум для здоровья':'🌍 Health minimum','открыть':'open','🏋️ Силовые дни':'🏋️ Strength days','🫀 Активность (мин. умеренной)':'🫀 Activity (moderate min)',
'⏸ Отпуск или болезнь':'⏸ Vacation or illness','Поставь паузу: серия и недели не пострадают.':'Pause: your streak and weeks stay safe.','1 неделя':'1 week','2 недели':'2 weeks','4 недели':'4 weeks',
'ℹ️ О курсе':'ℹ️ About the course','Как растёт нагрузка:':'How the load grows:','Научная основа:':'Scientific basis:','🔁 Другой курс':'🔁 Other course','Другой курс':'Other course',
'Неофициальное приложение в духе легенды бодибилдинга. Не связано с Ронни Коулманом.':'Unofficial app in the spirit of a bodybuilding legend. Not affiliated with Ronnie Coleman.',
'Серия недель подряд':'Weeks in a row',
/* exercises */
'Присед':'Squat','Жим лёжа':'Bench press','Тяга верхнего блока':'Lat pulldown','Махи гантелей в стороны':'Dumbbell lateral raise','Планка':'Plank','Румынская тяга':'Romanian deadlift','Жим стоя':'Overhead press',
'Тяга штанги в наклоне':'Barbell row','Сгибания ног сидя в тренажёре':'Seated leg curl','Подъём штанги на бицепс':'Barbell curl','Жим ногами':'Leg press','Жим на наклонной скамье':'Incline bench press',
'Разгибание рук из-за головы':'Overhead triceps extension','Подъёмы на носки':'Calf raise','Выпады':'Lunges','Отжимания':'Push-ups','Становая тяга':'Deadlift','Подтягивания':'Pull-ups','Ягодичный мостик':'Glute bridge',
'Отжимания на брусьях':'Dips','Хип-траст':'Hip thrust','Разгибания на блоке (трицепс)':'Cable triceps pushdown','Французский жим лёжа':'Lying triceps extension','Разгибания ног в тренажёре':'Leg extension','Тяга к лицу на блоке':'Face pull',
'Квадрицепс, ягодицы, кор':'Quads, glutes, core','Квадрицепс, ягодицы':'Quads, glutes','Грудь, трицепс, передняя дельта, кор':'Chest, triceps, front delts, core','Кор, пресс, плечевой пояс':'Core, abs, shoulder girdle',
'Задняя цепь: ягодицы, бицепс бедра, спина':'Posterior chain: glutes, hamstrings, back','Грудь, трицепс, передняя дельта':'Chest, triceps, front delts','Дельты, трицепс, верх груди, кор':'Delts, triceps, upper chest, core',
'Широчайшие, бицепс, середина спины':'Lats, biceps, mid back','Ягодицы, бицепс бедра':'Glutes, hamstrings','Широчайшие, середина спины, бицепс':'Lats, mid back, biceps','Бицепс бедра, ягодицы, разгибатели спины':'Hamstrings, glutes, spinal erectors',
'Бицепс, брахиалис, предплечья':'Biceps, brachialis, forearms','Икроножные, камбаловидная':'Calves, soleus','Нижняя грудь, трицепс, передняя дельта':'Lower chest, triceps, front delts','Широчайшие, круглые, бицепс':'Lats, teres, biceps',
'Ягодичные, бицепс бедра':'Glutes, hamstrings','Трицепс':'Triceps','Верх груди, передняя дельта, трицепс':'Upper chest, front delts, triceps','Средняя дельта (плечи)':'Side delts (shoulders)','Трицепс (длинная головка)':'Triceps (long head)',
'Квадрицепс':'Quads','Бицепс бедра':'Hamstrings','Задние дельты, верх спины, вращатели плеча':'Rear delts, upper back, rotator cuff',
/* program names */
'Всё тело 3×':'Full body 3×','Лучший старт: простая и проверенная схема':'Best start: simple and proven','Верх/Низ 4×':'Upper/Lower 4×','Больше объёма, когда база освоена':'More volume once the basics are learned',
'Всё тело 3× — минимум времени':'Full body 3× — minimal time','Три сессии в неделю, хороший результат':'Three sessions a week, good results','Верх/Низ 4× — сила и объём':'Upper/Lower 4× — strength and volume',
'Лучший баланс времени и результата':'Best balance of time and results','Push/Pull/Legs 6×':'Push/Pull/Legs 6×','Максимум времени в зале, частота 2×':'Most time in the gym, 2× frequency',
'Верх/Низ + акцент 5×':'Upper/Lower + focus 5×','4 основных дня и 1 день под слабое место':'4 main days and 1 day for a weak point','Сила: приседание, жим, тяга 4×':'Strength: squat, bench, deadlift 4×',
'Рост максимальной силы с волновой нагрузкой':'Max strength with wave loading','Поддержание: 2 тренировки в неделю':'Maintenance: 2 workouts a week','Когда времени мало: сохранить форму':'When time is short: keep your fitness',
'Особые случаи':'Special cases','Дом без инвентаря, возвращение после перерыва, спина, возраст 40+.':'Home without equipment, returning after a break, back issues, age 40+.',
'Дома без инвентаря 3×':'Home, no equipment 3×','Дома без инвентаря':'Home, no equipment','Только вес тела':'Bodyweight only','Возвращение после перерыва 4 недели':'Return after a break (4 weeks)','После перерыва':'After a break',
'Мягкий вход, потом обычный план':'Gentle start, then the regular plan','Щадящая для спины 3×':'Back-friendly 3×','Спина беспокоит':'Back concerns','Без тяжёлой тяги, спина с опорой':'No heavy pulls, back supported',
'Сила и баланс 40+':'Strength and balance 40+','Возраст 40+':'Age 40+','Сила умеренно, спокойный темп':'Moderate strength, calm pace','Курсы других уровней':'Courses for other levels','сейчас':'current',
'Женщинам':'For women','Отдельной программы не нужно: в метаанализе (Roberts 2020) относительный рост мышц и силы ног у женщин и мужчин был сходным. Фаза менструального цикла, по обзору 2023 года, не влияла на силу и результат тренировок. Выбирай любой курс по своему уровню и цели.':'No separate program is needed: in a meta-analysis (Roberts 2020) relative gains in muscle and leg strength were similar in women and men. According to a 2023 review, the menstrual cycle phase did not affect strength or training results. Pick any course for your level and goal.',
/* more menu */
'Моя форма':'My fitness','Кардио, тесты, минимум для здоровья':'Cardio, tests, health minimum','Техника упражнений':'Exercise technique','3D-показ каждого упражнения':'3D demo of every exercise','Сколько есть и что':'How much and what to eat',
'Спортпит':'Sports nutrition','Что работает, а что нет':'What works and what does not','Восстановление и сон':'Recovery and sleep','Режим дня, готовность':'Daily routine, readiness','Как растут мышцы':'How muscles grow','Простыми словами и подробно':'In plain words and in detail',
'Инструменты':'Tools','Калькуляторы, таймер':'Calculators, timer','Здоровье':'Health','Анализы и безопасность':'Tests and safety','Сменить цель или опыт':'Change goal or experience','Подобрать курс заново':'Pick a course again',
'О приложении':'About','Версия, данные, условия':'Version, data, terms','Бросить вызов другу':'Challenge a friend','Сравни свою неделю с его':'Compare your week with theirs','Пригласить друга':'Invite a friend','Вместе тренироваться веселее':'Training together is more fun',
'Свободная тренировка':'Free workout','Записать подходы самому':'Log sets yourself',
/* fitness */
'Приложение развивает силу, мышцы, выносливость и баланс, а не только вес на штанге.':'The app develops strength, muscle, endurance and balance, not just the weight on the bar.','🌍 Минимум для здоровья на этой неделе':'🌍 Health minimum this week',
'По рекомендациям ВОЗ. Интенсивные минуты идут за двойные.':'Per WHO guidelines. Vigorous minutes count double.','Кардио':'Cardio','Быстрая ходьба':'Brisk walk','20 минут умеренно: дыхание учащённое, но можешь говорить фразами':'20 minutes moderate: breathing faster, but you can speak in phrases',
'Ровное кардио':'Steady cardio','30 минут в разговорном темпе':'30 minutes at a conversational pace','Интервалы 4×3':'Intervals 4×3','4 раза по 3 минуты тяжело, между ними 2 минуты легко':'4 rounds of 3 minutes hard, 2 minutes easy between',
'Записать вручную':'Log manually','Уже позанимался? Добавь одним нажатием.':'Already trained? Add with one tap.','15 мин умеренно':'15 min moderate','30 мин умеренно':'30 min moderate','45 мин умеренно':'45 min moderate','15 мин тяжело':'15 min hard','30 мин тяжело':'30 min hard',
'Тесты формы':'Fitness tests','Повторяй раз в 4 недели. Нормативов по возрасту здесь нет, так что сравнивай себя с собой.':'Repeat every 4 weeks. There are no age norms here, so compare yourself with yourself.',
'💪 Отжимания подряд':'💪 Push-ups in a row','🪑 Вставания со стула за 30 секунд':'🪑 Chair stands in 30 seconds','🧱 Планка':'🧱 Plank','🦩 Стойка на одной ноге':'🦩 One-leg stand','Пока нет записей.':'No records yet.','▶ Старт':'▶ Start','■ Стоп':'■ Stop','Записать':'Save',
'Что и как тренируется':'What trains what','Что показывают исследования':'What research shows','Как использовать':'How to use','Ограничения':'Limitations','Источники':'Sources','Сильные данные':'Strong evidence','Умеренные данные':'Moderate evidence','Данные расходятся':'Mixed evidence','Мнение экспертов':'Expert opinion',
'Если при нагрузке появляется боль в груди, головокружение или одышка, остановись и обратись к врачу.':'If chest pain, dizziness or shortness of breath appears, stop and see a doctor.',
'🧾 Разбор недели':'🧾 Weekly review','Что сделать:':'What to do:','📅 Итоги недели':'📅 Week summary','тренировок':'workouts','тоннаж':'tonnage','рекордов':'records',
/* progress */
'⚖️ Вес тела':'⚖️ Body weight','💪 Сила по упражнению (расчётный 1ПМ)':'💪 Strength by exercise (estimated 1RM)','📊 Недельный тоннаж':'📊 Weekly tonnage','🧬 Уровни мышц':'🧬 Muscle levels','🏆 Достижения':'🏆 Achievements',
'Растут от записанных подходов. Уровень не зависит от веса, только от регулярной работы.':'They grow from logged sets. Level does not depend on weight, only on consistent work.','🫁 Грудь':'🫁 Chest','🧗 Спина':'🧗 Back','🏔️ Плечи':'🏔️ Shoulders','💪 Руки':'💪 Arms','🦵 Ноги':'🦵 Legs','🍑 Ягодицы':'🍑 Glutes','🧱 Пресс':'🧱 Abs',
'Первый шаг':'First step','Заверши первую тренировку':'Finish your first workout','Втягиваюсь':'Getting into it','5 тренировок':'5 workouts','Режим зверя':'Beast mode','25 тренировок':'25 workouts','Легенда зала':'Gym legend','100 тренировок':'100 workouts',
'Три дня подряд':'Three days in a row','Серия 3 дня':'3-day streak','Неделя без пропусков':'A week without misses','Серия 7 дней':'7-day streak','10 тонн':'10 tonnes','Суммарный тоннаж 10 т':'Total tonnage 10 t','100 тонн':'100 tonnes','Суммарный тоннаж 100 т':'Total tonnage 100 t',
'Новый рекорд':'New record','Улучши расчётный 1ПМ':'Improve your estimated 1RM','Рекордсмен':'Record holder','10 личных рекордов':'10 personal records','Сотка в жиме':'Bench 100','Жим лёжа от 100 кг':'Bench press from 100 kg',
'Присед 140':'Squat 140','Присед от 140 кг':'Squat from 140 kg','Становая 180':'Deadlift 180','Становая от 180 кг':'Deadlift from 180 kg','Месяц стабильности':'Month of consistency','4 недели подряд':'4 weeks in a row','Три месяца':'Three months','12 недель подряд':'12 weeks in a row',
'Мастер квестов':'Quest master','Выполни 3 квеста недели':'Complete 3 weekly quests','Контроль веса':'Weight control','7 записей веса тела':'7 body weight entries',
/* guide & summary */
'Обзор тренировки':'Workout overview','Перед первой тренировкой':'Before your first workout','Сделай короткую разминку 5 минут.':'Do a short 5-minute warm-up.','Выбирай вес, с которым техника остаётся чистой.':'Choose a weight that keeps your technique clean.',
'При боли в суставе, головокружении или боли в груди остановись.':'Stop if you feel joint pain, dizziness or chest pain.','▶ Погнали!':'▶ Let\'s go!','Просто делай то, что показываю. Вес и отдых я подскажу.':'Just do what I show. I will suggest the weight and rest.','✕ Выйти':'✕ Exit',
'подберём':'we\'ll suggest','вес тела':'bodyweight','Разминка':'Warm-up','Новый личный рекорд':'New personal record','В следующий раз':'Next time','📤 Поделиться':'📤 Share','Готово':'Done','подходов':'sets','минут':'minutes','Новые достижения':'New achievements',
'🏆 Новые достижения':'🏆 New achievements','Lightweight, baby!':'Lightweight, baby!','Как делать':'How to do it','Частые ошибки':'Common mistakes','Темп:':'Tempo:','Подробнее: ошибки, рычаги, травмы':'More: mistakes, levers, injuries','Дневник':'Log','Записать подход':'Log a set',
'Сбоку':'Side','Спереди':'Front','⟳ Вращать':'⟳ Rotate','⏸ Пауза':'⏸ Pause','🐢 Медленно':'🐢 Slow','☝ покрути пальцем':'☝ drag to rotate','Техника в 3D':'3D technique','Крути атлета пальцем, смотри движение со всех сторон. Подсвечиваются работающие мышцы.':'Rotate the athlete with your finger and view the movement from all sides. Working muscles are highlighted.',
'Ноги':'Legs','Ягодицы':'Glutes','Пресс':'Abs','Спина':'Back','Грудь':'Chest','Плечи':'Shoulders','Руки':'Arms',
/* nutrition */
'Твоя норма на день · набор массы':'Your daily target · muscle gain','Твоя норма на день · похудение':'Your daily target · fat loss','Твоя норма на день · поддержание формы':'Your daily target · maintenance','белки':'protein','жиры':'fat','углеводы':'carbs','Что съесть сегодня':'What to eat today','🔀 Другое':'🔀 Shuffle',
'Завтрак':'Breakfast','Обед':'Lunch','Перекус':'Snack','Перекус / до тренировки':'Snack / pre-workout','Ужин':'Dinner','🛒 Меню на неделю и список покупок':'🛒 Weekly menu and shopping list','Без мяса и рыбы':'No meat or fish','Список покупок на 7 дней':'7-day shopping list','Овощи и зелень добавь по вкусу.':'Add vegetables and greens to taste.',
'Меню по дням':'Menu by day','Пн':'Mon','Вт':'Tue','Ср':'Wed','Чт':'Thu','Пт':'Fri','Сб':'Sat','Вс':'Sun','Просто о питании':'Nutrition made simple','Спортпит для тебя':'Sports nutrition for you','Креатин':'Creatine','Протеин':'Protein','⚙️ Уточнить расчёт':'⚙️ Refine the calculation','Цель':'Goal','Набор массы':'Muscle gain','Похудение':'Fat loss','Форма':'Maintenance',
'Вес указан в сыром или сухом виде. Добавляй овощи без ограничений.':'Weights are raw or dry. Add vegetables freely.','Возраст':'Age','Вес, кг':'Weight, kg','Рост, см':'Height, cm','Сколько тренируешься':'How much you train',
/* about */
'Данные':'Data','Здоровье и безопасность':'Health and safety','Конфиденциальность':'Privacy','Документы':'Documents','Политика конфиденциальности':'Privacy policy','Твои данные':'Your data','📋 Скопировать данные':'📋 Copy data','⬇️ Журнал подходов (CSV)':'⬇️ Set log (CSV)','⬇️ Кардио (CSV)':'⬇️ Cardio (CSV)','⬆️ Импорт данных':'⬆️ Import data','Импортировать':'Import','🗑 Удалить все данные':'🗑 Delete all data',
'Тренировки с гидом, 3D-техника, питание и прогресс в Telegram.':'Guided workouts, 3D technique, nutrition and progress in Telegram.','Зачем в приложении игровые элементы':'Why the app has game elements',
/* foods */
'яйца (цельные)':'eggs (whole)','овсянка (сухая)':'oats (dry)','индейка филе (сырое)':'turkey fillet (raw)','рис (сухой)':'rice (dry)','арахисовая паста':'peanut butter','говядина постная (сырая)':'lean beef (raw)','картофель (сырой)':'potatoes (raw)','миндаль':'almonds','треска / тунец (сырая)':'cod / tuna (raw)',
'макароны тв. сортов (сухие)':'durum pasta (dry)','авокадо':'avocado','творог 5%':'cottage cheese 5%','греческий йогурт':'Greek yogurt','куриная грудка (сырая)':'chicken breast (raw)','гречка (сухая)':'buckwheat (dry)','оливковое масло':'olive oil','тофу':'tofu','чечевица (сухая)':'lentils (dry)','нут (сухой)':'chickpeas (dry)',
'Пей воду весь день':'Drink water all day'
};
const FOCUS_EN={'Ноги, жим, тяга':'Legs, press, pull','Тяга, плечи, ноги':'Pull, shoulders, legs','Всё тело':'Whole body','Ноги и жим':'Legs and press','Ноги и ягодицы':'Legs and glutes','Тяга и плечи':'Pull and shoulders','Жим и тяга тяжелее':'Heavier press and pull','Квадрицепс и ягодицы':'Quads and glutes','Объём':'Volume','Задняя цепь и ноги':'Posterior chain and legs'};
const FOODS_EN=Object.fromEntries(Object.entries(EN).filter(([k])=>/\(|%|тофу|миндаль|авокадо|йогурт|паста|масло/.test(k)));
function plEn(n,s,p){return n==1?s:p}
const PAT=[
 [/^(Доброй ночи|Доброе утро|Добрый день|Добрый вечер)(?:, (.+))?!$/,(m,g,n)=>({'Доброй ночи':'Good night','Доброе утро':'Good morning','Добрый день':'Good afternoon','Добрый вечер':'Good evening'}[g])+(n?', '+n:'')+'!'],
 [/^Ещё (\d+) (?:тренировк\S+)$/,(m,n)=>`${n} more ${plEn(n,'workout','workouts')}`],
 [/^из (\d+)$/,(m,n)=>`of ${n}`],[/^(\d+) из (\d+)$/,(m,a,b)=>`${a} of ${b}`],
 [/^(\d+) упражн\S+ · около (\d+) минут$/,(m,a,b)=>`${a} exercises · about ${b} min`],
 [/^Выполни (\d+) \S+, чтобы начать серию\.$/,(m,n)=>`Do ${n} ${plEn(n,'workout','workouts')} to start a streak.`],
 [/^Серия: (\d+) \S+ подряд\.( ❄ Один пропуск прощён\.)?$/,(m,n,f)=>`Streak: ${n} ${plEn(n,'week','weeks')} in a row.`+(f?' ❄ One miss forgiven.':'')],
 [/^📋 Весь курс «(.+)»$/,(m,n)=>`📋 Full course "${tr(n)}"`],
 [/^· (.+)$/,(m,f)=>'· '+(FOCUS_EN[f]||f)],
 [/^Тренировка ([A-C])$/,(m,l)=>`Workout ${l}`],[/^День ([A-C])$/,(m,l)=>`Day ${l}`],[/^Тренировка (\d)$/,(m,l)=>`Workout ${l}`],
 [/^(\d+) дн\/нед · (\d+) нед$/,(m,a,b)=>`${a} days/wk · ${b} wks`],
 [/^Курсы для твоего уровня: (.+)\.$/,(m,l)=>`Courses for your level: ${tr(l)}.`],
 [/^(\d+) ккал$/,(m,n)=>`${n} kcal`],[/^(\d+) г$/,(m,n)=>`${n} g`],[/^Вода: около ([\d.,]+) л в день$/,(m,n)=>`Water: about ${n} L a day`],
 [/^• (\d+) г (.+)$/,(m,g,f)=>`• ${g} g ${FOODS_EN[f]||f}`],[/^(.+):$/,(m,f)=>FOODS_EN[f]?FOODS_EN[f]+':':m],
 [/^([\d.,]+) кг$/,(m,n)=>`${n} kg`],[/^([\d.,]+) т$/,(m,n)=>`${n} t`],[/^(\d+) мин$/,(m,n)=>`${n} min`],[/^(\d+) с$/,(m,n)=>`${n} s`],
 [/^Ур\. (\d+)$/,(m,n)=>`Lv. ${n}`],[/^Повтор (\d+)$/,(m,n)=>`Rep ${n}`],
 [/^(\d+) подход\S* по (.+)$/,(m,n,r)=>`${n} sets of ${r.replace(/ сек/,' sec')}`],
 [/^(\d+) мин\. · (.+)$/,(m,a,b)=>`${a} min · ${b}`],
 [/^Подход (\d+)\/(\d+)$/,(m,a,b)=>`Set ${a}/${b}`],
 [/^(.+) выполнена$/,(m,n)=>`${tr(n)} completed`],
 [/^📅 Тренировок: (\d+) из (\d+) по плану\.$/,(m,a,b)=>`📅 Workouts: ${a} of ${b} per plan.`],
 [/^🫀 Активность: (\d+) из (\d+) минут \(минимум ВОЗ\)\.$/,(m,a,b)=>`🫀 Activity: ${a} of ${b} minutes (WHO minimum).`],
 [/^· версия (.+)$/,(m,v)=>`· version ${v}`],
 [/^Подобрано под твои (\d+) ккал и (\d+) г белка\./,(m,a,b)=>`Matched to your ${a} kcal and ${b} g protein. Weights are raw or dry. Nutrition values come from reference tables and are rounded: a guide, not an exact calculation.`],
 [/^(\d+) мин (умеренно|тяжело)$/,(m,n,k)=>`${n} min ${k==='тяжело'?'hard':'moderate'}`],
 [/^Пауза до (.+)$/,(m,d)=>`Paused until ${d}`],[/^⏸ Пауза до (.+)$/,(m,d)=>`⏸ Paused until ${d}`],
 [/^Курс «(.+)»$/,(m,n)=>`Course "${tr(n)}"`],
 [/^В следующий раз$/,()=>'Next time'],[/^(.+) → \+([\d,]+) кг$/,(m,e,k)=>`${tr(e)} → +${k.replace(',','.')} kg`]
];
const EN2={};Object.keys(EN).forEach(k=>{const k2=k.replace(/^[^\p{L}\p{N}«"(]+/u,'');if(k2&&!(k2 in EN2))EN2[k2]=EN[k].replace(/^[^\p{L}\p{N}«"(]+/u,'')});
function tr(s){
  if(LANG!=='en'||!s)return s;
  const t=s.replace(/\s+/g,' ').trim();if(!t)return s;
  let r=EN[t];if(r==null)r=EN2[t.replace(/^[^\p{L}\p{N}«"(]+/u,'')];if(r==null){for(const [re,f] of PAT){const m=t.match(re);if(m){r=f(...m);break}}}
  return r==null?s:s.replace(t,r);
}
function i18nNode(root){
  if(LANG!=='en'||!root)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const list=[];while(n=w.nextNode())list.push(n);
  list.forEach(n=>{const v=n.nodeValue;if(!/[А-Яа-я]/.test(v))return;const r=tr(v);if(r!==v)n.nodeValue=r});
  (root.querySelectorAll?root.querySelectorAll('[aria-label],[placeholder],[title]'):[]).forEach(e=>['aria-label','placeholder','title'].forEach(a=>{const v=e.getAttribute(a);if(v&&/[А-Яа-я]/.test(v)){const r=tr(v);if(r!==v)e.setAttribute(a,r)}}));
}
function setLang(l){LANG=l;try{localStorage.setItem('fp_'+LANG_KEY,JSON.stringify(l))}catch(e){}try{csSave(LANG_KEY,l)}catch(e){}document.documentElement.lang=l;render()}
function langSwitch(){return `<div class="card"><b>Language / Язык</b><div class="seg" id="langseg" style="margin-top:8px"><button data-l="ru" class="${LANG==='ru'?'on':''}">Русский</button><button data-l="en" class="${LANG==='en'?'on':''}">English (partial)</button></div></div>`}
function enBanner(){return LANG==='en'&&!store.get('enbn',false)?`<div class="card" id="enbn"><b>English version is partial.</b><div class="hint">Menus, workouts, nutrition and the fitness section are translated. Research cards, legal text and long explanations are still in Russian. Source titles stay in their original language.</div><button class="btn ghost small" id="enbnx">OK</button></div>`:''}
(function(){
  document.documentElement.lang=LANG;
  const start=()=>{
    const root=document.body;if(!root)return;
    let busy=false;const run=n=>{if(busy)return;busy=true;try{i18nNode(n)}finally{busy=false}};
    new MutationObserver(ms=>{if(LANG!=='en'||busy)return;ms.forEach(m=>{m.addedNodes.forEach(n=>{if(n.nodeType===1)run(n);else if(n.nodeType===3&&n.parentNode)run(n.parentNode)});if(m.type==='characterData'&&m.target.parentNode)run(m.target.parentNode)})}).observe(root,{childList:true,subtree:true,characterData:true});
    run(root);
  };
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
