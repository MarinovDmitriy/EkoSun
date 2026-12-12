/* ===== Гайд по налаштуваннях. d = небезпечний параметр ===== */
const SETTINGS = {
  'deye-hybrid': {
    name: 'Deye гібриди (меню System Setup)',
    src: 'Структура меню — з офіційного мануалу SUN-(3-12)K-SG05LP3-EU-SM2. Пояснення і типові значення — довідкові, завжди звіряйте з даташитом АКБ.',
    groups: [
      { g: 'Battery Setting', ua: 'Налаштування АКБ', items: [
        { p: 'Batt Mode', path: 'System Setup → Battery Setting', ua: 'Тип керування батареєю.', opts: 'Lithium / Use Batt V / Use Batt % / No Batt', val: 'Lithium — для літієвої АКБ з BMS-кабелем', d: true, warn: 'Невірний режим — неправильний заряд і можливе пошкодження АКБ.' },
        { p: 'Batt Capacity', path: 'System Setup → Battery Setting', ua: 'Загальна ємність батарей в А·год.', opts: 'А·год', val: 'Сума ємностей паралельних модулів (2×100 А·год → 200)' },
        { p: 'Max A Charge', path: 'System Setup → Battery Setting', ua: 'Максимальний струм заряду АКБ.', opts: 'А', val: 'Не більше рекомендованого струму на модуль × кількість модулів', d: true, warn: 'Більший струм, ніж дозволяє АКБ, скорочує її ресурс або викликає захист BMS.' },
        { p: 'Max A Discharge', path: 'System Setup → Battery Setting', ua: 'Максимальний струм розряду АКБ.', opts: 'А', val: 'Як і заряд — за даташитом АКБ', d: true },
        { p: 'Shutdown', path: 'System Setup → Battery Setting', ua: 'Рівень заряду, при якому інвертор вимикає живлення від АКБ.', opts: '% або В', val: 'Задається разом із Low Batt і Restart; Shutdown < Low Batt < Restart' },
        { p: 'Low Batt', path: 'System Setup → Battery Setting', ua: 'Рівень, при якому з\'являється попередження про низький заряд.', opts: '% або В', val: 'Трохи вище Shutdown' },
        { p: 'Restart', path: 'System Setup → Battery Setting', ua: 'Рівень, після якого живлення від АКБ знову дозволене.', opts: '% або В', val: 'Вище Low Batt, щоб не було «клацання» вкл/викл' },
        { p: 'Grid Charge', path: 'System Setup → Battery Setting', ua: 'Дозвіл заряджати АКБ від мережі.', opts: 'Вкл / Викл + струм, А', val: 'Взимку зазвичай вкл, влітку — за потребою' },
        { p: 'Gen Charge', path: 'System Setup → Battery Setting', ua: 'Дозвіл заряджати АКБ від генератора.', opts: 'Вкл / Викл + струм, А', val: 'Струм обмежте з урахуванням потужності генератора' },
        { p: 'Float V / Absorption V / Equalization V', path: 'System Setup → Battery Setting', ua: 'Напруги заряду (для свинцевих або режиму за напругою).', opts: 'В', val: 'Тільки за даташитом АКБ; для Lithium з BMS керує BMS', d: true, warn: 'Невірні напруги можуть перезарядити АКБ.' },
        { p: 'Activate Battery', path: 'System Setup → Battery Setting', ua: 'Спроба «розбудити» глибоко розряджену літієву АКБ.', opts: 'Вкл / Викл', val: 'Викл; вмикати лише за потреби' }
      ] },
      { g: 'System Work Mode', ua: 'Режим роботи', items: [
        { p: 'Selling First', path: 'System Setup → System Work Mode', ua: 'Пріоритет — продаж надлишку в мережу.', opts: 'Вкл / Викл', val: 'Для зеленого тарифу / продажу' },
        { p: 'Zero Export To Load', path: 'System Setup → System Work Mode', ua: 'Живити лише навантаження на виході Load, без віддачі в мережу.', opts: 'Вкл / Викл', val: 'Коли все навантаження сидить на Backup' },
        { p: 'Zero Export To CT', path: 'System Setup → System Work Mode', ua: 'Покривати і навантаження до інвертора (за датчиком CT), без віддачі в мережу.', opts: 'Вкл / Викл', val: 'Найчастіший режим: CT на вводі, стрілка від мережі до будинку' },
        { p: 'Solar Sell', path: 'System Setup → System Work Mode', ua: 'Дозволити віддавати надлишок сонця в мережу.', opts: 'Вкл / Викл', val: 'Викл, якщо продаж не оформлений' },
        { p: 'Max Sell Power', path: 'System Setup → System Work Mode', ua: 'Ліміт потужності віддачі в мережу.', opts: 'Вт', val: 'За договором з обленерго' },
        { p: 'Zero-export Power', path: 'System Setup → System Work Mode', ua: 'Невеликий «запас» споживання з мережі, щоб не було віддачі.', opts: 'Вт', val: 'Зазвичай 20–100 Вт' },
        { p: 'Energy Pattern', path: 'System Setup → System Work Mode', ua: 'Куди спершу йде сонце: в АКБ чи на навантаження.', opts: 'Batt First / Load First', val: 'Load First — економія; Batt First — пріоритет резерву' },
        { p: 'Grid Peak Shaving', path: 'System Setup → System Work Mode', ua: 'Обмеження споживання з мережі: решту бере з АКБ.', opts: 'Вкл / Викл + Вт', val: 'Коли ввід слабкий (мала виділена потужність)' },
        { p: 'Time Of Use', path: 'System Setup → System Work Mode', ua: 'До 6 інтервалів на добу: коли заряджати від мережі і до якого рівня тримати АКБ.', opts: 'Час, Grid/Gen charge, потужність, SOC/В', val: 'Зима: SOC тримати високим як резерв; літо: нижчий SOC для самоспоживання' }
      ] },
      { g: 'Grid Setting', ua: 'Мережа', items: [
        { p: 'Grid Mode', path: 'System Setup → Grid Setting', ua: 'Стандарт мережі (набір захисних меж).', opts: 'Список стандартів', val: 'Загальноєвропейський 50 Гц (EN50549 / General Standard)', d: true, warn: 'Неправильний стандарт — часті відключення від мережі (F13, F47/F48).' },
        { p: 'Grid Frequency', path: 'System Setup → Grid Setting', ua: 'Частота мережі.', opts: '50 / 60 Гц', val: '50 Гц', d: true },
        { p: 'Reconnection Time', path: 'System Setup → Grid Setting', ua: 'Затримка повторного підключення до мережі після її появи.', opts: 'с', val: 'Залишити за стандартом; 60 с і більше — м\'якше для мережі' }
      ] },
      { g: 'Gen Port Use', ua: 'Порт GEN', items: [
        { p: 'Generator Input', path: 'System Setup → Gen Port Use', ua: 'Порт GEN приймає генератор.', opts: 'Режим', val: 'Для підключення генератора', d: false },
        { p: 'Rated Power', path: 'System Setup → Gen Port Use', ua: 'Номінальна потужність генератора.', opts: 'Вт', val: 'Реальна тривала потужність генератора, не пікова' },
        { p: 'Smart Load Output', path: 'System Setup → Gen Port Use', ua: 'Порт GEN як керований вихід: вмикає навантаження (бойлер) при надлишку.', opts: 'Пороги ON/OFF по АКБ', val: 'Вмикати при високому SOC, вимикати раніше, ніж АКБ просяде' },
        { p: 'Micro Inv Input', path: 'System Setup → Gen Port Use', ua: 'Порт GEN приймає мережевий (мікро)інвертор — AC-coupling.', opts: 'Пороги', val: 'Для дооснащення існуючої мережевої СЕС' }
      ] },
      { g: 'Advanced Function', ua: 'Додаткові функції', items: [
        { p: 'BMS_Err_Stop', path: 'System Setup → Advanced Function', ua: 'Зупинка при втраті зв\'язку з BMS (дає F58).', opts: 'Вкл / Викл', val: 'Вкл для літієвих АКБ з BMS — безпечніше' },
        { p: 'Parallel (Master/Slave)', path: 'System Setup → Advanced Function', ua: 'Налаштування паралельної роботи: роль і адреса.', opts: 'Master / Slave, адреса', val: 'Один Master, інші Slave з різними адресами', d: true },
        { p: 'CT Ratio', path: 'System Setup → Advanced Function', ua: 'Коефіцієнт трансформатора струму.', opts: 'Число', val: 'За маркуванням CT (наприклад 2000:1)' },
        { p: 'Ex_Meter For CT', path: 'System Setup → Advanced Function', ua: 'Використовувати зовнішній лічильник замість CT.', opts: 'No Meter / CHNT / Eastron', val: 'Якщо встановлено смарт-лічильник' },
        { p: 'Neutral to earth bonding', path: 'System Setup → Advanced Function', ua: 'З\'єднання N і PE в автономному режимі.', opts: 'Вкл / Викл', val: 'Залежить від схеми заземлення — узгодьте з електриком', d: true },
        { p: 'Backup Delay', path: 'System Setup → Advanced Function', ua: 'Затримка перемикання на резерв.', opts: 'мс', val: 'Зазвичай за замовчуванням' },
        { p: 'MPPT Scan', path: 'System Setup → Advanced Function', ua: 'Періодичний пошук глобального максимуму при затіненні.', opts: 'Вкл / Викл', val: 'Вкл, якщо є часткове затінення' }
      ] }
    ],
    recipes: [
      { name: 'LiFePO4 48 В з BMS (CAN)', steps: [
        ['Batt Mode', 'Lithium'], ['Batt Capacity', 'сума ємностей'], ['Max A Charge', 'за даташитом × к-сть модулів'], ['Max A Discharge', 'за даташитом × к-сть модулів'],
        ['BMS_Err_Stop', 'Вкл'], ['Shutdown / Low Batt / Restart', 'по зростанню, напр. 10 / 15 / 25 %'] ],
        note: 'BMS-кабель — у порт BMS інвертора, розпіновка за таблицею сумісності. Після підключення перевірте, що SOC і струм видно на екрані.' },
      { name: 'Без віддачі в мережу (CT на вводі)', steps: [
        ['Zero Export To CT', 'Вкл'], ['Solar Sell', 'Викл'], ['Zero-export Power', '20–100 Вт'], ['CT Ratio', 'за маркуванням CT'] ],
        note: 'Стрілка на CT — від мережі до будинку. Якщо після запуску інвертор «гонить» у мережу — перекиньте CT.' },
      { name: 'Зима: тримати резерв', steps: [
        ['Time Of Use', 'Вкл'], ['Grid Charge', 'Вкл'], ['SOC в інтервалах', 'високий (80–100 %)'], ['Energy Pattern', 'Batt First'] ],
        note: 'Відповідає режиму Back Up з курсу: АКБ завжди заряджена під відключення.' },
      { name: 'Літо: максимум самоспоживання', steps: [
        ['Time Of Use', 'Вкл'], ['SOC вдень / ввечері', 'нижчий (20–30 %)'], ['Energy Pattern', 'Load First'], ['Grid Charge', 'Викл або вночі'] ],
        note: 'Режим Self Use: вдень сонце живить дім і заряджає АКБ, ввечері працює АКБ.' },
      { name: 'Генератор на порт GEN', steps: [
        ['Gen Port Use', 'Generator Input'], ['Rated Power', 'тривала потужність генератора'], ['Gen Charge', 'Вкл, струм з запасом'], ['Gen Force', 'за потребою'] ],
        note: 'Генератор — з AVR і чистою синусоїдою, заземлений. Дайте йому 30–60 с вийти на режим.' }
    ]
  }
};
