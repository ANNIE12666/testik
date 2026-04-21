/**
 * results.js
 * Данные о треках ФТИ УрФУ и функции подсчёта результатов.
 */

/** @type {Record<string, { id: string, name: string, program: string, icon: string, desc: string, color: string, cssClass: string, link: string }>} */
export const TRACKS = {
  cs: {
    id: 'cs',
    name: 'Информатика',
    program: 'Прикладная математика и информатика',
    icon: '💻',
    desc:
      'Тебя влечёт мир алгоритмов, данных и интеллектуальных систем. ' +
      'На направлении «Прикладная математика и информатика» ФТИ УрФУ ты освоишь ' +
      'математическое моделирование, машинное обучение и высокопроизводительные вычисления — ' +
      'и будешь создавать технологии, которые меняют мир.',
    epilogue:
      'История окончена. Куратор смотрит на тебя с улыбкой: ' +
      '«Кажется, тебе нужен компьютер помощнее. Добро пожаловать на кафедру вычислительной математики.»',
    color: '#3b82f6',
    cssClass: 'cs',
    link: 'https://fti.urfu.ru/ru/bakalavriat/prikladnaya-matematika-i-informatika/',
  },
  ph: {
    id: 'ph',
    name: 'Физика',
    program: 'Техническая физика / Ядерные физика и технологии',
    icon: '⚡',
    desc:
      'Ты хочешь понять, как устроена Вселенная, и работать с самыми сложными установками в мире. ' +
      'ФТИ УрФУ — один из ведущих центров ядерной физики: тебя ждут ускорительный комплекс, ' +
      'лаборатории физики плазмы и реальные исследования международного уровня.',
    epilogue:
      'Вечером ты стоишь у ускорителя — тихий гул машин, синеватый свет. ' +
      'Руководитель кладёт руку на плечо: «Завтра первый запуск. Ты готов?»',
    color: '#a855f7',
    cssClass: 'ph',
    link: 'https://fti.urfu.ru/ru/bakalavriat/yadernye-fizika-i-tekhnologii/',
  },
  ch: {
    id: 'ch',
    name: 'Химия',
    program: 'Химия и химические технологии',
    icon: '🧪',
    desc:
      'Твоё мышление работает на языке молекул и реакций, и тебя вдохновляет создание новых веществ. ' +
      'В ФТИ УрФУ ты войдёшь в передовые лаборатории, будешь синтезировать функциональные материалы ' +
      'и участвовать в исследованиях для промышленности, медицины и экологии.',
    epilogue:
      'Запах реактивов, бликующие колбы. Профессор изучает твой образец: ' +
      '«Интересно... Такой структуры ещё никто не получал. Продолжай.»',
    color: '#10b981',
    cssClass: 'ch',
    link: 'https://fti.urfu.ru/ru/bakalavriat/khimiya/',
  },
};

/**
 * Суммирует баллы из массива ответов.
 * @param {{ cs: number, ph: number, ch: number }[]} answersScores
 * @returns {{ cs: number, ph: number, ch: number }}
 */
export function calcScores(answersScores) {
  return answersScores.reduce(
    (acc, s) => ({ cs: acc.cs + s.cs, ph: acc.ph + s.ph, ch: acc.ch + s.ch }),
    { cs: 0, ph: 0, ch: 0 },
  );
}

/**
 * Возвращает ключ трека с максимальным баллом.
 * @param {{ cs: number, ph: number, ch: number }} scores
 * @returns {'cs' | 'ph' | 'ch'}
 */
export function getTopTrack(scores) {
  return /** @type {'cs'|'ph'|'ch'} */ (
    Object.entries(scores).reduce((a, b) => (b[1] > a[1] ? b : a))[0]
  );
}
