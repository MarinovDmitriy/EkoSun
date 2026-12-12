/* ===== Базові дані: бренди, серії, моделі ===== */
const DOCS = {
  deye: { name: 'Deye', url: 'https://www.deyeinverter.com/download/product-manual/', app: 'DeyeCloud / Solarman Smart' },
  foxess: { name: 'FoxESS', url: 'https://uk.fox-ess.com/downloads', app: 'FoxCloud 2.0' },
  luxpower: { name: 'LuxPower', url: 'https://luxpowertek.com/?p=8245', app: 'LuxCloud 2.0' },
  huawei: { name: 'Huawei', url: 'https://solar.huawei.com', app: 'FusionSolar' },
  solis: { name: 'Solis', url: 'https://www.solisinverters.com', app: 'SolisCloud' },
  dyness: { name: 'Dyness', url: 'https://www.dyness.com/' },
  canadian: { name: 'Canadian Solar', url: 'https://www.csisolar.com/' },
  pylontech: { name: 'Pylontech', url: 'https://en.pylontech.com.cn', app: '—' },
  longi: { name: 'LONGi', url: 'https://eu.longi.com/support-and-resources/product-datasheets', app: '—' },
  jinko: { name: 'Jinko Solar', url: 'https://www.jinkosolar.com', app: '—' },
  ja: { name: 'JA Solar', url: 'https://www.jasolar.com', app: '—' },
  trina: { name: 'Trina Solar', url: 'https://www.trinasolar.com', app: '—' },
  pvgis: { name: 'PVGIS (генерація)', url: 'https://re.jrc.ec.europa.eu/pvg_tools/en/#PVP', app: '—' }
};

