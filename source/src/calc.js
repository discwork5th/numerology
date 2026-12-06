// Логика расчётов перенесена из NumerologyApp.jsx без изменений в формулах.

export const letterToNumber = {
  А:1,Б:2,В:3,Г:4,Д:5,Е:6,Ё:7,Ж:8,З:9,
  И:1,Й:2,К:3,Л:4,М:5,Н:6,О:7,П:8,Р:9,
  С:1,Т:2,У:3,Ф:4,Х:5,Ц:6,Ч:7,Ш:8,Щ:9,
  Ъ:1,Ы:2,Ь:3,Э:4,Ю:5,Я:6
};

export function reduceToSingle(num, keepMaster = true) {
  if (keepMaster && (num === 11 || num === 22 || num === 33)) return num;
  while (num > 9) {
    num = String(num).split("").reduce((s, d) => s + parseInt(d), 0);
    if (keepMaster && (num === 11 || num === 22 || num === 33)) return num;
  }
  return num;
}

export function calcTextCode(text) {
  const upper = text.toUpperCase().replace(/[^А-ЯЁ]/g, "");
  let sum = 0, details = [];
  for (const ch of upper) {
    const v = letterToNumber[ch] || 0;
    sum += v;
    details.push(`${ch}(${v})`);
  }
  return { sum, finalCode: reduceToSingle(sum), details: details.join(" + ") };
}

export function calcMillionaire(form) {
  const s = calcTextCode(form.surname);
  const n = calcTextCode(form.name);
  const p = form.patronymic ? calcTextCode(form.patronymic) : { sum: 0, finalCode: 0, details: "" };
  const dayCode = reduceToSingle(parseInt(form.day));
  const monthCode = reduceToSingle(parseInt(form.month));
  const yearSum = String(form.year).split("").reduce((s, d) => s + parseInt(d), 0);
  const yearCode = reduceToSingle(yearSum);
  const destinyCode = reduceToSingle(s.finalCode + n.finalCode + p.finalCode);
  const lifePathCode = reduceToSingle(dayCode + monthCode + yearCode);
  const leftRootCode = reduceToSingle(n.finalCode + p.finalCode);
  const rightRootCode = reduceToSingle(s.finalCode + destinyCode);
  const heartCode = reduceToSingle(dayCode + monthCode);
  const soulCode = reduceToSingle(yearCode + lifePathCode);
  const step1 = n.finalCode + dayCode;
  const step2 = step1 * s.finalCode;
  let actCode = step2;
  while (actCode > 9) actCode = String(actCode).split("").reduce((s, d) => s + parseInt(d), 0);
  return { s, n, p, dayCode, monthCode, yearCode, destinyCode, lifePathCode, leftRootCode, rightRootCode, heartCode, soulCode, activationCode: actCode, step1, step2 };
}

// Вычёркивание парных цифр по брошюре: одинаковые цифры зачёркиваются парами
// слева направо. Чётное количество — уходят все; нечётное — остаётся ПОСЛЕДНЯЯ.
// Пример из брошюры: 25121982 → 5982 (двойка остаётся в конце).
export function keptMask(digits) {
  const count = {}, last = {};
  digits.forEach((d, i) => { count[d] = (count[d] || 0) + 1; last[d] = i; });
  return digits.map((d, i) => count[d] % 2 === 1 && last[d] === i);
}

export function removePairs(digits) {
  const mask = keptMask(digits);
  return digits.filter((_, i) => mask[i]).join("");
}

function toDigits(text) {
  return text.toUpperCase().replace(/[^А-ЯЁ]/g, "")
    .split("").map(ch => String(letterToNumber[ch] || "")).join("");
}

export function calcWealth(form) {
  const dateStr = `${form.day}${form.month}${form.year}`.replace(/0/g, "");
  const dateCode = removePairs(dateStr.split(""));
  const surnameDigits = toDigits(form.surname);
  const nameDigits = toDigits(form.name);
  const patronymicDigits = form.patronymic ? toDigits(form.patronymic) : "";
  const surnameCode = removePairs(surnameDigits.split(""));
  const nameCode = removePairs(nameDigits.split(""));
  const patronymicCode = patronymicDigits ? removePairs(patronymicDigits.split("")) : "";
  const fioRaw = surnameCode + nameCode + patronymicCode;
  const fioCode = removePairs(fioRaw.split(""));
  const combined = dateCode + fioCode;
  const combinedCode = removePairs(combined.split(""));
  const CONSTANT = "3697281";
  const withConst = CONSTANT + combinedCode;
  const finalStr = removePairs(withConst.split(""));
  const wealthCode = finalStr === "" ? "∞" : finalStr;
  return { dateStr, dateCode, surnameDigits, nameDigits, patronymicDigits, surnameCode, nameCode, patronymicCode, fioRaw, fioCode, combined, combinedCode, withConst, wealthCode };
}

// Быстрый ввод: "Фамилия Имя Отчество ДД.ММ.ГГГГ"
export function parseQuick(input) {
  const parts = input.trim().split(/\s+/);
  const last = parts[parts.length - 1] || "";
  const m = last.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!m) return { error: "Формат: Фамилия Имя Отчество ДД.ММ.ГГГГ" };
  const names = parts.slice(0, -1);
  if (names.length < 2) return { error: "Укажите минимум фамилию и имя" };
  return { form: { surname: names[0] || "", name: names[1] || "", patronymic: names[2] || "", day: m[1], month: m[2], year: m[3] } };
}

export function validate(form) {
  if (!form.surname.trim() || !form.name.trim()) return "Заполните фамилию и имя";
  if (/[^А-Яа-яЁё\s-]/.test(form.surname + form.name + form.patronymic)) return "ФИО — только русскими буквами";
  const d = +form.day, mo = +form.month, y = +form.year;
  if (!d || d < 1 || d > 31) return "Проверьте день";
  if (!mo || mo < 1 || mo > 12) return "Проверьте месяц";
  if (!y || String(form.year).length !== 4 || y < 1900 || y > new Date().getFullYear()) return "Проверьте год";
  return null;
}
