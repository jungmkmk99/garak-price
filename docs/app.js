/* 가락시장 시세 — 정연규 님 전용 시세 앱
 * 자료: data/config.json(작물 설정), data/meta.json(받은 날), data/holidays.json(명절), data/crops/*.json(날짜별 원/kg)
 */
(function () {
'use strict';

const DAYS = ['월', '화', '수', '목', '금', '토', '일'];          // 화면 순서(월요일부터)
const PAL = ['#2B4C9B', '#8E5BB5', '#E0609F', '#2A9D8F', '#B59B6A']; // 올해, 1년 전, 2년 전, 3년 전, 4년 전
const ICON = {
  dd: '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="ddS" x1="0" x2="1"><stop offset="0" stop-color="#cfe47c"/><stop offset=".45" stop-color="#f1f4c4"/><stop offset="1" stop-color="#bcd866"/></linearGradient><linearGradient id="ddL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6bb533"/><stop offset="1" stop-color="#c4ea62"/></linearGradient><linearGradient id="ddB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8607a" stop-opacity="0"/><stop offset=".55" stop-color="#c8607a" stop-opacity=".5"/><stop offset="1" stop-color="#c8607a" stop-opacity=".1"/></linearGradient></defs><ellipse cx="40" cy="75" rx="22" ry="3" fill="#000" opacity=".09"/><g transform="translate(32 38) rotate(-165)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(32 38) rotate(-135)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(32 38) rotate(-105)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(32 38) rotate(-78)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(47 38) rotate(-102)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(47 38) rotate(-75)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(47 38) rotate(-45)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(47 38) rotate(-15)"><path d="M0 0Q9.5 -7.5 21 0Q9.5 7.5 0 0z" fill="url(#ddL)"/><path d="M1 0H16.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><path d="M22.5 70L27.4 39L36.6 39L35.5 70z" fill="url(#ddS)"/><path d="M22.5 70L27.4 39L36.6 39L35.5 70z" fill="url(#ddB)"/><path d="M26.7 67L30.4 42" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".55"/><ellipse cx="29" cy="70" rx="6.8" ry="2.6" fill="#f7f1cd" stroke="#d6cf98" stroke-width=".8"/><path d="M43.5 71L42.4 39L51.6 39L56.5 71z" fill="url(#ddS)"/><path d="M43.5 71L42.4 39L51.6 39L56.5 71z" fill="url(#ddB)"/><path d="M47.7 68L45.4 42" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".55"/><ellipse cx="50" cy="71" rx="6.8" ry="2.6" fill="#f7f1cd" stroke="#d6cf98" stroke-width=".8"/><g transform="translate(32 39) rotate(-92)"><path d="M0 0Q7.2 -6 16 0Q7.2 6 0 0z" fill="url(#ddL)"/><path d="M1 0H12.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g><g transform="translate(47 39) rotate(-88)"><path d="M0 0Q7.2 -6 16 0Q7.2 6 0 0z" fill="url(#ddL)"/><path d="M1 0H12.8" stroke="#e8f8b0" stroke-width=".9" opacity=".8"/></g></svg>',
  asp: '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="aspG" x1="0" x2="1"><stop offset="0" stop-color="#5fae2e"/><stop offset=".4" stop-color="#a6dc5a"/><stop offset="1" stop-color="#5aa62a"/></linearGradient><linearGradient id="aspT" x1="0" x2="1"><stop offset="0" stop-color="#7cc33a"/><stop offset=".45" stop-color="#cdee7e"/><stop offset="1" stop-color="#7cc33a"/></linearGradient></defs><ellipse cx="40" cy="75" rx="22" ry="3" fill="#000" opacity=".09"/><rect x="22" y="26" width="10" height="46" rx="5" fill="url(#aspG)"/><path d="M21.8 32Q21.5 19 27 16Q32.5 19 32.2 32z" fill="url(#aspT)"/><path d="M22.4 31l2.3-6 2.3 6zM27 31l2.3-6 2.3 6zM24.7 25l2.3-6 2.3 6z" fill="#d8f08f" opacity=".9"/><path d="M26.799999999999997 46l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M22.0 58l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M24.8 34V68" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".45"/><rect x="35" y="17" width="10" height="55" rx="5" fill="url(#aspG)"/><path d="M34.8 23Q34.5 10 40 7Q45.5 10 45.2 23z" fill="url(#aspT)"/><path d="M35.4 22l2.3-6 2.3 6zM40 22l2.3-6 2.3 6zM37.7 16l2.3-6 2.3 6z" fill="#d8f08f" opacity=".9"/><path d="M39.8 37l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M35.0 49l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M39.8 61l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M37.8 25V68" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".45"/><rect x="48" y="24" width="10" height="48" rx="5" fill="url(#aspG)"/><path d="M47.8 30Q47.5 17 53 14Q58.5 17 58.2 30z" fill="url(#aspT)"/><path d="M48.4 29l2.3-6 2.3 6zM53 29l2.3-6 2.3 6zM50.7 23l2.3-6 2.3 6z" fill="#d8f08f" opacity=".9"/><path d="M52.8 44l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M48.0 56l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M52.8 68l2.6-5.5 2.6 5.5z" fill="#d4ee8c"/><path d="M50.8 32V68" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".45"/></svg>',
  gc: '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="gcR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a43"/><stop offset=".55" stop-color="#e0261f"/><stop offset="1" stop-color="#9e1316"/></linearGradient><linearGradient id="gcG" x1="0" x2="1"><stop offset="0" stop-color="#8bd247"/><stop offset="1" stop-color="#3f8f26"/></linearGradient></defs><ellipse cx="40" cy="75" rx="22" ry="3" fill="#000" opacity=".09"/><path d="M50 20q8 4 5 19q-6 22-35 33q-7 2-4-4q20-15 22-37q2-11 12-11z" fill="url(#gcR)"/><path d="M47 27q-1 15-13 30" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/><path d="M43 22q4-5 11-2q3 2 2 5q-6-3-13-3z" fill="url(#gcG)"/><path d="M51 21q1-8 6-11q3-1 3 2q-4 2-5 9z" fill="url(#gcG)"/></svg>',
  gg: '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><clipPath id="ggC"><path d="M8 56C12 52 16 49 20 46C24 42 27 38 31 33C34 29 37 26 40 25C43 26 46 29 49 33C53 38 56 42 60 46C64 49 68 52 72 56Z"/></clipPath></defs><ellipse cx="40" cy="70" rx="33" ry="3.5" fill="#000" opacity=".08"/><path d="M4 56q36 18 72 0l-3 6q-33 14-66 0z" fill="#a86d3c"/><ellipse cx="40" cy="56" rx="36" ry="7" fill="#c98e57"/><ellipse cx="40" cy="56.5" rx="32" ry="5.3" fill="#b77a45"/><path d="M8 56C12 52 16 49 20 46C24 42 27 38 31 33C34 29 37 26 40 25C43 26 46 29 49 33C53 38 56 42 60 46C64 49 68 52 72 56Q40 62 8 56Z" fill="#a8231a"/><g clip-path="url(#ggC)" opacity=".85"><path fill="#7a140f" d="M34 33.4L36.3 33.7L34 34.2ZM44.5 49.8L43.9 48.9L45 49.1ZM48 51.2L46 51.8L46.6 49.8ZM43.4 27.7L44.4 27.1L44.4 28.2ZM33.7 39.9L33.6 40.7L33 40.1ZM36.7 54.3L38.7 55.5L36.3 55.7ZM27 52.6L25.4 52.7L26.9 51.9ZM60.1 55L60.7 54.5L60.4 55.2ZM56.2 54.5L56.5 55.8L55.4 55ZM56.7 47L56.7 48.4L56.2 47.1ZM45.3 37.2L45.2 38.3L44.8 37.3ZM29.8 51.6L29.1 52.8L28.6 51.5ZM60.6 55.2L61.1 53.9L61.4 55.2ZM45.2 48.4L43.5 47.5L45.2 47ZM41 39.7L40.6 40.3L40.5 39.7ZM45.3 45.8L44.9 46.6L44.9 45.7ZM38.5 45.4L37.7 44.6L38.8 44.2ZM32.9 34.1L32.8 33.4L33.3 33.8ZM66.3 51.5L65.1 53L65.7 51.1ZM52.5 53.6L51.1 54.8L51.6 53ZM70 58.8L67.8 57.8L70.2 58.1ZM38.3 36.5L39.8 37.3L38.2 37.5ZM35.3 46.6L36.5 45.9L36.1 47.5ZM40 31.1L40.7 30.8L40.3 31.5ZM23.6 56.2L25.2 56.5L24.1 57.5ZM54.7 43.1L55.7 43.4L54.7 43.5ZM29.3 45.4L28.6 44.9L29.5 44.9ZM38.3 58.2L38.2 56.4L39.3 57.7ZM39.7 32.1L41.2 32.7L39.6 33ZM35.6 50.9L37.2 49.2L36.6 51.2ZM44.2 58.8L44.9 57.7L44.9 59ZM61.4 51.1L62 50.3L62.2 51.2ZM58.1 54.2L59.5 54.5L58.3 55.1ZM28.7 37.4L29.3 36.2L29.2 37.5ZM44.8 39.6L44.9 37.5L45.9 39ZM25.6 45.7L25 46L25.2 45.4Z"/><path fill="#8e1a14" d="M67.2 56.1L65.1 57.2L66.3 55.2ZM33.9 49.6L34.9 47.9L35.5 49.6ZM44.8 47.8L43.2 47.1L44.9 47.3ZM64.8 58.4L65.8 59.2L64.5 58.9ZM31.6 48.4L33.3 49L31.7 49.9ZM17.5 52.2L16.2 53.2L17 51.8ZM38.3 27.1L39.2 27.8L38.2 27.9ZM49.8 54.7L48.9 52.9L50.7 53.7ZM36.6 34.2L36.6 35.1L36.1 34.2ZM31.7 57.9L32.2 58.8L31.1 58.3ZM40.1 50.6L39.6 50.2L40.3 50.2ZM26.7 45.4L25.6 43.7L27.7 44.5ZM46.9 44.2L46 45.5L46.4 44ZM41 39.4L39.4 39.6L40.7 38.7ZM20.4 54.6L20.6 53L21.5 54.5ZM43.5 43.3L44.4 43L43.8 43.8ZM39.6 58.5L39.7 59.1L39.4 58.5ZM29.8 35.8L31.4 36.7L29.6 36.9ZM20.6 53L20.9 51.9L21.7 52.7ZM43.4 54.7L43.4 55.8L42.7 54.8ZM44.4 32.1L43 32.9L43.8 31.4ZM44.8 45.8L44.6 46.4L44.4 45.8ZM65.3 56L66.2 55L65.8 56.3ZM20.6 58.7L20.8 57.6L21.1 58.6ZM52.9 48L53.1 49.9L51.4 48.7ZM22.6 55.3L24.7 55.7L22.6 56.8ZM34.5 54.2L34.4 53.3L35 53.8ZM17.2 50L18.7 48.1L18.8 50.3ZM8.8 59.5L9.3 58L10.2 59.2ZM34.1 29.7L34.9 31.9L33.4 30.1ZM46.2 49.8L47.1 50.8L45.9 50.3ZM41.1 56.8L39.6 57.5L40.6 56ZM35.1 56.1L35.5 54.6L35.9 56ZM47.7 48.5L47.3 46.5L49.2 47.8ZM42.3 27.5L41.7 29.8L41.9 27.5ZM31.1 49.1L29.5 49L30.7 48ZM45.5 47.3L43.7 46.1L46.1 45.8ZM35.7 55.4L35 55.4L35.7 55.1Z"/><path fill="#c0301f" d="M44.5 59.3L45.2 57.3L45.7 59.6ZM41 38.6L40.6 39.4L40.2 38.5ZM40.9 29.3L40.6 28L41.7 28.8ZM49.3 54.2L48.9 55.1L48.5 54ZM43.6 38L42.3 37.7L43.2 36.7ZM17.8 53.2L17.4 51.2L18.3 53.1ZM29.9 38.3L29.2 38L29.9 37.6ZM59 56L59 55.2L59.4 55.9ZM44.3 55.8L43.3 57.6L42.8 55.4ZM50.3 48.3L49.6 50.2L48.7 48.6ZM54.2 45.3L53.6 46.1L53.5 45.2ZM49.9 55.7L49.3 56.3L49.4 55.3ZM57.7 51.2L57.5 53.3L55.9 51.6ZM33.8 37.7L32 36.7L34 37ZM55 53.7L56.1 54.1L55.1 54.5ZM44.9 48.7L44 48.8L44.7 48.1ZM67.1 58.5L66.8 59L66.8 58.3ZM45.1 35.4L46 36.5L44.8 36.2ZM20.9 46.7L22 47.2L20.8 47ZM48.3 58.6L47.2 56.9L49 58.1ZM31.3 48.1L32.1 49.5L30.8 48.5ZM22.3 55.5L24.2 55.4L22.9 56.7ZM18.8 53.7L19.2 52.6L19.3 53.7ZM30.7 46.7L31.2 45.2L31.9 46.6ZM26.2 43L28.1 43.4L26.2 43.5ZM68.3 53.1L67.5 52.6L68.5 52.7ZM8.8 57.7L9.8 57.8L8.9 58.2ZM30.4 39.1L31.2 40L30 39.8ZM15.6 55.4L15.6 56.4L15 55.5ZM49.3 41.3L47.4 41.9L48.4 40.1ZM34 59.2L35.2 58L34.6 59.6ZM23.3 56.7L24.5 54.9L25 56.8ZM65.6 53.3L64 55.2L64.7 52.9ZM42.5 39.1L43 40.3L42 39.5ZM39.4 44.6L39 42.5L40.2 44.3ZM45.7 58.6L44.9 57.7L46.1 57.9ZM28.6 58.2L26.8 58.5L28.3 57.5ZM18.1 53.5L16.6 54.5L17.4 52.9ZM33.3 31.5L33.6 30.7L33.6 31.6ZM11.7 55.5L11.3 57.5L10.5 55.9ZM40.6 53.8L41.7 55.1L39.9 54.6ZM30.2 51.9L29.9 53.8L29 52.2Z"/><path fill="#d63c26" d="M22.4 57.7L21.7 59L21.6 57.5ZM60 49.2L60.4 47.6L61.1 49.1ZM52 46.6L50.7 48.2L51.6 46.4ZM36.7 56.3L36.2 57.7L35.7 56.2ZM26.7 55.1L27.7 57.1L25.8 56.4ZM19.2 55.5L18 55.9L18.5 54.9ZM43 55.5L42.1 54.6L43.6 54.6ZM41.4 42.2L40.3 41.4L41.6 41.2ZM53.7 50.6L54.7 52.5L53 51.7ZM50.7 40.9L51 39.5L52 40.5ZM31.3 44.3L31.5 45.8L30.4 44.5ZM47.3 46.5L47.8 48.8L46.1 47.5ZM50.7 50.6L51.6 52.5L50.2 51ZM18.2 48.3L18.1 47.7L18.6 48ZM8.2 58L9.1 57.8L8.5 58.4ZM41.2 57.7L41.8 58.1L41 58.2ZM25.1 51.4L26.7 50.9L26 52.6ZM64.4 52.1L65.3 52.6L64.3 53ZM30.5 34.5L30.9 36.9L29.2 35.5ZM46 32.2L45.5 32.8L45.3 32ZM46 38.3L46.9 36.9L47 38.8ZM48.5 54.8L47.6 52.7L49.3 54ZM65.1 53.9L66.8 53.4L65.6 54.8ZM26.8 58L27.3 59.3L26.3 58.8ZM47 56.1L48.7 57.1L46.7 57.7ZM43.7 47.9L44.4 48.1L43.6 48.3ZM36.2 28.5L37.2 27.5L37 29ZM27.7 56L25.9 56.3L26.5 54.6ZM42.5 56.5L41.3 55.8L42.6 55.2ZM25.9 43.9L26.2 42.6L26.7 43.8ZM45.1 45L44.2 43.2L46.1 44ZM46.7 46L46.7 45.1L47.4 45.8ZM15.8 55.3L14 56.3L13.9 54.3ZM25.5 59L24.6 58.6L25.7 58.4ZM12.4 59.7L11.3 58.1L13 59ZM31.6 48.8L29.9 48.4L31.5 47.8ZM60.1 52.8L58 52.1L60.2 52.1ZM52.2 44.2L51.4 45.3L51.1 43.9ZM46.7 47.9L46 48.3L46.5 47.7ZM40.4 41.1L40 42.8L39.6 41.1ZM37.5 52.9L38 51.3L39 52.6Z"/><path fill="#e8553a" d="M43.3 48.5L43.3 50.2L42 49.1ZM54.8 42.2L54.2 41.8L54.9 41.7ZM33.6 30.9L32.9 32.1L32.7 30.8ZM36.8 54.3L38.8 54L37.4 55.2ZM34.4 58.4L32.3 58.4L33.9 57.4ZM42 52.6L42.8 51.2L43.1 52.7ZM24.1 46.2L22.8 47.3L23.1 45.7ZM53 48.9L53.2 49.6L52.8 49ZM30.2 39.3L31.9 38.8L30.9 40.2ZM31.8 37.1L31.1 37.1L31.4 36.6ZM16.1 51.5L17.3 51.2L16.8 52.2ZM47.7 34.1L47.3 35.5L47.2 34.1ZM70.9 57.1L70.3 56.4L71.3 56.4ZM68.5 54.3L68.6 53.3L69 54.2ZM49.9 45.9L50.9 46.5L49.8 47ZM71.8 56.2L71.9 58.2L70.2 56.8ZM37.4 32L38.5 31.5L37.8 32.4ZM57.3 46.6L57.8 47.4L56.9 47.4ZM35.7 46.6L34.8 45.9L35.9 45.8ZM44.3 39.6L43 38L45.2 38.6ZM47 47.1L46 48.6L45.4 46.8ZM52.5 51.6L52.8 53.3L51.8 51.9ZM42.3 45.1L42.3 47.2L41.3 45.5ZM52.2 49.3L53.1 49.4L52.2 49.6ZM58.8 58.9L58.1 59L58.5 58.3ZM44.9 54L44.1 55.4L44.2 53.7ZM41.6 40.1L42.1 40.4L41.5 40.7ZM35.5 44.8L34.7 46.9L34.4 44.9ZM27.1 43.4L28.9 43L27.9 44.5ZM49.2 46.2L48.8 45.4L49.8 45.9ZM46.8 55.3L46.1 54.3L47.2 54.8ZM28.2 58.3L27.4 58.1L28 57.6ZM52 47.1L51.1 48.1L51.3 46.5ZM24.7 45.8L25.4 47.3L24.4 46ZM57.1 49.1L57.3 50.8L55.9 49.7ZM31.7 33.9L31.3 33.4L31.9 33.7ZM43.9 47.1L43.3 47.9L43.4 46.9ZM34.8 55.8L33.7 56.3L34.1 55.1ZM44.9 55.1L45.6 55.9L44.6 55.7ZM51.2 51.9L49.1 50.9L51.5 50.7ZM28.7 46.9L27.9 46.9L28.4 46.3ZM19.7 50.2L20.6 48.4L21.5 50ZM53.6 47.6L54.1 48.1L53.4 48ZM12.7 53.6L11.8 51.9L13.7 52.4ZM33.8 41.5L32.3 39.7L34.3 40.3ZM67.8 55.4L67.7 56.1L67.5 55.4ZM39.3 50.1L40.2 49.4L39.9 50.4ZM46.1 36.6L45.9 36L46.5 36.3ZM28.3 52.4L29.5 51.9L29.2 53.3ZM26.8 46.2L25.6 47.5L26.2 45.8Z"/><path fill="#f07a5a" d="M35.4 28.5L37.2 28.2L35.9 29.5ZM22.7 56.2L24.2 57.8L22.1 57ZM62 49.1L60.8 50.1L60.7 48.6ZM42.4 38.7L43.5 37.4L43.1 39ZM22.7 46.5L23.9 46.2L22.9 47ZM67.5 57.1L68.1 55.2L68.4 57.1ZM9.1 57.6L11.2 58L9 58ZM52.5 42.7L51.4 42.2L52.6 41.9ZM45.4 36L46.6 38L44.7 37ZM42.9 50L42.5 50.7L42.5 49.8ZM26.7 40.8L25.7 39.5L27.6 39.9ZM62.6 48.6L64 49.9L62.2 49.5ZM48.2 53.1L49.3 53.3L48.5 54.1ZM20.8 49.1L20.6 50.7L19.9 49.1ZM42.9 29.2L41.7 30.8L41.4 28.9ZM52.2 38.1L52.8 39.8L51.2 38.7ZM60 46.8L61.8 48.5L59.4 47.8ZM48.3 49.7L48.2 48.4L49.2 49.1ZM50.6 39.1L51.8 41.2L49.7 40.5ZM32.5 50.7L31.5 49.1L33 49.6ZM43.7 38.6L43 38.6L43.6 38.4ZM30.4 48.2L31.6 48.3L30.7 49.1ZM49.8 45.4L49.1 45.3L49.7 44.8ZM50.3 47L48.3 47.6L49.7 46.3ZM32.2 43.3L31.1 43.9L31.3 42.8ZM45.5 43.6L46.3 43.7L45.6 44.2ZM52.8 39.3L53.2 40.6L52.2 39.7ZM39.9 35.4L39 36.9L38.5 35.2ZM44.6 57L42.5 57.3L43.9 56ZM39.5 44.6L38.8 44.5L39.5 44.1ZM8.3 58.6L10.4 58.9L8.5 59.7ZM37.5 58.9L39.2 58.3L37.8 59.6ZM41.1 42.9L40.5 42.4L41.2 42.7ZM34 37.6L34.9 39.2L33.6 38ZM28.6 44.5L29.6 44.8L28.6 45.2ZM25.9 46.6L26.1 45.2L26.9 46.2ZM39.7 40.1L41.1 38.6L41.2 40.8ZM37.2 28.4L35.8 30.2L35.8 28ZM68.7 54.9L70.2 56.1L68.3 55.9ZM51.4 56.9L52.5 57.2L51.3 57.7ZM15.7 53.6L17.4 53.9L16.2 55ZM25.1 42.1L27 42.1L25.2 42.5ZM56.2 50.1L56.9 52.1L55.1 50.5ZM19.2 50.8L19.8 51.7L18.8 51.3ZM54.7 55.7L52.6 55L54.9 54.8ZM46 52L46.4 52.9L45.8 52.2Z"/><path fill="#9c1d14" d="M52.9 39.6L53.2 41.6L51.4 40.4ZM19.1 47.8L20 47.5L19.3 48.2ZM46.6 30.2L46.5 32.3L45.2 30.5ZM67.6 55.8L68.2 56.5L67.3 56.6ZM45.2 28.8L44.3 28.5L45.3 28.2ZM49.6 44.8L48.1 44.8L49.4 44.3ZM48.6 51.9L48.4 52.6L48.4 51.9ZM57.1 48.3L56.1 48.3L56.8 47.4ZM31.1 57.4L31.9 59L30.4 58.2ZM23.6 47.5L25.3 47.7L23.6 48.4ZM29.6 38.7L29 38L30 38.3ZM38.9 57L38.3 56.1L39.1 56.9ZM40 42.7L40.6 44.3L38.8 43.5ZM21.4 47.2L22.1 45.4L22.8 47.4ZM65.2 58L64.6 59.4L63.7 58.2ZM50 53.1L50.7 52.4L50.8 53.3ZM20.6 51.5L19.8 50.6L21 50.9ZM48.5 53L49.6 54.6L48.1 53.3ZM30.7 57L29.8 56.3L31 56.3ZM46.2 58.3L46.2 56.7L47.3 57.6ZM33.4 32.8L33.4 33.5L32.8 33.1ZM18.4 58.9L17.4 57.3L18.8 58.6ZM42 44.4L42.1 42.8L43.1 44.3ZM38.8 48L37.5 48.1L38.4 47.3ZM32.8 35.2L33.2 36.2L32.3 35.5ZM33.2 54.6L34.5 56L32.7 56ZM63.5 54.3L61.9 52.8L64 53.2ZM51.9 45.8L50.3 47L51.3 45.2ZM21.6 48.4L21.4 47.1L22.2 48.1ZM34 35.6L34.3 36.8L33.4 35.9ZM46.1 45.7L46.6 43.5L47.6 45.6ZM43.3 29.8L42.7 28.7L44.1 29ZM38.5 32.3L37.6 32.1L38.4 31.7ZM55 56.9L55.6 55.5L55.9 56.9ZM37.5 28.6L38.8 27.8L37.8 28.9ZM33.3 53.2L32 53.6L32.8 52.5ZM39.8 33.6L38.4 33.1L39.6 32.6ZM44.4 51.8L44.7 51.3L44.9 52ZM43.8 49.4L42.4 49L43.6 48.6ZM45.4 35.3L45.3 34.5L46.1 35Z"/><path fill="#ffb199" d="M50.7 44.2L49.6 44.9L49.8 43.5ZM47.4 50.9L49.5 51.8L47.4 52ZM15.2 57.9L16.5 58.3L15.3 58.7ZM54.4 55.7L52.8 56.4L53.5 54.7ZM38.2 30.5L38.8 30.1L38.7 30.9ZM40.8 37.6L39.8 38.2L39.9 37.1ZM29.9 35.9L28.3 37.6L29.2 35.4ZM54.9 44.1L54.2 45.6L53.8 44.3ZM31.8 49.9L33.7 49.1L32.1 50.4ZM36.3 49.3L36.9 49.8L36 49.9ZM43.4 36.1L44 35.5L43.7 36.3ZM33.2 41.2L32.1 41L33 40.6ZM40.4 44.6L39.9 43.6L40.9 44.2ZM38.5 45.5L37.7 45.3L38.5 44.8ZM32.4 56.4L34.2 56.1L32.6 56.9ZM35.9 36.8L36.7 37.6L35.5 37.3ZM25.6 55.4L26.4 55.4L25.9 55.9ZM63.8 56.6L65.5 57.1L63.7 57Z"/></g><circle cx="56.6" cy="58.0" r="0.64" fill="#c0301f"/><circle cx="45.3" cy="58.6" r="0.47" fill="#7a140f"/><circle cx="43.0" cy="60.4" r="0.79" fill="#7a140f"/><circle cx="61.6" cy="58.5" r="0.65" fill="#c0301f"/><circle cx="35.2" cy="58.0" r="0.47" fill="#7a140f"/><circle cx="16.6" cy="57.4" r="0.47" fill="#8e1a14"/><circle cx="29.2" cy="60.5" r="0.56" fill="#c0301f"/><circle cx="22.1" cy="57.9" r="0.56" fill="#7a140f"/><circle cx="68.4" cy="57.8" r="0.42" fill="#7a140f"/><circle cx="19.1" cy="58.4" r="0.68" fill="#8e1a14"/><circle cx="63.0" cy="57.9" r="0.59" fill="#c0301f"/><circle cx="63.8" cy="58.7" r="0.69" fill="#7a140f"/><circle cx="66.6" cy="57.5" r="0.70" fill="#d63c26"/><circle cx="19.8" cy="59.6" r="0.38" fill="#c0301f"/><circle cx="69.1" cy="57.1" r="0.30" fill="#8e1a14"/><circle cx="60.5" cy="58.7" r="0.32" fill="#8e1a14"/><circle cx="39.1" cy="60.7" r="0.67" fill="#d63c26"/><circle cx="35.6" cy="59.4" r="0.74" fill="#7a140f"/><circle cx="14.1" cy="57.2" r="0.48" fill="#c0301f"/><circle cx="17.7" cy="58.9" r="0.72" fill="#c0301f"/><circle cx="18.4" cy="58.6" r="0.54" fill="#d63c26"/><circle cx="48.3" cy="60.6" r="0.68" fill="#c0301f"/><circle cx="14.5" cy="57.4" r="0.64" fill="#c0301f"/><circle cx="10.9" cy="57.8" r="0.66" fill="#d63c26"/><circle cx="64.1" cy="57.7" r="0.45" fill="#7a140f"/><circle cx="65.8" cy="57.4" r="0.67" fill="#8e1a14"/></svg>',
  rice: '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="riB" x1="0" x2="1"><stop offset="0" stop-color="#a9c6ee"/><stop offset=".45" stop-color="#6f9ad8"/><stop offset="1" stop-color="#3e68b0"/></linearGradient><radialGradient id="riR" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f6f0de"/><stop offset="1" stop-color="#e3d8b8"/></radialGradient></defs><ellipse cx="40" cy="75" rx="22" ry="3" fill="#000" opacity=".09"/><path d="M12 46h56q-2 22-28 24q-26-2-28-24z" fill="url(#riB)"/><path d="M18 52q4 11 16 14" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/><ellipse cx="40" cy="46" rx="28" ry="4.5" fill="#dfe9f7" stroke="#a9bfe0" stroke-width="1"/><path d="M15 46q4-22 25-24q21 2 25 24q-25 4-50 0z" fill="url(#riR)"/><g fill="#fff" stroke="#e2d6b4" stroke-width=".6"><ellipse cx="30" cy="36" rx="2.6" ry="1.3" transform="rotate(-20 30 36)"/><ellipse cx="40" cy="29" rx="2.6" ry="1.3" transform="rotate(15 40 29)"/><ellipse cx="49" cy="36" rx="2.6" ry="1.3" transform="rotate(30 49 36)"/><ellipse cx="38" cy="40" rx="2.6" ry="1.3" transform="rotate(-10 38 40)"/><ellipse cx="25" cy="43" rx="2.4" ry="1.2" transform="rotate(10 25 43)"/><ellipse cx="55" cy="43" rx="2.4" ry="1.2" transform="rotate(-25 55 43)"/><ellipse cx="45" cy="44" rx="2.4" ry="1.2"/></g></svg>'
};
const $ = id => document.getElementById(id);
const LS = {
  get(k) { try { return localStorage.getItem('garak.' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('garak.' + k, v); } catch (e) { /* 저장이 막혀도 앱은 계속 */ } }
};
const FS = ['16px', '18px', '21px'];

/* ── 상태 ── */
let CFG, META, HOL, CROPS = [], END, CUR, YEARS, YDESC;
const st = {
  view: 'home', crop: null, period: '주간', hide: new Set(), cmp: new Set(), weeks: 2,
  from: null, to: null, quick: null, boxOpen: false, box: {}, zoom: { key: '', lvl: 0, c: 1 },
  fs: FS.includes(LS.get('fs')) ? LS.get('fs') : '18px'
};

/* ── 날짜 도구 ── */
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayDiff = (a, b) => Math.round((a - b) / 86400000);
const wi = d => (d.getDay() + 6) % 7;                  // 월=0 … 일=6
const dw = d => DAYS[wi(d)];
const md = d => (d.getMonth() + 1) + '/' + d.getDate();
const mdw = d => md(d) + '(' + dw(d) + ')';
const kdate = d => (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
const ky = d => d.getFullYear() + '년 ' + kdate(d);
const tipDate = d => (d.getFullYear() !== CUR ? d.getFullYear() + '년 ' : '') + kdate(d) + ' (' + dw(d) + ')';
const color = y => PAL[Math.min(4, Math.max(0, CUR - y))];

/* ── 숫자 도구 ── */
const avg = a => { const f = a.filter(v => v != null); return f.length ? f.reduce((x, y) => x + y, 0) / f.length : null; };
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const short = n => n >= 100000 ? Math.round(n / 1000).toLocaleString('ko-KR') + '천' : Math.round(n).toLocaleString('ko-KR');
const pct = (a, b) => Math.round((a / b - 1) * 100);
const kgL = kg => kg < 1 ? Math.round(kg * 1000) + 'g' : kg + 'kg';
const unit = c => { const b = st.box[c.id]; return kgL(b.kg) + (c.pack ? ' ' + c.pack : '') + ' · ' + b.gr; };
const joinDays = idx => idx.slice().sort((a, b) => a - b).map(i => DAYS[i]).join(', ') + '요일';
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/* ── 시세 계산 ── */
const garakClosed = d => d.getDay() === 0 || HOL.closedSet.has(ymd(d));
const closedDay = (c, d) => c.closedWd.includes(d.getDay()) || HOL.closedSet.has(ymd(d));
function perKg(c, p) {                     // 고른 등급의 kg당 가격. 그 등급이 없으면 다른 등급에서 비율로 환산
  const g = st.box[c.id].gr;
  if (p[g] != null) return p[g];
  for (const k in p) if (p[k] != null && CFG.grades[k]) return p[k] * CFG.grades[g] / CFG.grades[k];
  return null;
}
const roundC = (c, v) => Math.round(v / c.round) * c.round;
function price(c, date) {
  if (date > END) return null;
  const r = c.map.get(ymd(date)); if (!r) return null;
  const pk = perKg(c, r.p); return pk == null ? null : roundC(c, pk * st.box[c.id].kg);
}
function why(c, date) {
  if (date.getFullYear() < YEARS[0]) return '자료 없음';
  if (date > END) return '아직 자료 없음';
  if (closedDay(c, date)) return '시장 쉼';
  return '출하 없음';
}
function monthVal(c, y, m) {                // 그 달의 거래량 가중 평균
  const list = c.byMonth.get(y + '-' + pad(m + 1)); if (!list) return null;
  let s = 0, w = 0;
  for (const r of list) { if (parse(r.d) > END) continue; const pk = perKg(c, r.p); if (pk == null) continue; const v = r.v || 1; s += pk * v; w += v; }
  return w ? roundC(c, s / w * st.box[c.id].kg) : null;
}
function marketDays(c, end, count, maxBack) {
  const out = []; let d = new Date(end);
  for (let i = 0; i < maxBack && out.length < count; i++) { const p = price(c, d); if (p != null) out.unshift({ d: new Date(d), v: p }); d = addD(d, -1); }
  return out;
}
function weekdayAvgs(c) {
  const sums = Array(7).fill(0), cnt = Array(7).fill(0); let d = new Date(END);
  for (let i = 0; i < 56; i++) { const p = price(c, d); if (p != null) { sums[wi(d)] += p; cnt[wi(d)]++; } d = addD(d, -1); }
  return sums.map((s, i) => cnt[i] ? s / cnt[i] : null);
}
function topDays(wa) {
  const r = wa.map((v, i) => [v, i]).filter(x => x[0] != null).sort((a, b) => b[0] - a[0]);
  if (r.length < 2) return r.map(x => x[1]);
  const t = [r[0][1], r[1][1]]; if (r[2] && r[2][0] >= r[1][0] * 0.98) t.push(r[2][1]); return t;
}
const QUICK = [['1m', '지난 1달'], ['3m', '지난 3달'], ['ly', '작년 이맘때'], ['ytd', '올해 처음부터']];
function quickRange(q) {
  const e = END;
  if (q === '1m') return { f: addD(e, -30), t: new Date(e) };
  if (q === '3m') return { f: addD(e, -90), t: new Date(e) };
  if (q === 'ly') { const m = new Date(e.getFullYear() - 1, e.getMonth(), e.getDate()); return { f: addD(m, -14), t: addD(m, 14) }; }
  return { f: new Date(e.getFullYear(), 0, 1), t: new Date(e) };
}
function peakRange(pk) {                    // 그 철의 가장 최근 기간 (이미 시작했으면 올해, 아니면 작년)
  const mk = (y, s) => { const [m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  let y = END.getFullYear(); if (mk(y, pk.from) > END) y--;
  const f = mk(y, pk.from), t = mk(y, pk.to);
  return { f, t: t > END ? new Date(END) : t };
}
function getRange(c) {
  const lo = new Date(YEARS[0], 0, 1); let note = '';
  let to = st.to ? new Date(st.to) : new Date(END), from;
  if (st.from) from = new Date(st.from); else { const m = marketDays(c, END, 14, 60); from = m.length ? m[0].d : addD(END, -20); }
  const clamp = d => d > END ? new Date(END) : d < lo ? new Date(lo) : d;
  from = clamp(from); to = clamp(to); if (from > to) { const t = from; from = to; to = t; }
  if (dayDiff(to, from) > 366) { from = addD(to, -366); note = '한 번에 1년까지 볼 수 있어요. 종료 날짜에서 1년 전부터 보여 드려요.'; }
  return { from, to, note };
}

/* ── 꺾은선 그래프 + 누르면 그날 가격 ── */
const CH = {}; let chSeq = 0;
function svgFont() { const w = Math.max(220, $('main').clientWidth - 28); return parseFloat(st.fs) * 0.9 * 360 / w; }
const LW = 0.7;                                      // 그래프 선 굵기 배율
const ZMIN = 6;                                      // 확대해도 최소 이만큼은 보임
function zoomWin(key, N) {                           // 확대 상태 → 보일 범위 [start, size]
  const z = st.zoom; if (z.key !== key || !z.lvl || N < ZMIN * 2) return { start: 0, size: N, lvl: 0 };
  const size = Math.max(ZMIN, Math.ceil(N / Math.pow(2, z.lvl))), start = Math.max(0, Math.min(N - size, Math.round(z.c * (N - 1) - (size - 1) / 2)));
  return { start, size, lvl: z.lvl };
}
function lineChart(o0) {
  const N = o0.labels.length, zk = st.crop + '|' + (o0.zkey || o0.aria) + '|' + N, zw = zoomWin(zk, N), off = zw.start, cut = a => a ? a.slice(off, off + zw.size) : a;
  const o = Object.assign({}, o0, {
    labels: cut(o0.labels), tips: cut(o0.tips),
    series: o0.series.map(s => Object.assign({}, s, { vals: cut(s.vals), dates: cut(s.dates), _src: s })),
    markers: (o0.markers || []).filter(m => m.i >= off && m.i < off + zw.size).map(m => Object.assign({}, m, { i: m.i - off })),
    why: (s, i) => o0.why(s._src || s, i + off)
  });
  const zbar = N >= ZMIN * 2 ? '<div class="zbar" data-zk="' + esc(zk) + '" data-n="' + N + '" data-start="' + off + '" data-size="' + zw.size + '">' +
    '<button class="zb" type="button" data-z="out"' + (zw.lvl ? '' : ' disabled') + ' aria-label="그래프 작게">－ 작게</button>' +
    '<button class="zb" type="button" data-z="in"' + (zw.size <= ZMIN ? ' disabled' : '') + ' aria-label="그래프 크게">＋ 크게</button>' +
    (zw.lvl ? '<button class="zb" type="button" data-z="left"' + (off === 0 ? ' disabled' : '') + ' aria-label="앞으로">◀</button><button class="zb" type="button" data-z="right"' + (off + zw.size >= N ? ' disabled' : '') + ' aria-label="뒤로">▶</button>' : '') +
    '</div>' + (zw.lvl ? '<p class="zinfo">' + o0.labels[off] + ' ~ ' + o0.labels[off + zw.size - 1] + ' 크게 보는 중</p>' : '') : '';
  const k = 'c' + (++chSeq), f = svgFont(), W = 360, pr = 14, pl = Math.round(f * 3.4 + 8), pt = Math.round(f * 1.9 + 6), pb = Math.round(f * 2.1 + 14), H = Math.round(190 + f * 3.2), n = o.labels.length;
  const vis = o.series.filter(s => !s.hidden), all = vis.flatMap(s => s.vals).filter(v => v != null);
  if (!all.length) return '<div class="nodata">고르신 연도에 보여 드릴 값이 없어요.</div>';
  let mn = Math.min(...all), mx = Math.max(...all); if (mx === mn) { mx *= 1.05; mn *= 0.95; }
  const lo = mn - (mx - mn) * 0.12, hi = mx + (mx - mn) * 0.18;
  const x = i => pl + (W - pl - pr) * (n === 1 ? 0.5 : i / (n - 1)), y = v => pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo));
  const fs = f.toFixed(1); let g = '';
  [0, 0.5, 1].forEach(q => { const v = mn + (mx - mn) * q, yy = y(v).toFixed(1); g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="#e2e2e2" stroke-width="1"/><text x="' + (pl - 6) + '" y="' + (+yy + f * 0.35).toFixed(1) + '" text-anchor="end" font-size="' + fs + '" fill="#333">' + short(v) + '</text>'; });
  (o.markers || []).forEach(m => { const xx = x(m.i).toFixed(1), yb = H - pb; g += '<line x1="' + xx + '" x2="' + xx + '" y1="' + pt + '" y2="' + yb + '" stroke="' + m.color + '" stroke-width="1.4" stroke-dasharray="4 3" opacity=".6"/><path d="M' + (xx - 6) + ' ' + (yb + 11) + 'L' + xx + ' ' + (yb + 2) + 'L' + (+xx + 6) + ' ' + (yb + 11) + 'z" fill="' + m.color + '"/>'; });
  vis.slice().sort((a, b) => a.w - b.w).forEach(s => {
    let p = '', pen = false; s.vals.forEach((v, i) => { if (v != null) { p += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; } });
    g += '<path d="' + p + '" fill="none" stroke="' + s.color + '" stroke-width="' + (s.w * LW).toFixed(2) + '" stroke-linejoin="round" stroke-linecap="round"/>';
    s.vals.forEach((v, i) => { if (v != null && ((s.main && n <= 40) || s.vals.filter(z => z != null).length === 1)) g += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="' + ((s.main ? 3.8 : 3) * LW).toFixed(2) + '" fill="' + s.color + '"/>'; });
  });
  const mainS = vis.find(s => s.main);
  if (mainS && o.top) {
    const t = mainS.vals.map((v, i) => [v, i]).filter(z => z[0] != null).sort((a, b) => b[0] - a[0])[0];
    if (t) g += '<g class="toplab"><circle cx="' + x(t[1]) + '" cy="' + y(t[0]) + '" r="6" fill="none" stroke="' + mainS.color + '" stroke-width="1.8"/><text x="' + Math.min(Math.max(x(t[1]), pl + f * 1.8), W - pr - f * 1.8) + '" y="' + (y(t[0]) - 12) + '" text-anchor="middle" font-size="' + (f * 1.05).toFixed(1) + '" font-weight="900" fill="#111">' + short(t[0]) + '</text></g>';
  }
  const maxL = Math.max(2, Math.floor((W - pl - pr) / (f * 3.3))), every = Math.ceil(n / maxL);
  o.labels.forEach((l, i) => { if (i % every === 0) g += '<text x="' + x(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="' + fs + '" fill="#333">' + l + '</text>'; });
  CH[k] = { x, y, n, o, vis, pt, pb, H, W, pl, pr, cur: null };
  return zbar + '<div class="lc" data-ch="' + k + '"><div class="tipbox" hidden></div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria) + '">' + g + '<g class="hl"></g></svg></div>';
}
const lcEl = k => document.querySelector('.lc[data-ch="' + k + '"]');
function showTip(k, i) {
  const c = CH[k], el = lcEl(k); if (!c || !el) return; c.cur = i;
  const svg = el.querySelector('svg'), xx = c.x(i).toFixed(1); svg.classList.add('tipping');
  const ord = c.vis.slice().sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0) || b.y - a.y), mainS = c.vis.find(s => s.main), mv = mainS ? mainS.vals[i] : null;
  let g = '<line x1="' + xx + '" x2="' + xx + '" y1="' + (c.pt - 6) + '" y2="' + (c.H - c.pb) + '" stroke="#111" stroke-width="1.4"/>', rows = '';
  ord.forEach(s => {
    const v = s.vals[i];
    if (v != null) g += '<circle cx="' + xx + '" cy="' + c.y(v).toFixed(1) + '" r="6" fill="#fff" stroke="' + s.color + '" stroke-width="3"/>';
    let d = ''; if (!s.main && v != null && mv != null) { const df = v - mv; d = '<span class="td">' + (df === 0 ? c.o.mainWord + '와 같음' : c.o.mainWord + '보다 ' + won(Math.abs(df)) + ' ' + (df > 0 ? '높음' : '낮음')) + '</span>'; }
    rows += '<div class="trow"><i style="background:' + s.color + '"></i><span class="ty">' + s.name + '</span><span class="tv">' + (v != null ? won(v) : c.o.why(s, i)) + '</span>' + d + '</div>';
  });
  el.querySelector('.hl').innerHTML = g;
  const tb = el.querySelector('.tipbox');
  tb.innerHTML = '<div class="tt"><b>' + c.o.tips[i] + '</b><button class="tclose" type="button" aria-label="닫기">✕</button></div>' + rows; tb.hidden = false;
  placeTip(c, el, svg, tb, i, mv);
}
function placeTip(c, el, svg, tb, i, mv) {            // 누른 점 바로 옆(위나 아래)에 띄움
  const r = svg.getBoundingClientRect(), box = el.getBoundingClientRect(), sc = r.width / c.W;
  const yv = mv != null ? mv : (c.vis.map(s => s.vals[i]).find(v => v != null));
  const px = r.left - box.left + c.x(i) * sc, py = r.top - box.top + (yv != null ? c.y(yv) : c.pt + (c.H - c.pt - c.pb) / 2) * sc;
  const w = tb.offsetWidth, h = tb.offsetHeight, gap = 14;
  let left = px - w / 2; left = Math.max(0, Math.min(box.width - w, left));
  let top = py - h - gap; if (top < 0) top = py + gap;
  if (top + h > box.height + 40) top = Math.max(0, py - h - gap);
  tb.style.left = left + 'px'; tb.style.top = top + 'px';
}
function hideTip(k) { const c = CH[k], el = lcEl(k); if (c) c.cur = null; if (!el) return; el.querySelector('.tipbox').hidden = true; el.querySelector('.hl').innerHTML = ''; el.querySelector('svg').classList.remove('tipping'); }
function idxFrom(k, e) {
  const c = CH[k], r = lcEl(k).querySelector('svg').getBoundingClientRect(), xv = (e.clientX - r.left) * c.W / r.width;
  if (c.n === 1) return 0; return Math.max(0, Math.min(c.n - 1, Math.round((xv - c.pl) / (c.W - c.pl - c.pr) * (c.n - 1))));
}

/* 연도 단추 — 'all': 5년 모두 보이고 눌러서 끄기(월) · 'cmp': 올해만 보이고 눌러서 더하기(날짜·주간) */
const shown = (y, mode) => mode === 'cmp' ? (y === CUR || st.cmp.has(y)) : !st.hide.has(y);
function legend(mode) {
  if (mode === 'cmp') return '<div class="legend"><span class="yr now" style="--c:' + color(CUR) + '"><i></i>' + CUR + ' 올해</span>' +
    YDESC.filter(y => y !== CUR).map(y => '<button class="yr add" type="button" data-yr="' + y + '" data-mode="cmp" aria-pressed="' + st.cmp.has(y) + '" style="--c:' + color(y) + '"><i></i>' + (st.cmp.has(y) ? '' : '+ ') + y + '</button>').join('') + '</div>';
  return '<div class="legend">' + YDESC.map(y => '<button class="yr' + (y === CUR ? ' now' : '') + '" type="button" data-yr="' + y + '" data-mode="all" aria-pressed="' + !st.hide.has(y) + '" style="--c:' + color(y) + '"><i></i>' + (st.hide.has(y) ? '+ ' : '') + y + (y === CUR ? ' 올해' : '') + '</button>').join('') + '</div>';
}
function mkYears(valsFn, datesFn, mode) {
  return YEARS.map(y => ({ y, name: y === CUR ? y + ' 올해' : String(y), color: color(y), w: y === CUR ? 4 : 2.6, main: y === CUR, hidden: !shown(y, mode), vals: valsFn(y), dates: datesFn ? datesFn(y) : null }));
}
function eventMarks(dates, mode) {
  const markers = [], evl = [];
  YDESC.forEach(y => { if (!shown(y, mode)) return; dates.forEach((d, i) => { const t = new Date(y, d.getMonth(), d.getDate()), e = HOL.events[ymd(t)];
    if (e) { markers.push({ i, color: color(y) }); evl.push('<li style="--c:' + color(y) + '"><span><b>' + y + '</b> ' + kdate(t) + '(' + dw(t) + ') ' + e.join(', ') + '</span></li>'); } }); });
  return { markers, list: evl.length ? '<ul class="evs">' + evl.join('') + '</ul>' : '' };
}

/* ── 기간별 그래프 + 그래프 읽기 ── */
function view(c) {
  const p = st.period, U = unit(c); let cap = '', ctl = '', chart = '', bul = [], extra = '';
  if (p === '날짜') {
    const r = getRange(c), Y0 = r.from.getFullYear();
    const pick = '<div class="qgrid">' + QUICK.map(([q, l]) => '<button class="tab qbtn" type="button" data-q="' + q + '" aria-pressed="' + (st.quick === q) + '">' + l + '</button>').join('') + '</div>' +
      ((c.peaks || []).length ? '<p class="divider">── 거래 많은 때 ──</p><div class="qgrid pk">' + c.peaks.map((pk, i) => '<button class="tab qbtn" type="button" data-peak="' + i + '" aria-pressed="' + (st.quick === 'p' + i) + '">' + esc(pk.label) + '</button>').join('') + '</div>' : '') +
      '<p class="divider">── 날짜 직접 고르기 ──</p>' +
      '<div class="range"><label for="dFrom">시작 날짜<input type="date" id="dFrom" value="' + ymd(r.from) + '" min="' + YEARS[0] + '-01-01" max="' + ymd(END) + '"></label>' +
      '<label for="dTo">종료 날짜<input type="date" id="dTo" value="' + ymd(r.to) + '" min="' + YEARS[0] + '-01-01" max="' + ymd(END) + '"></label></div>' +
      '<button class="pbtn" type="button" id="rangeReset" style="align-self:flex-start">최근 2주로 되돌리기</button>' + (r.note ? '<p class="hint">' + r.note + '</p>' : '');
    const rows = []; for (let d = new Date(r.from); d <= r.to; d = addD(d, 1)) { const v = price(c, d); if (v != null) rows.push({ d: new Date(d), v }); }
    cap = ky(r.from) + ' ~ ' + ky(r.to) + ' · 경매 ' + rows.length + '번 · ' + U;
    if (rows.length < 2) return { cap, ctl: pick, chart: '<div class="nodata">고르신 기간에는 ' + c.name + ' 경매가 없어요.<br>출하 철(' + c.best + ')로 날짜를 바꿔 보세요.</div>', bul: ['출하 철: ' + c.best] };
    const ds = rows.map(o => o.d), shift = (d, k) => new Date(d.getFullYear() + (k - Y0), d.getMonth(), d.getDate());
    const others = YDESC.filter(k => k !== Y0), col = k => k === CUR ? color(Y0) : color(k);
    const series = [{ y: Y0, name: Y0 + (Y0 === CUR ? ' 올해' : ''), color: color(CUR), w: 4, main: true, vals: rows.map(o => o.v), dates: ds }]
      .concat(others.map(k => ({ y: k, name: String(k), color: col(k), w: 2.6, hidden: !st.cmp.has(k), vals: ds.map(d => price(c, shift(d, k))), dates: ds.map(d => shift(d, k)) })));
    const markers = [], evl = [];
    // 명절·신정은 시장이 쉬어 시세가 없는 날이라, 거래한 날만이 아니라 기간 안의 모든 날을 봄 (표시는 앞뒤 거래일 사이)
    const posOf = d => { let j = ds.findIndex(x => x >= d); if (j < 0) return ds.length - 1; if (j === 0 || +ds[j] === +d) return j; return j - 1 + dayDiff(d, ds[j - 1]) / dayDiff(ds[j], ds[j - 1]); };
    const allDays = []; for (let d = new Date(r.from); d <= r.to; d = addD(d, 1)) allDays.push(new Date(d));
    [Y0].concat(others.filter(k => st.cmp.has(k))).forEach(k => allDays.forEach(d => { const t = shift(d, k), e = HOL.events[ymd(t)], cc = k === Y0 ? color(CUR) : col(k), i = posOf(d);
      if (e) { markers.push({ i, color: cc }); evl.push('<li style="--c:' + cc + '"><span><b>' + t.getFullYear() + '</b> ' + kdate(t) + '(' + dw(t) + ') ' + e.join(', ') + '</span></li>'); } }));
    const leg = '<div class="legend"><span class="yr now" style="--c:' + color(CUR) + '"><i></i>' + Y0 + (Y0 === CUR ? ' 올해' : '') + '</span>' +
      others.map(k => '<button class="yr add" type="button" data-yr="' + k + '" data-mode="cmp" aria-pressed="' + st.cmp.has(k) + '" style="--c:' + col(k) + '"><i></i>' + (st.cmp.has(k) ? '' : '+ ') + k + '</button>').join('') + '</div>';
    ctl = pick; chart = leg + lineChart({ labels: ds.map(md), tips: ds.map(tipDate), series, markers, top: true, aria: cap, mainWord: Y0 === CUR ? '올해' : Y0 + '년', why: (s, i) => why(c, s.dates[i]) });
    extra = evl.length ? '<ul class="evs">' + evl.join('') + '</ul>' : '';
    const mx = rows.reduce((a, b) => b.v > a.v ? b : a), mn = rows.reduce((a, b) => b.v < a.v ? b : a), f = avg(rows.slice(0, 3).map(o => o.v)), l = avg(rows.slice(-3).map(o => o.v)), ch = pct(l, f);
    bul = ['가장 비싼 날: ' + mdw(mx.d) + ' ' + won(mx.v), '가장 싼 날: ' + mdw(mn.d) + ' ' + won(mn.v),
      ch === 0 ? '처음과 끝 무렵 값이 비슷해요.' : '끝 무렵 값이 처음보다 ' + Math.abs(ch) + '% ' + (ch > 0 ? '올랐어요.' : '내렸어요.')];
  } else if (p === '주간') {
    const W = st.weeks, N = W * 7, dates = []; for (let i = N - 1; i >= 0; i--) dates.push(addD(END, -i));
    const at = (y, d) => new Date(y, d.getMonth(), d.getDate());
    const series = mkYears(y => dates.map(d => price(c, at(y, d))), y => dates.map(d => at(y, d)), 'cmp');
    cap = '최근 ' + W + '주 (' + md(dates[0]) + ' ~ ' + md(dates[N - 1]) + ') · ' + U;
    const wsel = '<div class="tabs wsel">' + [1, 2, 3, 4].map(k => '<button class="tab" type="button" data-weeks="' + k + '" aria-pressed="' + (W === k) + '">최근 ' + k + '주</button>').join('') + '</div>';
    const em = eventMarks(dates, 'cmp');
    if (!series.some(s => s.vals.some(v => v != null))) return { cap, ctl: wsel, chart: '<div class="nodata">이 ' + W + '주에는 ' + c.name + ' 출하가 없어요.<br>[월] 단추를 눌러 1년 흐름을 보세요.</div>', bul: ['출하 철: ' + c.best] };
    ctl = wsel; chart = legend('cmp') + lineChart({ labels: dates.map(md), tips: dates.map(tipDate), series, markers: em.markers, top: true, aria: cap, mainWord: '올해', why: (s, i) => why(c, s.dates[i]) });
    extra = em.list || '<p class="hint">고르신 해의 이 ' + W + '주에는 시세에 영향을 주는 명절이 없었어요.</p>';
    const ya = YEARS.map(y => avg(series.find(s => s.y === y).vals)), t = ya[4], l = ya[3];
    if (t != null) {
      bul.push('올해 이 ' + W + '주 평균: ' + won(t));
      if (l != null) { const d = pct(t, l); bul.push(d === 0 ? '작년 같은 때와 비슷해요.' : '작년 같은 때보다 ' + Math.abs(d) + '% ' + (d > 0 ? '높아요.' : '낮아요.')); }
      const rank = ya.filter(v => v != null && v > t).length + 1; bul.push('5년 중 ' + (rank === 1 ? '올해가 가장 높아요.' : rank + '번째로 높아요.'));
    }
    YDESC.forEach(y => { if (!shown(y, 'cmp')) return; const s = series.find(z => z.y === y); dates.forEach((d, i) => { const k = ymd(at(y, d)); HOL.fest.forEach(F => { if (F.d === k) {
      const pre = avg(s.vals.slice(Math.max(0, i - 7), Math.max(0, i - 1))), all = avg(s.vals);
      if (pre && all) { const g = pct(pre, all); if (g > 0) bul.push(y + '년은 ' + F.n + '(' + md(d) + ') 앞 일주일 값이 이 ' + W + '주 평균보다 ' + g + '% 높았어요.'); } } }); }); });
  } else if (p === '월') {
    const ms = Array.from({ length: 12 }, (_, i) => i);
    const series = mkYears(y => ms.map(m => monthVal(c, y, m)), null, 'all');
    cap = '월별 평균 · 지난 5년 (가로: 1~12월) · ' + U;
    ctl = '<p class="fnote">보고 싶은 해만 남기세요.</p>' + legend('all'); chart = lineChart({ labels: ms.map(m => (m + 1) + '월'), tips: ms.map(m => (m + 1) + '월'), series, top: false, aria: cap, mainWord: '올해',
      why: (s, i) => (s.y === CUR && i > END.getMonth()) ? '아직 자료 없음' : '출하 없음' });
    const a5 = ms.map(m => avg(YEARS.map(y => monthVal(c, y, m)))), r = a5.map((v, i) => [v, i]).filter(x => x[0] != null).sort((a, b) => b[0] - a[0]);
    if (r.length) bul = ['값이 가장 좋은 달: ' + (r[0][1] + 1) + '월 (5년 평균 ' + won(r[0][0]) + ')', '값이 가장 낮은 달: ' + (r[r.length - 1][1] + 1) + '월 (5년 평균 ' + won(r[r.length - 1][0]) + ')'];
    const both = ms.filter(m => monthVal(c, CUR, m) != null && monthVal(c, CUR - 1, m) != null);
    if (both.length) { const d = pct(avg(both.map(m => monthVal(c, CUR, m))), avg(both.map(m => monthVal(c, CUR - 1, m)))); bul.push('올해는 작년 같은 달보다 평균 ' + Math.abs(d) + '% ' + (d >= 0 ? '높아요.' : '낮아요.')); }
    bul.push('수확·출하 맞추기 좋은 때: ' + c.best, c.how);
  } else {
    const ya = YEARS.map(y => avg(Array.from({ length: 12 }, (_, m) => monthVal(c, y, m))));
    cap = '연도별 평균 · ' + U + ' (올해는 지금까지)';
    ctl = '<p class="fnote">지난 5년, 해마다의 평균 값이에요. 더 고를 것은 없어요.</p>'; chart = lineChart({ labels: YEARS.map(String), tips: YEARS.map(y => y + '년'), series: [{ y: CUR, name: '해마다 평균', color: color(CUR), w: 4, main: true, vals: ya }], top: true, aria: cap, mainWord: '올해', why: () => '자료 없음' });
    const r = ya.map((v, i) => [v, i]).filter(x => x[0] != null).sort((a, b) => b[0] - a[0]);
    const first = ya.find(v => v != null);
    if (r.length) {
      if (first != null && ya[4] != null && first !== ya[4]) { const d = pct(ya[4], first); bul.push('그동안 ' + Math.abs(d) + '% ' + (d >= 0 ? '올랐어요.' : '내렸어요.')); }
      bul.push('가장 높았던 해: ' + YEARS[r[0][1]] + '년 (' + won(r[0][0]) + ')', '가장 낮았던 해: ' + YEARS[r[r.length - 1][1]] + '년 (' + won(r[r.length - 1][0]) + ')');
    }
  }
  return { cap, ctl, chart, bul, extra };
}

/* 인사말 옆 '최고 농부' 훈장 (벼이삭 월계관 + 초록 리본) */
const MEDAL = '<svg class="md" viewBox="0 0 96 104" aria-hidden="true"><defs><linearGradient id="p3Rib" x1="0" x2="1"><stop offset="0" stop-color="#36a04c"/><stop offset=".55" stop-color="#1d7a2e"/><stop offset="1" stop-color="#135722"/></linearGradient><linearGradient id="p3Gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#f2c14e"/><stop offset="1" stop-color="#b9801a"/></linearGradient><radialGradient id="p3Face" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fffdf5"/><stop offset=".75" stop-color="#fbf0d4"/><stop offset="1" stop-color="#efd9a4"/></radialGradient><linearGradient id="p3Ear" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dc84"/><stop offset="1" stop-color="#c99a2e"/></linearGradient></defs><path d="M56 56L66 98L59 92L53 99L46 60z" fill="url(#p3Rib)"/><path d="M51.5 60L59.5 94" stroke="#f2c14e" stroke-width="1.6" opacity=".85"/><path d="M40 56L30 98L37 92L43 99L50 60z" fill="url(#p3Rib)"/><path d="M44.5 60L36.5 94" stroke="#f2c14e" stroke-width="1.6" opacity=".85"/><g stroke="#a7781e" stroke-width="1.4" fill="none" stroke-linecap="round"><path d="M42.1 73.5A34 34 0 0 1 22.7 17.2"/><path d="M53.9 73.5A34 34 0 0 0 73.3 17.2"/></g><g fill="url(#p3Ear)" stroke="#a7781e" stroke-width=".5"><ellipse cx="32.8" cy="74.1" rx="3.7" ry="1.8" transform="rotate(-124 32.8 74.1)"/><ellipse cx="35.5" cy="68.0" rx="3.7" ry="1.8" transform="rotate(-188 35.5 68.0)"/><ellipse cx="24.3" cy="68.8" rx="3.7" ry="1.8" transform="rotate(-109 24.3 68.8)"/><ellipse cx="28.5" cy="63.7" rx="3.7" ry="1.8" transform="rotate(-173 28.5 63.7)"/><ellipse cx="17.5" cy="61.5" rx="3.7" ry="1.8" transform="rotate(-93 17.5 61.5)"/><ellipse cx="22.9" cy="57.7" rx="3.7" ry="1.8" transform="rotate(-157 22.9 57.7)"/><ellipse cx="12.9" cy="52.6" rx="3.7" ry="1.8" transform="rotate(-78 12.9 52.6)"/><ellipse cx="19.1" cy="50.4" rx="3.7" ry="1.8" transform="rotate(-142 19.1 50.4)"/><ellipse cx="10.8" cy="42.8" rx="3.7" ry="1.8" transform="rotate(-62 10.8 42.8)"/><ellipse cx="17.4" cy="42.3" rx="3.7" ry="1.8" transform="rotate(-126 17.4 42.3)"/><ellipse cx="11.4" cy="32.8" rx="3.7" ry="1.8" transform="rotate(-47 11.4 32.8)"/><ellipse cx="17.9" cy="34.1" rx="3.7" ry="1.8" transform="rotate(-111 17.9 34.1)"/><ellipse cx="14.6" cy="23.3" rx="3.7" ry="1.8" transform="rotate(-31 14.6 23.3)"/><ellipse cx="20.5" cy="26.3" rx="3.7" ry="1.8" transform="rotate(-95 20.5 26.3)"/><ellipse cx="20.3" cy="15.0" rx="3.7" ry="1.8" transform="rotate(-16 20.3 15.0)"/><ellipse cx="25.2" cy="19.5" rx="3.7" ry="1.8" transform="rotate(-80 25.2 19.5)"/><ellipse cx="24.8" cy="15.1" rx="3.7" ry="1.8" transform="rotate(-43 24.8 15.1)"/><ellipse cx="63.2" cy="74.1" rx="3.7" ry="1.8" transform="rotate(-56 63.2 74.1)"/><ellipse cx="60.5" cy="68.0" rx="3.7" ry="1.8" transform="rotate(8 60.5 68.0)"/><ellipse cx="71.7" cy="68.8" rx="3.7" ry="1.8" transform="rotate(-71 71.7 68.8)"/><ellipse cx="67.5" cy="63.7" rx="3.7" ry="1.8" transform="rotate(-7 67.5 63.7)"/><ellipse cx="78.5" cy="61.5" rx="3.7" ry="1.8" transform="rotate(-87 78.5 61.5)"/><ellipse cx="73.1" cy="57.7" rx="3.7" ry="1.8" transform="rotate(-23 73.1 57.7)"/><ellipse cx="83.1" cy="52.6" rx="3.7" ry="1.8" transform="rotate(-102 83.1 52.6)"/><ellipse cx="76.9" cy="50.4" rx="3.7" ry="1.8" transform="rotate(-38 76.9 50.4)"/><ellipse cx="85.2" cy="42.8" rx="3.7" ry="1.8" transform="rotate(-118 85.2 42.8)"/><ellipse cx="78.6" cy="42.3" rx="3.7" ry="1.8" transform="rotate(-54 78.6 42.3)"/><ellipse cx="84.6" cy="32.8" rx="3.7" ry="1.8" transform="rotate(-133 84.6 32.8)"/><ellipse cx="78.1" cy="34.1" rx="3.7" ry="1.8" transform="rotate(-69 78.1 34.1)"/><ellipse cx="81.4" cy="23.3" rx="3.7" ry="1.8" transform="rotate(-149 81.4 23.3)"/><ellipse cx="75.5" cy="26.3" rx="3.7" ry="1.8" transform="rotate(-85 75.5 26.3)"/><ellipse cx="75.7" cy="15.0" rx="3.7" ry="1.8" transform="rotate(-164 75.7 15.0)"/><ellipse cx="70.8" cy="19.5" rx="3.7" ry="1.8" transform="rotate(-100 70.8 19.5)"/><ellipse cx="71.2" cy="15.1" rx="3.7" ry="1.8" transform="rotate(-137 71.2 15.1)"/></g><circle cx="48" cy="40" r="25" fill="url(#p3Gold)"/><circle cx="48" cy="40" r="25" fill="none" stroke="url(#p3Gold)" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="0 8.727"/><circle cx="48" cy="40" r="19.5" fill="url(#p3Face)" stroke="#c99a2e" stroke-width="1.2"/><circle cx="48" cy="40" r="17.3" fill="none" stroke="#e2bf63" stroke-width=".8" opacity=".7"/><path d="M30.5 31A20.5 20.5 0 0 1 44 19.8" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/><text x="48" y="36.5" text-anchor="middle" font-size="10" font-weight="800" fill="#8a5a10" letter-spacing="1">최고</text><text x="48" y="53" text-anchor="middle" font-size="14.5" font-weight="900" fill="#1d7a2e">농부</text></svg>';

/* ── 화면 ── */
function home() {
  const f = parse(META.fetched_at);
  let h = '<div class="hello hello3">' + MEDAL + '<p class="tx"><b>' + esc(CFG.greeting) + '</b>' + kdate(f) + ' 아침 6시 시세입니다.</p></div><div class="crops">';
  CROPS.forEach(c => {
    const r = marketDays(c, END, 2, 10), last = r.length ? null : marketDays(c, END, 1, 60)[0]; let pr = '출하 철 아님';
    if (last) pr = '<small>마지막 ' + (last.d.getMonth() + 1) + '/' + last.d.getDate() + '</small> ' + Math.round(last.v).toLocaleString('ko-KR') + '원';
    if (r.length) { const t = r[r.length - 1].v, dlt = r.length > 1 ? t - r[0].v : 0; pr = (dlt > 0 ? '<span class="up">▲</span> ' : dlt < 0 ? '<span class="dn">▼</span> ' : '') + Math.round(t).toLocaleString('ko-KR') + '원'; }
    h += '<button class="crop" type="button" data-crop="' + c.id + '">' + (ICON[c.id] || '') + '<span class="nm">' + esc(c.name) + '</span><span class="pr">' + pr + '</span></button>';
  });
  return h + '</div>';
}
function calcNote(c, d) {                 // 그날 공식 시황이 갱신되지 않아 정산 자료로 계산한 값이면 작게 알림
  const r = c.map.get(ymd(d));
  return r && r.s === 'a' ? '<span class="cnote">이날은 공식 시황이 갱신되지 않아, 실제 거래로 계산한 값이에요.</span>' : '';
}
function boxUI(c) {
  const b = st.box[c.id];
  const many = c.sizes.length > 1;               // 상자 크기가 하나뿐이면(땅두릅·아스파라거스) 등급만 고르게
  let h = '<button class="pbtn" type="button" id="boxToggle" aria-expanded="' + st.boxOpen + '">' + (many ? '상자·등급' : '등급') + ' 바꾸기 ' + (st.boxOpen ? '▲' : '▼') + '</button>';
  if (st.boxOpen) h += '<div class="bxwrap">' + (many ? '<div class="bxl">상자 크기</div><div class="bxrow">' + c.sizes.map(kg => '<button class="tab bx" type="button" data-kg="' + kg + '" aria-pressed="' + (b.kg === kg) + '">' + kgL(kg) + '</button>').join('') + '</div>' : '') +
    '<div class="bxl">등급</div><div class="bxrow">' + Object.keys(CFG.grades).map(g => '<button class="tab bx" type="button" data-gr="' + g + '" aria-pressed="' + (b.gr === g) + '">' + g + '</button>').join('') + '</div></div>';
  return h;
}
function crop(c) {
  const today = new Date(), r = marketDays(c, END, 2, 10), U = unit(c); let h = '';
  if (r.length) {
    const t = r[r.length - 1], dlt = r.length > 1 ? t.v - r[0].v : 0, isToday = ymd(t.d) === ymd(today);
    const ch = dlt > 0 ? '<span class="up">▲ 지난 경매보다 ' + won(dlt) + ' 올랐어요</span>' : dlt < 0 ? '<span class="dn">▼ 지난 경매보다 ' + won(-dlt) + ' 내렸어요</span>' : '지난 경매와 같아요';
    const lab = isToday ? '오늘 시세' : '마지막 경매 ' + mdw(t.d) + (closedDay(c, today) ? ' · 오늘은 시장이 쉬어요' : '');
    h += '<div class="big"><span class="lab">' + lab + ' · ' + U + '</span><span class="num">' + won(t.v) + '</span><span>' + ch + '</span>' + calcNote(c, t.d) + boxUI(c) + '</div>';
  } else if ((r.last = marketDays(c, END, 1, 60)[0])) {   // 열흘 넘게 거래가 없으면 마지막 경매 값을 날짜와 함께
    const gap = Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()) - r.last.d) / 864e5);
    h += '<div class="big"><span class="lab">마지막 경매 ' + mdw(r.last.d) + ' · ' + U + '</span><span class="num">' + won(r.last.v) + '</span><span>' + (r.last.d.getMonth() + 1) + '/' + r.last.d.getDate() + ' 이후 ' + gap + '일째 가락시장에 국산 ' + esc(c.name) + ' 경매가 없어요.</span>' + calcNote(c, r.last.d) + boxUI(c) + '</div>';
  } else h += '<div class="big"><span class="lab">' + U + '</span><span class="num" style="font-size:1.4em">지금은 출하 철이 아니에요</span><span>출하 철: ' + esc(c.best) + '</span>' + boxUI(c) + '</div>';
  const wa = weekdayAvgs(c), td = topDays(wa);
  if (td.length && !c.no_weekday) {              // 건고추·쌀처럼 config에서 no_weekday인 작물은 요일 추천을 안 보임
    const dn = joinDays(td);
    h += '<div class="wbox"><div class="say">지난 8주 동안 <span class="g">' + dn + '</span> 값이 높았어요.</div><div class="wbars" aria-label="요일별 지난 8주 평균 · ' + U + '">';
    const vs = wa.filter(v => v != null), lo = Math.min(...vs), hi = Math.max(...vs);
    DAYS.forEach((name, i) => {                     // 요일별 지난 8주 평균을 가로 막대로 (높은 날은 초록)
      const closed = c.closedWd.includes((i + 1) % 7), v = wa[i], go = td.includes(i);
      if (closed || v == null) { h += '<div class="wrow off"><b>' + name + '</b><span class="wnote">' + (closed ? '시장 쉬는 날' : '거래 없음') + '</span></div>'; return; }
      const w = hi > lo ? 30 + 70 * (v - lo) / (hi - lo) : 100;
      h += '<div class="wrow' + (go ? ' go' : '') + '"><b>' + name + '</b><span class="wbar"><i style="width:' + w.toFixed(0) + '%"></i></span><span class="wv">' + won(roundC(c, v)) + '</span></div>';
    });
    h += '</div></div>';
  }
  const PER = ['날짜', '주간', '월', '연도'], v = view(c), pi = PER.indexOf(st.period);
  // 폴더 탭: 누른 탭과 아래 상자가 이어져 '이 선택지는 이 탭 것'이 보이게
  h += '<div class="folder"><div class="tabs ftabs">' + PER.map(p => '<button class="tab" type="button" data-period="' + p + '" aria-pressed="' + (st.period === p) + '">' + p + '</button>').join('') + '</div>' +
    '<div class="fpanel' + (pi === 0 ? ' first' : pi === PER.length - 1 ? ' last' : '') + '">' + (v.ctl || '') + '</div></div>';
  h += '<div class="chart">' + v.chart + (v.extra || '') + '</div>';
  h += '<div class="tip"><b>그래프 읽기</b><div class="tipcap">' + v.cap + '</div><ul>' + v.bul.map(b => '<li>' + b + '</li>').join('') + '</ul></div><p class="src">' + esc(c.srcLabel) + (isSample(c) ? '<br>지금은 예시 자료입니다.' : '') + '</p>';
  return h;
}
const isSample = c => META.crop_status ? META.crop_status[c.id] !== 'real' : !!META.sample;
function band() {
  const el = $('band');
  const allSample = CROPS.every(isSample);
  if (allSample) { el.className = 'band s'; el.textContent = '예시 자료입니다. 실제 시세는 인증키를 넣은 뒤부터 나옵니다.'; el.hidden = false; return; }
  const f = parse(META.fetched_at), now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let miss = 0;                                   // 시장 여는 날인데 자료가 안 들어온 날 수 (오늘은 아침 7시 이후부터 셈)
  for (let d = addD(f, 1); d <= today; d = addD(d, 1)) { if (ymd(d) === ymd(today) && now.getHours() < 7) continue; if (!garakClosed(d)) miss++; }
  if (miss >= 3) { el.className = 'band r'; el.textContent = kdate(f) + ' 자료입니다. 자녀분께 알려 주세요.'; el.hidden = false; }
  else if (miss >= 1) { const isY = ymd(f) === ymd(addD(today, -1)); el.className = 'band y'; el.textContent = (isY ? '어제(' + kdate(f) + ')' : kdate(f)) + ' 자료입니다. 오늘 자료는 아직 안 들어왔어요.'; el.hidden = false; }
  else if (CROPS.some(isSample)) { el.className = 'band s'; el.textContent = '일부 작물은 아직 예시 자료입니다.'; el.hidden = false; }
  else el.hidden = true;
}
function render() {
  for (const k in CH) delete CH[k];
  document.documentElement.style.setProperty('--fs', st.fs);
  const c = st.view === 'crop' ? CROPS.find(x => x.id === st.crop) : null;
  $('title').textContent = c ? c.name : CFG.app_name;
  $('backBtn').hidden = !c;
  $('fsBtn').textContent = st.fs === '16px' ? '글씨 크게' : st.fs === '18px' ? '글씨 더 크게' : '글씨 보통으로';
  band();
  $('main').innerHTML = c ? crop(c) : home();
}
function keep() { const y = window.scrollY; render(); window.scrollTo(0, y); }

/* ── 이동 (휴대폰 '뒤로' 단추도 처음 화면으로) ── */
function openCrop(id, push) {
  if (!CROPS.some(c => c.id === id)) return;
  st.view = 'crop'; st.crop = id; st.boxOpen = false; st.from = st.to = st.quick = null;
  if (push) history.pushState({ crop: id }, '', '#' + id);
  render(); window.scrollTo(0, 0);
}
function goHome(fromPop) {
  if (!fromPop && history.state && history.state.crop) { history.back(); return; }
  st.view = 'home'; render(); window.scrollTo(0, 0);
}
window.addEventListener('popstate', () => { const id = location.hash.slice(1); if (id) openCrop(id, false); else goHome(true); });

/* ── 누르기 ── */
const main = $('main');
main.addEventListener('click', e => {
  const tc = e.target.closest('.tclose'); if (tc) { const lc = tc.closest('.lc'); if (lc) hideTip(lc.dataset.ch); return; }
  if (e.target.closest('.tipbox')) return;
  const zb = e.target.closest('.zb'); if (zb) { zoomBy(zb); return; }
  if (!e.target.closest('.lc')) for (const k in CH) if (CH[k].cur != null) hideTip(k);
  const cb = e.target.closest('.crop'); if (cb) { openCrop(cb.dataset.crop, true); return; }
  if (e.target.closest('#retry')) { location.reload(); return; }
  if (e.target.closest('#boxToggle')) { st.boxOpen = !st.boxOpen; keep(); return; }
  const bx = e.target.closest('.bx'); if (bx) { const b = st.box[st.crop]; if (bx.dataset.kg) b.kg = +bx.dataset.kg; if (bx.dataset.gr) b.gr = bx.dataset.gr; LS.set('box.' + st.crop, JSON.stringify(b)); keep(); return; }
  const qb = e.target.closest('.qbtn'); if (qb) {
    const r = qb.dataset.peak != null ? peakRange(CROPS.find(c => c.id === st.crop).peaks[+qb.dataset.peak]) : quickRange(qb.dataset.q);
    st.quick = qb.dataset.peak != null ? 'p' + qb.dataset.peak : qb.dataset.q; st.from = r.f; st.to = r.t; keep(); return; }
  if (e.target.closest('#rangeReset')) { st.from = st.to = st.quick = null; keep(); return; }
  const tb = e.target.closest('.tab'); if (tb) { if (tb.dataset.weeks) st.weeks = +tb.dataset.weeks; else if (tb.dataset.period) st.period = tb.dataset.period; keep(); return; }
  const yb = e.target.closest('button.yr'); if (yb) { const y = +yb.dataset.yr, set = yb.dataset.mode === 'cmp' ? st.cmp : st.hide; set.has(y) ? set.delete(y) : set.add(y); keep(); }
});
function zoomBy(btn) {                              // 그래프 크게·작게·옆으로
  const bar = btn.closest('.zbar'), key = bar.dataset.zk, N = +bar.dataset.n, start = +bar.dataset.start, size = +bar.dataset.size, z = st.zoom;
  if (z.key !== key) { z.key = key; z.lvl = 0; }
  let ctr = (start + (size - 1) / 2) / Math.max(1, N - 1);
  const lc = bar.nextElementSibling && bar.nextElementSibling.classList.contains('zinfo') ? bar.nextElementSibling.nextElementSibling : bar.nextElementSibling;
  const ck = lc && lc.dataset.ch, cur = ck && CH[ck] ? CH[ck].cur : null;
  if (cur != null) ctr = (start + cur) / Math.max(1, N - 1);   // 점을 눌러 둔 곳을 가운데로
  const step = (size / 2) / Math.max(1, N - 1);
  if (btn.dataset.z === 'in') { z.lvl++; z.c = ctr; }
  else if (btn.dataset.z === 'out') { z.lvl = Math.max(0, z.lvl - 1); z.c = ctr; }
  else if (btn.dataset.z === 'left') z.c = Math.max(0, ctr - step);
  else z.c = Math.min(1, ctr + step);
  keep();
}
main.addEventListener('change', e => {
  if (e.target.id !== 'dFrom' && e.target.id !== 'dTo') return; if (!e.target.value) return;
  const d = parse(e.target.value); if (isNaN(d)) return;
  const r = getRange(CROPS.find(c => c.id === st.crop)); st.from = st.from || r.from; st.to = st.to || r.to;
  if (e.target.id === 'dFrom') st.from = d; else st.to = d; st.quick = null; keep();
});
let drag = null;
main.addEventListener('pointerdown', e => {
  const tc = e.target.closest('.tclose'); if (tc) { e.preventDefault(); const lc = tc.closest('.lc'); if (lc) hideTip(lc.dataset.ch); return; }
  const svg = e.target.closest('.lc svg'); if (!svg) return; const k = svg.parentNode.dataset.ch, c = CH[k]; if (!c) return;
  const i = idxFrom(k, e); if (c.cur === i) { hideTip(k); drag = null; return; }
  for (const o in CH) if (o !== k && CH[o].cur != null) hideTip(o);
  showTip(k, i); drag = k; try { svg.setPointerCapture(e.pointerId); } catch (_) { /* 무시 */ }
});
main.addEventListener('pointermove', e => { if (!drag || !CH[drag]) return; const i = idxFrom(drag, e); if (CH[drag].cur !== i) showTip(drag, i); });
['pointerup', 'pointercancel'].forEach(t => main.addEventListener(t, () => { drag = null; }));
$('backBtn').addEventListener('click', () => goHome(false));
$('fsBtn').addEventListener('click', () => { st.fs = FS[(FS.indexOf(st.fs) + 1) % 3]; LS.set('fs', st.fs); keep(); });
let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (CFG) keep(); }, 200); });

/* ── 자료 불러오기 ── */
async function getJSON(path) { const r = await fetch(path, { cache: 'no-cache' }); if (!r.ok) throw new Error(path + ' ' + r.status); return r.json(); }
// 앱을 닫지 않고 다시 띄웠을 때, 그사이 새 시세가 올라왔으면 저절로 새로 불러옴
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !META) return;
  try { const m = await getJSON('data/meta.json'); if (m.fetched_at !== META.fetched_at || m.data_end !== META.data_end) location.reload(); } catch (e) {}
});
async function load() {
  document.documentElement.style.setProperty('--fs', st.fs);
  try {
    [CFG, META, HOL] = await Promise.all([getJSON('data/config.json'), getJSON('data/meta.json'), getJSON('data/holidays.json')]);
    const lists = await Promise.all(CFG.crops.map(c => getJSON('data/crops/' + c.id + '.json')));
    HOL.closedSet = new Set(HOL.closed);
    const BOXV = '2', boxReset = LS.get('boxv') !== BOXV;   // 기본 상자(일반 거래 단위)를 바꾸면 BOXV를 올려 예전 선택을 한 번 지움
    if (boxReset) LS.set('boxv', BOXV);
    CROPS = CFG.crops.map((c, i) => {
      const recs = lists[i].records || [], map = new Map(), byMonth = new Map();
      recs.forEach(r => { map.set(r.d, r); const k = r.d.slice(0, 7); if (!byMonth.has(k)) byMonth.set(k, []); byMonth.get(k).push(r); });
      const src = CFG.sources[c.source] || {};
      let saved = null; try { saved = boxReset ? null : JSON.parse(LS.get('box.' + c.id) || 'null'); } catch (e) { saved = null; }
      st.box[c.id] = (saved && c.sizes.includes(saved.kg) && CFG.grades[saved.gr]) ? saved : { kg: c.default_kg, gr: c.default_grade };
      return Object.assign({}, c, { map, byMonth, srcLabel: src.label || '', closedWd: src.closed_weekdays || [6] });
    });
    END = parse(META.data_end); CUR = END.getFullYear();
    YEARS = [CUR - 4, CUR - 3, CUR - 2, CUR - 1, CUR]; YDESC = YEARS.slice().reverse();
    const id = location.hash.slice(1);
    if (id && CROPS.some(c => c.id === id)) { history.replaceState(null, '', location.pathname); history.pushState({ crop: id }, '', '#' + id); st.view = 'crop'; st.crop = id; }
    render();
  } catch (err) {
    $('main').innerHTML = '<div class="center"><p>시세를 불러오지 못했어요.<br>인터넷 연결을 확인해 주세요.</p><button class="pbtn" type="button" id="retry">다시 해 보기</button></div>';
    console.error(err);
  }
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // 새 버전 앱이 들어오면 한 번 새로 고쳐 바로 새 화면을 보여 줌 (처음 설치 때는 안 함)
  const hadSW = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(r => {
    r.update();
    // 휴대폰에서 앱을 닫지 않고 다시 띄울 때도 새 버전이 있는지 확인
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
  }).catch(() => {});
}
load();
})();