/* Серії: коди помилок і налаштування прив'язані до серії */
const ser = (id, brand, name, codes, settings, ds, man) => ({ id, brand, name, codes: codes || '', settings: settings || '', ds: ds || '', man: man || '' });
const SERIES = [
  /* Deye — гібриди 48 В */
  ser('deye-lp1', 'deye', 'SUN-SG05LP1 (1Ф, 48 В, 3,6–10 кВт)', 'deye-hybrid', 'deye-hybrid',
    'https://www.deyeinverter.com/deyeinverter/2026/09/14/BDatasheetSUN-36-10K-SG05LP1-EU-SM2-P20260911en.pdf',
    'https://www.deyeinverter.com/deyeinverter/2026/12/07/rand/6044/b-manual-sun--3-6-10-k-sg05lp1-eu-sm2-p-20261207-en.pdf'),
  ser('deye-lp1-sg04', 'deye', 'SUN-SG04LP1 (1Ф, 48 В, 3–6 кВт)', 'deye-hybrid', 'deye-hybrid'),
  ser('deye-lp1-sg06', 'deye', 'SUN-SG06LP1 (1Ф, 48 В, 3–12 кВт)', 'deye-hybrid', 'deye-hybrid'),
  ser('deye-lp1-sg02', 'deye', 'SUN-SG02LP1 (1Ф, 48 В, 5–12 кВт)', 'deye-hybrid', 'deye-hybrid'),
  ser('deye-lp1-sg01', 'deye', 'SUN-SG01LP1 (1Ф, 48 В, 7,6–18 кВт)', 'deye-hybrid', 'deye-hybrid'),
  ser('deye-lp1-24v', 'deye', 'SUN-…LP1-24 (1Ф, 24 В)', 'deye-hybrid', 'deye-hybrid'),
  ser('deye-lp3', 'deye', 'SUN-SG04/SG05LP3 (3Ф, 48 В, 3–12 кВт)', 'deye-hybrid', 'deye-hybrid',
    'https://www.deyeinverter.com/deyeinverter/2026/09/14/BDatasheetSUN-3-12K-SG05LP3-EU-SM220260911en.pdf',
    'https://www.deyeinverter.com/deyeinverter/2026/12/02/B-Manual-SUN--3-12-K-SG05LP3-EU-SM2-30240301004732-20261102-en.pdf'),
  ser('deye-lp3-big', 'deye', 'SUN-SG05LP3 (3Ф, 48 В, 14–20 кВт)', 'deye-hybrid', 'deye-hybrid',
    'https://www.deyeinverter.com/deyeinverter/2026/09/14/BDatasheetSUN-14-20K-SG05LP3-EU-SM220260911en.pdf',
    'https://www.deyeinverter.com/deyeinverter/2026/11/25/rand/7192/【b】manual_sun-14-20k-sg05lp3-eu-sm2_20261125_en.pdf'),
  /* Deye — гібриди HV */
  ser('deye-hp3', 'deye', 'SUN-SG01HP3 (3Ф, HV, 5–12 кВт)', 'deye-hybrid', 'deye-hybrid',
    'https://www.deyeinverter.com/deyeinverter/2026/09/12/BDatasheetSUN-5-25K-SG01HP3-EU-AM220260911en.pdf'),
  ser('deye-hp3-big', 'deye', 'SUN-SG01/SG02HP3 (3Ф, HV, 15–50 кВт)', 'deye-hybrid', 'deye-hybrid'),
  ser('deye-hp3-ci', 'deye', 'SUN-SG02HP3 комерційні (3Ф, HV, 60–125 кВт)', 'deye-hybrid', ''),
  /* Deye — автономні та мережеві */
  ser('deye-og', 'deye', 'SUN-OG01/OG03LP1 автономні (1Ф)'),
  ser('deye-grid-1p', 'deye', 'SUN-G мережеві (1Ф)'),
  ser('deye-grid-3p', 'deye', 'SUN-G мережеві (3Ф)'),
  ser('deye-batt-lv', 'deye', 'Акумулятори Deye LV (51,2 В)'),
  ser('deye-batt-hv', 'deye', 'Акумулятори Deye HV'),

  /* FoxESS */
  ser('fox-h1g2', 'foxess', 'H1-G2 (1Ф, HV, 3–6 кВт)'),
  ser('fox-kh', 'foxess', 'KH (1Ф, HV, 7–10,5 кВт)', '', '', '', 'https://www.fox-ess.com/Public/Uploads/uploadfile/files/20260812/ENKHManualV1.0.7.pdf'),
  ser('fox-h3', 'foxess', 'H3 / AC3 (3Ф, HV, 5–12 кВт)'),
  ser('fox-h3-smart', 'foxess', 'H3 Smart / H3-M (3Ф, HV, 5–15 кВт)', '', '', '', 'https://www.fox-ess.com/Public/Uploads/uploadfile/files/20260812/ENH3SmartH3MP3SManualV1.0.4.pdf'),
  ser('fox-h3-pro', 'foxess', 'H3 Pro (3Ф, HV, 15–30 кВт)', '', '', '', 'https://www.fox-ess.com/Public/Uploads/uploadfile/files/20260812/ENH3ProManualV1.0.2.pdf'),
  ser('fox-t-g3', 'foxess', 'T-G3 мережеві (3Ф)'),
  ser('fox-f', 'foxess', 'F мережеві (1Ф)'),
  ser('fox-s-g2', 'foxess', 'S-G2 мережеві (1Ф)'),
  ser('fox-batt', 'foxess', 'Акумулятори FoxESS HV'),

  /* LuxPower */
  ser('lux-gen3', 'luxpower', 'GEN3-LB-EU (1Ф, 48 В, 3–8 кВт)', '', '', 'https://luxpowertek.com/?p=8245'),
  ser('lux-gen2', 'luxpower', 'GEN2-LB-EU (1Ф, 48 В, 3–6 кВт)'),
  ser('lux-gen2-big', 'luxpower', 'GEN2-LB-EU (1Ф, 48 В, 7–12 кВт)'),
  ser('lux-genpro', 'luxpower', 'GEN PRO-LB-EU (1Ф, 48 В, 8–12 кВт)'),
  ser('lux-trip-lb', 'luxpower', 'TriP2-LB-3P (3Ф, 48 В, 5–20 кВт)'),
  ser('lux-trip-hb', 'luxpower', 'TriP2-HB-3P (3Ф, HV, 6–30 кВт)'),
  ser('lux-sna', 'luxpower', 'SNA автономні (1Ф, 48 В)', '', '', '', 'https://luxpowertek.com/wp-content/uploads/2025/10/SNA-3-6K-User-Manual-25.10.22.pdf'),

  /* Huawei */
  ser('huawei-l1', 'huawei', 'SUN2000-KTL-L1 (1Ф, LUNA2000)'),
  ser('huawei-m1', 'huawei', 'SUN2000-KTL-M1 (3Ф, LUNA2000)', '', '', '', 'https://support.huawei.com/enterprise/en/doc/EDOC1100163578/'),
  ser('huawei-m2', 'huawei', 'SUN2000-KTL-M2 мережеві (3Ф)'),
  ser('huawei-luna', 'huawei', 'LUNA2000'),

  /* Solis */
  ser('solis-eh1p', 'solis', 'S6-EH1P …K-L-PLUS (1Ф, 48 В)', 'solis-hybrid', '',
    'https://www.solisinverters.com/dataFile/2c9fafbf8d3b8bd3018d729a063107e7'),
  ser('solis-eh1p-big', 'solis', 'S6-EH1P …K03-NV-YD-L (1Ф, 48 В, 12–18 кВт)', 'solis-hybrid'),
  ser('solis-eh3p-lv', 'solis', 'S6-EH3P …K02-NV-YD-L (3Ф, 48 В)', 'solis-hybrid'),
  ser('solis-eh3p', 'solis', 'S6-EH3P …K-H (3Ф, HV)', 'solis-hybrid'),
  ser('solis-eh3p-ci', 'solis', 'S6-EH3P …K-H комерційні (3Ф, HV)', 'solis-hybrid'),
  ser('solis-gr1p', 'solis', 'S6-GR1P мережеві (1Ф)'),
  ser('solis-gr3p', 'solis', 'S5-GR3P мережеві (3Ф)'),

  ser('pylon-lv', 'pylontech', 'Pylontech US (48 В)')
];
/* прив'язка серій до наборів кодів помилок (data_codes.js) */
SERIES.forEach(s => {
  const id = s.id;
  if (/batt|luna|pylon/.test(id)) return;
  s.codes = /^deye-hp3/.test(id) ? 'deye-hv' : /^deye-grid/.test(id) ? 'deye-grid' : /^deye-/.test(id) ? 'deye-hybrid'
    : /^fox-/.test(id) ? 'fox' : id === 'lux-sna' ? 'lux-sna' : /^lux-/.test(id) ? 'lux-hybrid'
    : /^huawei-/.test(id) ? 'huawei' : /^solis-/.test(id) ? 'solis' : s.codes;
});

