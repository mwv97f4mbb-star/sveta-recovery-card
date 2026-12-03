// Все редактируемые данные открытки — в этом файле.
// Логика анимации — app.js, основные тексты страницы — index.html, палитра — styles.css.
window.RECOVERY_CARD_CONTENT = {
  patientName: "Света",
  helperName: "Артём",
  initialPatientLoad: 100,
  initialHelperLoad: 0,
  durationMs: 2200,
  tasks: ["готовка", "уборка", "покупки", "все срочные дела"],
  extraBlankPapers: 3, // сколько дополнительных пустых бумажек летит после подписанных

  texts: {
    buttonLabel: "Перенести все дела Артёму →",
    buttonDone: "Дела успешно перенесены",
    replayLabel: "Проиграть ещё раз",

    captionInitial: "Одно нажатие — и Света официально ничего не должна.",
    captionDuring: "Переношу дела. Свету не беспокоить.",
    captionDone: "Перенос завершён. Теперь у Светы только одна задача — выздоравливать.",

    patientStatusInitial: "Дела всё ещё рядом",
    patientStatusDone: "Свободна. Лечится. Не беспокоить",
    helperStatusInitial: "Пока всё спокойно",
    helperStatusDone: "Всё на мне. Разберусь",

    patientFigureInitial: "Света стоит и держит бумажки с делами",
    patientFigureDone: "Света лежит в кровати под одеялом и отдыхает",
    helperFigureInitial: "Артём стоит спокойно, без дел",
    helperFigureDone: "Артём стоит с бумажками и улыбается",

    announceStart: "Переношу дела от Светы к Артёму.",
    announceDone: "Готово. Света свободна, Артём всё взял на себя."
  }
};
