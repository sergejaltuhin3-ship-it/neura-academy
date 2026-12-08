window.LEVEL1 = 
{
 "title": "Уровень 1. С НУЛЯ",
 "goal": "научиться говорить с моделью и получать не мусор",
 "format": "урок 60 минут. Структура: тема, три задачи, у каждой проход 1 (плохо + почему), проход 2 (правильно + почему), практика, тест.",
 "tests": "4 типа на модуль, проходной 3 из 4.",
 "modules": [
  {
   "id": "1.1",
   "title": "Первый контакт",
   "lessons": [
    {
     "n": 1,
     "id": "l1",
     "title": "Как устроена модель и почему врёт",
     "model": "ChatGPT",
     "tasks": [
      "запрос без уточнений",
      "число без источника",
      "выдуманный объект"
     ],
     "artifact": "разбор с ошибками",
     "source": "docs.openai.com"
    },
    {
     "n": 2,
     "id": "l2",
     "title": "Первый запрос в практикуме",
     "model": "ChatGPT",
     "tasks": [
      "одна строка",
      "роль",
      "формат"
     ],
     "artifact": "три версии запроса",
     "source": "platform.openai.com/docs/guides/prompt-engineering"
    },
    {
     "n": 3,
     "id": "l3",
     "title": "Что нельзя писать",
     "model": "Claude",
     "tasks": [
      "карта",
      "чужие ФИО",
      "пароль"
     ],
     "artifact": "чек-лист",
     "source": "docs.anthropic.com"
    },
    {
     "n": 4,
     "id": "l4",
     "title": "Три вопроса проверки",
     "model": "Perplexity",
     "tasks": [
      "что проверяемо",
      "чем подтвердить",
      "цена ошибки"
     ],
     "artifact": "разметка ответа",
     "source": "perplexity.ai/hub"
    },
    {
     "n": 5,
     "id": "l5",
     "title": "Первый отчёт",
     "model": "ChatGPT",
     "tasks": [
      "структура",
      "скриншот",
      "вывод"
     ],
     "artifact": "отчёт",
     "source": "docs.openai.com"
    }
   ]
  },
  {
   "id": "1.2",
   "title": "Запрос",
   "lessons": [
    {
     "n": 6,
     "id": "l6",
     "title": "Четыре части",
     "model": "ChatGPT",
     "tasks": [
      "порядок",
      "контекст",
      "лишнее"
     ],
     "artifact": "переставленный промпт",
     "source": "platform.openai.com/docs/guides/prompt-engineering"
    },
    {
     "n": 7,
     "id": "l7",
     "title": "Роль и манера",
     "model": "Claude",
     "tasks": [
      "без роли",
      "с ролью",
      "три роли"
     ],
     "artifact": "сравнение",
     "source": "docs.anthropic.com"
    },
    {
     "n": 8,
     "id": "l8",
     "title": "Формат и объём",
     "model": "ChatGPT",
     "tasks": [
      "свободный",
      "список",
      "жёсткие рамки"
     ],
     "artifact": "три формата",
     "source": "docs.openai.com"
    },
    {
     "n": 9,
     "id": "l9",
     "title": "Уточнения по одному",
     "model": "Claude",
     "tasks": [
      "«переделай всё»",
      "точечная правка",
      "фиксация удачного"
     ],
     "artifact": "итерации",
     "source": "docs.anthropic.com"
    },
    {
     "n": 10,
     "id": "l10",
     "title": "Когда заново",
     "model": "ChatGPT",
     "tasks": [
      "двадцать правок",
      "пять",
      "новый запрос"
     ],
     "artifact": "перезапуск",
     "source": "docs.openai.com"
    }
   ]
  },
  {
   "id": "1.3",
   "title": "Тексты",
   "lessons": [
    {
     "n": 11,
     "id": "l11",
     "title": "Письмо за три минуты",
     "model": "ChatGPT",
     "tasks": [
      "без цели",
      "с целью",
      "один призыв"
     ],
     "artifact": "письмо",
     "source": "docs.openai.com"
    },
    {
     "n": 12,
     "id": "l12",
     "title": "Сокращение",
     "model": "Claude",
     "tasks": [
      "вводные",
      "длинные фразы",
      "сверка фактов"
     ],
     "artifact": "текст короче на треть",
     "source": "docs.anthropic.com"
    },
    {
     "n": 13,
     "id": "l13",
     "title": "Свой голос",
     "model": "Claude",
     "tasks": [
      "без образца",
      "образец",
      "разделение формы"
     ],
     "artifact": "узнаваемый текст",
     "source": "docs.anthropic.com"
    },
    {
     "n": 14,
     "id": "l14",
     "title": "Объявление и пост",
     "model": "ChatGPT",
     "tasks": [
      "структура",
      "аудитория",
      "запрет эмодзи"
     ],
     "artifact": "пост",
     "source": "docs.openai.com"
    },
    {
     "n": 15,
     "id": "l15",
     "title": "Пересказ документа",
     "model": "Gemini",
     "tasks": [
      "без списка сохранения",
      "сверка чисел",
      "контроль пунктов"
     ],
     "artifact": "пересказ с проверкой",
     "source": "ai.google.dev"
    }
   ]
  },
  {
   "id": "1.4",
   "title": "Картинки",
   "lessons": [
    {
     "n": 16,
     "id": "l16",
     "title": "Субъект и оценка",
     "model": "Venice",
     "tasks": [
      "«красиво»",
      "объект",
      "один смысл"
     ],
     "artifact": "три субъекта",
     "source": "docs.venice.ai"
    },
    {
     "n": 17,
     "id": "l17",
     "title": "Свет",
     "model": "Venice",
     "tasks": [
      "противоречие",
      "один источник",
      "время дня"
     ],
     "artifact": "три света",
     "source": "docs.venice.ai"
    },
    {
     "n": 18,
     "id": "l18",
     "title": "Оптика и ракурс",
     "model": "Venice",
     "tasks": [
      "широкий угол",
      "высота",
      "кроп"
     ],
     "artifact": "три кадра",
     "source": "docs.venice.ai"
    },
    {
     "n": 19,
     "id": "l19",
     "title": "Исключения",
     "model": "Venice",
     "tasks": [
      "без запретов",
      "список",
      "разбор"
     ],
     "artifact": "список исключений",
     "source": "docs.venice.ai"
    },
    {
     "n": 20,
     "id": "l20",
     "title": "Разбор провала",
     "model": "Venice",
     "tasks": [
      "«не то»",
      "назвать причину",
      "предел попыток"
     ],
     "artifact": "исправленный кадр",
     "source": "docs.venice.ai"
    }
   ]
  },
  {
   "id": "1.5",
   "title": "Первые деньги",
   "lessons": [
    {
     "n": 21,
     "id": "l21",
     "title": "Услуга одной фразой",
     "model": "ChatGPT",
     "tasks": [
      "«делаю всё»",
      "что-для кого-срок",
      "узкий клиент"
     ],
     "artifact": "оффер",
     "source": "docs.openai.com"
    },
    {
     "n": 22,
     "id": "l22",
     "title": "Портфолио из трёх работ",
     "model": "Venice",
     "tasks": [
      "десять случайных",
      "три по услуге",
      "подписи"
     ],
     "artifact": "портфолио",
     "source": "docs.venice.ai"
    },
    {
     "n": 23,
     "id": "l23",
     "title": "Цена от себестоимости",
     "model": "ChatGPT",
     "tasks": [
      "на глаз",
      "расчёт",
      "нижняя граница"
     ],
     "artifact": "расчёт",
     "source": "docs.openai.com"
    },
    {
     "n": 24,
     "id": "l24",
     "title": "Отклик с примером",
     "model": "ChatGPT",
     "tasks": [
      "пустой отклик",
      "с работой",
      "срок"
     ],
     "artifact": "отклик",
     "source": "docs.openai.com"
    },
    {
     "n": 25,
     "id": "l25",
     "title": "Сдача и правки",
     "model": "Claude",
     "tasks": [
      "без границ",
      "две правки",
      "платно дальше"
     ],
     "artifact": "условия сдачи",
     "source": "docs.anthropic.com"
    }
   ]
  }
 ],
 "n": 1
};