/* Моделі: інвертори (і частина АКБ) — з PDF-документації (data_gen.js), решта — нижче. v = перевірено за даташитом */
const BASE_MODELS = [
  ...GEN_MODELS,

  /* ---- Акумулятори ---- */
  { id: 'deye-se-g5_1-pro-b', type: 'bat', brand: 'deye', series: 'deye-batt-lv', model: 'SE-G5.1 Pro-B', v: true, status: 'Продається',
    f: { chem: 'LiFePO4', vnom: 51.2, vrange: '43,2–57,6', ah: 100, kwh: 5.12, usable: 4.61, dod: 90, aRec: 50, aMax: 100, aPeak: '150 (2 хв)',
         comm: 'CAN / RS485', par: 64, mount: 'Стійка / стіна / підлога', tCharge: '0…+55', ip: 'IP20', cycles: 6000, warr: 10, kg: 45 },
    note: 'Основна LV-батарея під Deye. Нижче 0 °C не заряджається — потрібне тепле приміщення або утеплення.' },
  { id: 'deye-se-g5_3', type: 'bat', brand: 'deye', series: 'deye-batt-lv', model: 'SE-G5.3', v: true, status: 'Продається',
    f: { chem: 'LiFePO4', vnom: 51.2, vrange: '43,2–57,6', ah: 104, kwh: 5.32, usable: 4.79, dod: 90, aRec: 50, aMax: 100, comm: 'CAN / RS485', par: 64, warr: 10 },
    note: 'Трохи більша ємність, ніж у G5.1 Pro-B.' },
  { id: 'deye-rw-f10_2', type: 'bat', brand: 'deye', series: 'deye-batt-lv', model: 'RW-F10.2', v: false, status: 'Продається',
    f: { chem: 'LiFePO4', vnom: 51.2, ah: 200, kwh: 10.24, comm: 'CAN / RS485', mount: 'Стіна / підлога' },
    note: 'Настінна 10 кВт·год. Струми і DoD звірте з даташитом.' },
  { id: 'deye-ai-w5_1-b', type: 'bat', brand: 'deye', series: 'deye-batt-lv', model: 'AI-W5.1-B', v: true, status: 'Продається', src: 'Deye AI-W5.1-B Datasheet V2.0',
    f: { chem: 'LiFePO4', vnom: 51.2, vrange: '43,2–57,6', ah: 100, kwh: 5.12, usable: 4.6, dod: 90, aRec: 50, aMax: 100, aPeak: '150 (10 с)',
         comm: 'CAN / RS485', par: 36, mount: 'Стек, стіна / підлога', tCharge: '0…+55', ip: 'IP65', cycles: 6000, warr: 10, kg: 53 },
    note: 'Стекова: до 6 модулів у кластері на PDU, до 6 кластерів у паралель. IP65 після складання стека.' },
  { id: 'deye-bos-g', type: 'bat', brand: 'deye', series: 'deye-batt-hv', model: 'BOS-G Pro (модуль HV)', v: false, status: 'Продається',
    f: { chem: 'LiFePO4', kwh: 5.12, comm: 'CAN', mount: 'Стек' }, note: 'Модулі для високовольтних Deye HP3. Склад стека й напругу звірте з даташитом.' },
  { id: 'pylon-us5000', type: 'bat', brand: 'pylontech', series: 'pylon-lv', model: 'US5000', v: true, status: 'Продається',
    f: { chem: 'LiFePO4', vnom: 48, vrange: '43,5–53,5', ah: 100, kwh: 4.8, usable: 4.56, dod: 95, aRec: 80, aMax: 100, aPeak: '120 (15 хв) / 200 (15 с)',
         comm: 'CAN / RS485', par: 16, mount: 'Стійка', tCharge: '0…+50', ip: 'IP20', kg: 39.7 },
    note: 'Рекомендований і максимальний струм — при температурі комірок 10…40 °C, поза цим діапазоном BMS знижує струм.' },
  { id: 'pylon-us3000c', type: 'bat', brand: 'pylontech', series: 'pylon-lv', model: 'US3000C', v: true, status: 'Продається',
    f: { chem: 'LiFePO4', vnom: 48, kwh: 3.55, usable: 3.37, aRec: 37, comm: 'CAN / RS485', par: 16, mount: 'Стійка', kg: 32 },
    note: 'Молодша модель; не змішуйте в одній групі з US5000 без перевірки сумісності прошивок.' },
  { id: 'huawei-luna2000-5-s0', type: 'bat', brand: 'huawei', series: 'huawei-luna', model: 'LUNA2000-5-S0 (модуль)', v: false, status: 'Продається',
    f: { chem: 'LiFePO4', kwh: 5, dod: 100, comm: 'Фірмова', mount: 'Стек до 3 модулів' }, note: 'Працює тільки з інверторами Huawei.' },


  /* ---- АКБ, додані 2026-12-13 з офіційних даташитів (PDF у EkoSun/_docs_cat) ---- */
  { id: 'deye-rw-m6_1', type: 'bat', brand: 'deye', series: 'deye-batt-lv', model: 'RW-M6.1', v: true, status: 'Продається', src: 'Deye RW-M6.1 Datasheet V1.6',
    f: { chem: 'LiFePO4', vnom: 51.2, vrange: '43,2–57,6', ah: 120, kwh: 6.14, usable: 5.53, dod: 90, aRec: 60, aMax: 100, aPeak: '150 (2 хв)',
         comm: 'CAN / RS485', par: 32, mount: 'Стіна / підлога', tCharge: '0…+55', ip: 'IP65', cycles: 6000, warr: 10, kg: 58 },
    note: 'Настінна, IP65 — можна ставити в неопалюване приміщення (заряд лише від 0 °C).' },
  { id: 'deye-rw-f16', type: 'bat', brand: 'deye', series: 'deye-batt-lv', model: 'RW-F16', v: true, status: 'Продається', src: 'Deye RW-F16 Datasheet',
    f: { chem: 'LiFePO4', vnom: 51.2, vrange: '44,8–57,6', ah: 314, kwh: 16, usable: 14.4, dod: 90, aRec: 160, aMax: 160, aPeak: '300 (10 с)',
         comm: 'CAN / RS485', par: 32, mount: 'Стіна / підлога', tCharge: '0…+55', ip: 'IP20', cycles: 6000, warr: 5, kg: 122 },
    note: 'Велика LV-батарея з автоматом усередині. Гарантія за даташитом — 5 років (у інших Deye — 10). Вага 122 кг — кріплення і підлогу перевірити.' },
  { id: 'dyness-a48100', type: 'bat', brand: 'dyness', series: 'dyness-lv', model: 'A48100', v: true, status: 'Продається', src: 'Dyness A48100 Technical Specifications V1.0-20240112',
    f: { chem: 'LiFePO4', vnom: 48, vrange: '42–54', ah: 100, kwh: 4.8, usable: 4.32, dod: 90, aRec: 50, aMax: 75, aPeak: '100 (15 с)',
         comm: 'CAN / RS485 / RS232', par: 30, mount: 'Стіна / підлога / стійка', tCharge: '0…+55', ip: 'IP20', cycles: 6000, kg: 45 },
    note: 'У даташиті серед сумісних інверторів названо Deye. Протокол BMS — за списком сумісності.' },
  { id: 'dyness-powerbox-f10', type: 'bat', brand: 'dyness', series: 'dyness-lv', model: 'Powerbox F-10.0', v: true, status: 'Продається', src: 'Dyness Powerbox datasheet V1.0-20240112',
    f: { chem: 'LiFePO4', vnom: 48, vrange: '42–54', ah: 200, kwh: 9.6, usable: 9.12, dod: 90, comm: 'CAN / RS485', par: 5,
         mount: 'Підлога (шафа)', tCharge: '0…+55', ip: 'IP65', cycles: 6000, kg: 113 },
    note: 'Шафа з автоматом і BMS. Максимальна вихідна потужність — 4,8 кВт на шафу (≈ 100 А), для більших інверторів — 2 шафи в паралель.' },
  { id: 'pylon-us2000c', type: 'bat', brand: 'pylontech', series: 'pylon-lv', model: 'US2000C', v: true, status: 'Продається', src: 'Pylontech US2000C datasheet (Energy Srl, EN)',
    f: { chem: 'LiFePO4', vnom: 48, vrange: '44,5–53,5', ah: 50, kwh: 2.4, usable: 2.28, dod: 95, aRec: 25, comm: 'CAN / RS485', mount: 'Стійка (2U)',
         tCharge: '0…+50', ip: 'IP20', cycles: 6000, warr: 10, kg: 22.5 },
    note: 'Модуль 2,4 кВт·год. Струм на модуль малий (25 А) — для інвертора 5 кВт потрібно щонайменше 4 модулі.' },
  { id: 'pylon-force-h2', type: 'bat', brand: 'pylontech', series: 'pylon-hv', model: 'Force-H2 (модуль FH9637M)', v: true, status: 'Продається', src: 'Pylontech datasheet PY21FC01-2',
    f: { chem: 'LiFePO4', vnom: 96, vrange: '192–384 (стек 2–4 модулі)', ah: 37, kwh: 3.55, dod: 95, aRec: 18.5, comm: 'CAN / RS485', par: 4,
         mount: 'Стек (послідовно)', tCharge: '0…+50', ip: 'IP55', cycles: 6000 },
    note: 'HV-стек 2–4 модулі (7,1–14,2 кВт·год) з контролером. Лише для високовольтних інверторів.' },
  { id: 'huawei-luna2000-5-e1', type: 'bat', brand: 'huawei', series: 'huawei-luna', model: 'LUNA2000-S1 (модуль 5-E1, 5 кВт·год)', v: true, status: 'Продається', src: 'Huawei LUNA2000-5/7/…/21-S1 Datasheet 01-202509',
    f: { chem: 'LiFePO4', vrange: '350–560 (1Ф) / 600–980 (3Ф)', kwh: 5, usable: 5, dod: 100, comm: 'RS485 / FE / CAN', par: 3,
         mount: 'Підлога / стіна', ip: 'IP66', kg: 68 },
    note: 'Система S1: силовий модуль LUNA2000-10KW-C1 + 1–3 модулі 5-E1 або 7-E1. Заряд/розряд: 1 модуль — 3,5 кВт, 2 — 7 кВт, 3 — 10,5 кВт. Лише з інверторами Huawei (L1, M1, MAP0, MB0, LB0).' },
  { id: 'huawei-luna2000-7-e1', type: 'bat', brand: 'huawei', series: 'huawei-luna', model: 'LUNA2000-S1 (модуль 7-E1, 6,9 кВт·год)', v: true, status: 'Продається', src: 'Huawei LUNA2000-5/7/…/21-S1 Datasheet 01-202509',
    f: { chem: 'LiFePO4', vrange: '350–560 (1Ф) / 600–980 (3Ф)', kwh: 6.9, usable: 6.9, dod: 100, comm: 'RS485 / FE / CAN', par: 3,
         mount: 'Підлога / стіна', ip: 'IP66' },
    note: 'Як 5-E1, але 6,9 кВт·год на модуль. Модулі 5 і 7 можна комбінувати в одній системі.' },

  /* ---- Панелі ---- */
  { id: 'longi-lr7-54hvb-485m', type: 'pv', brand: 'longi', series: '', model: 'Hi-MO X10 LR7-54HVB-485M', v: true, status: 'Продається',
    f: { pmax: 485, voc: 40.40, vmp: 33.40, isc: 15.23, imp: 14.53, eff: 23.8, kVoc: -0.20, kPmax: -0.26, noct: 45, cell: 'HPBC 2.0 (BC)', bifacial: false,
         size: '1800×1134×30', kg: 21.6, vsys: 1500, fuse: 30, warrP: 25, warrW: '30 років' },
    note: 'Back-contact: краще поводиться в частковій тіні, низький коефіцієнт Voc.' },
  { id: 'longi-lr7-54hvb-495m', type: 'pv', brand: 'longi', series: '', model: 'Hi-MO X10 LR7-54HVB-495M', v: true, status: 'Продається',
    f: { pmax: 495, voc: 40.64, vmp: 33.62, isc: 15.43, imp: 14.73, eff: 24.3, kVoc: -0.20, kPmax: -0.26, noct: 45, cell: 'HPBC 2.0 (BC)', bifacial: false,
         size: '1800×1134×30', kg: 21.6, vsys: 1500, fuse: 30, warrP: 25, warrW: '30 років' }, note: '' },
  { id: 'jinko-jkm585n-72hl4-v', type: 'pv', brand: 'jinko', series: '', model: 'Tiger Neo JKM585N-72HL4-V', v: false, status: 'Продається',
    f: { pmax: 585, voc: 51.16, vmp: 42.52, isc: 14.55, imp: 13.76, eff: 22.65, kVoc: -0.25, kPmax: -0.29, cell: 'N-type TOPCon', bifacial: false, vsys: 1500 },
    note: 'Цифри Voc/Vmp/Isc/Imp/ККД — з прикладу даташиту в курсі. Коефіцієнт Voc орієнтовний, звірте з даташитом.' },
  { id: 'jinko-jkm440n-54hl4r-v', type: 'pv', brand: 'jinko', series: '', model: 'Tiger Neo JKM440N-54HL4R-V', v: false, status: 'Продається',
    f: { pmax: 440, voc: 39.38, vmp: 32.81, isc: 13.86, imp: 13.41, eff: 22.02, kVoc: -0.25, cell: 'N-type TOPCon', bifacial: false, size: '1762×1134×30', kg: 22 }, src: 'Jinko Tiger Neo 54HL4R-(V) 425-445W datasheet',
    note: 'Струми, напруги, ККД, розмір і вага — з даташиту. Температурний коефіцієнт Voc у PDF нечитабельний: стоїть типовий для Tiger Neo −0,25 %/°C — звірте з наклейкою панелі.' },
  { id: 'ja-jam54d41-440', type: 'pv', brand: 'ja', series: '', model: 'JAM54D41 440/LB', v: true, status: 'Продається', src: 'JA Solar JAM54D41 430-455 LB Global-EN-20250303A',
    f: { pmax: 440, voc: 38.90, vmp: 32.47, isc: 14.31, imp: 13.55, eff: 22.0, kVoc: -0.25, kPmax: -0.29, cell: 'N-type (Bycium+), 16BB', bifacial: true,
         size: '1762×1134×30', kg: 22, vsys: 1500, warrP: 25, warrW: '30 років, 87,4 %' }, note: 'Двостороння, подвійне скло.' },
  { id: 'trina-neg9r-445', type: 'pv', brand: 'trina', series: '', model: 'Vertex S+ TSM-445NEG9R.28', v: false, status: 'Продається',
    f: { pmax: 445, voc: 52.6, isc: 10.7, eff: 22.3, kVoc: -0.24, cell: 'N-type i-TOPCon', bifacial: false }, note: 'Орієнтовні дані — звірте з даташитом.' },
  /* ---- Панелі, додані 2026-12-13 з офіційних даташитів ---- */
  { id: 'longi-lr5-54hth-435m', type: 'pv', brand: 'longi', series: '', model: 'Hi-MO 6 LR5-54HTH-435M', v: true, status: 'Продається', src: 'LONGi LR5-54HTH 420~440M datasheet 20230926V19',
    f: { pmax: 435, voc: 39.33, vmp: 33.04, isc: 14.22, imp: 13.17, eff: 22.3, kVoc: -0.23, kPmax: -0.29, noct: 45, cell: 'HPBC (BC), моно', bifacial: false,
         size: '1722×1134×30', kg: 20.8, vsys: 1500, fuse: 25, warrP: 15, warrW: '25 років, 88,9 %' }, note: '' },
  { id: 'ja-jam54d41-450', type: 'pv', brand: 'ja', series: '', model: 'JAM54D41 450/LB', v: true, status: 'Продається', src: 'JA Solar JAM54D41 430-455 LB Global-EN-20250303A',
    f: { pmax: 450, voc: 40.30, vmp: 32.99, isc: 14.41, imp: 13.64, eff: 22.5, kVoc: -0.25, kPmax: -0.29, cell: 'N-type (Bycium+), 16BB', bifacial: true,
         size: '1762×1134×30', kg: 22, vsys: 1500, warrP: 25, warrW: '30 років, 87,4 %' }, note: 'Двостороння, подвійне скло.' },
  { id: 'cs-cs61-54tb-440', type: 'pv', brand: 'canadian', series: '', model: 'TOPBiHiKu6 CS6.1-54TB-440', v: true, status: 'Продається', src: 'Canadian Solar CS6.1-54TB 430-460W datasheet v1.2',
    f: { pmax: 440, voc: 38.5, vmp: 32.6, isc: 14.41, imp: 13.52, eff: 21.6, kVoc: -0.25, kPmax: -0.29, noct: 41, cell: 'N-type TOPCon', bifacial: true,
         size: '1800×1134×30', kg: 22.7, vsys: 1500, fuse: 30, warrP: 12, warrW: '30 років' }, note: 'Двостороння, подвійне скло.' },
  { id: 'trina-neg19rc20-640', type: 'pv', brand: 'trina', series: '', model: 'Vertex N TSM-640NEG19RC.20', v: true, status: 'Продається', src: 'Trina TSM-NEG19RC.20 625-650W datasheet TSM_EN_2025_D',
    f: { pmax: 640, voc: 49.30, vmp: 41.06, isc: 16.51, imp: 15.60, eff: 23.7, kVoc: -0.24, kPmax: -0.29, noct: 43, cell: 'N-type i-TOPCon', bifacial: true,
         size: '2382×1134×30', kg: 33.0, vsys: 1500, fuse: 35, warrP: 12, warrW: '30 років, 87,4 %' },
    note: 'Велика панель 2,4 м, 33 кг. Струм 15,6–16,5 А — більше за вхід MPPT багатьох гібридів (13–16 А): звіряйте з карткою інвертора.' }
];

/* Сумісність: серія інвертора × модель АКБ */
const foxQ = (inv, ep, cq) => [
  { inv, bat: 'foxess-ep11', st: 'off', link: 'CAN', note: 'Кількість: ' + ep + ' (Fox Inverter & Battery Configuration Guide).' },
  { inv, bat: 'foxess-cq7-7-02', st: 'off', link: 'CAN', note: 'Склад стека: ' + cq + ' (M — мастер, S — підлеглий модуль).' }
];
const BASE_COMPAT = [
  { inv: 'huawei-l1', bat: 'huawei-luna2000-5-e1', st: 'off', link: 'Фірмова', note: 'LUNA2000-S1 у списку сумісних (datasheet 01-202509).' },
  { inv: 'huawei-m1', bat: 'huawei-luna2000-5-e1', st: 'off', link: 'Фірмова', note: 'LUNA2000-S1 у списку сумісних (datasheet 01-202509).' },
  { inv: 'huawei-l1', bat: 'huawei-luna2000-7-e1', st: 'off', link: 'Фірмова', note: '' },
  { inv: 'huawei-m1', bat: 'huawei-luna2000-7-e1', st: 'off', link: 'Фірмова', note: '' },
  { inv: 'deye-lp1', bat: 'deye-se-g5_1-pro-b', st: 'off', link: 'CAN', note: 'Batt Mode → Lithium; BMS-кабель у порт BMS.' },
  { inv: 'deye-lp3', bat: 'deye-se-g5_1-pro-b', st: 'off', link: 'CAN', note: 'Batt Mode → Lithium.' },
  { inv: 'deye-lp3-big', bat: 'deye-se-g5_1-pro-b', st: 'off', link: 'CAN', note: '' },
  { inv: 'deye-lp1', bat: 'deye-se-g5_3', st: 'off', link: 'CAN', note: '' },
  { inv: 'deye-lp3', bat: 'deye-se-g5_3', st: 'off', link: 'CAN', note: '' },
  { inv: 'deye-lp1', bat: 'pylon-us5000', st: 'off', link: 'CAN', note: 'Є у списках сумісності Deye; уточніть протокол у списку.' },
  { inv: 'deye-lp3', bat: 'pylon-us5000', st: 'off', link: 'CAN', note: '' },
  { inv: 'deye-hp3', bat: 'deye-bos-g', st: 'off', link: 'CAN', note: 'Високовольтний стек.' },
  { inv: 'solis-eh1p', bat: 'pylon-us5000', st: 'off', link: 'CAN', note: '' },
  { inv: 'huawei-m1', bat: 'huawei-luna2000-5-s0', st: 'off', link: 'Фірмовий', note: 'Інші АКБ не підтримуються.' },
  { inv: 'huawei-l1', bat: 'huawei-luna2000-5-s0', st: 'off', link: 'Фірмовий', note: 'Інші АКБ не підтримуються.' },
  ...foxQ('fox-h1g2', '1–4 шт.', '1M+1S … 1M+6S'),
  ...foxQ('fox-kh', '1–4 шт.', '1M+1S … 1M+6S'),
  ...foxQ('fox-h3', '1–4 шт.', '1M+2S … 1M+11S'),
  ...foxQ('fox-h3-smart', '1–4 шт.', '1M+1S … 1M+11S'),
  ...foxQ('fox-h3-pro', '1–8 шт.', '1M+3S … 2M+22S')
];


/* Регіон: Кіровоградщина. Орієнтовна генерація 1 кВт, 35°, південь, втрати 14% */
const REGION = {
  name: 'Кіровоградська обл.', lat: 48.5, tMin: -25, tMaxCell: 70,
  monthly: [45, 62, 100, 125, 145, 145, 152, 142, 112, 82, 45, 33],
  note: 'Орієнтовні значення для центру України. Точні — у PVGIS для конкретної адреси.'
};
const MONTHS = ['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер', 'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру'];
