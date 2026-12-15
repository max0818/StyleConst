(function () {
  "use strict";

  const SC = window.StyleConst;
  SC.data = SC.data || {};

  // Категории HTML-элементов.
  // В demoHtml используется префикс "mystyle-" — при рендере он заменяется
  // на `${projectTitle}-`. Селектор элемента: `.${projectTitle}-${suffix}`.
  SC.data.elementCategories = [
    {
      id: "typography",
      title: "Типографика",
      elements: [
        { id: "h1", tag: "h1", suffix: "h1", label: "h1" },
        { id: "h2", tag: "h2", suffix: "h2", label: "h2" },
        { id: "h3", tag: "h3", suffix: "h3", label: "h3" },
        { id: "h4", tag: "h4", suffix: "h4", label: "h4" },
        { id: "h5", tag: "h5", suffix: "h5", label: "h5" },
        { id: "h6", tag: "h6", suffix: "h6", label: "h6" },
        { id: "p", tag: "p", suffix: "p", label: "p" },
        { id: "blockquote", tag: "blockquote", suffix: "blockquote", label: "blockquote" },
        { id: "pre", tag: "pre", suffix: "pre", label: "pre" },
        { id: "code", tag: "code", suffix: "code", label: "code" },
        { id: "span", tag: "span", suffix: "span", label: "span" },
        { id: "strong", tag: "strong", suffix: "strong", label: "strong" },
        { id: "em", tag: "em", suffix: "em", label: "em" },
        { id: "b", tag: "b", suffix: "b", label: "b" },
        { id: "i", tag: "i", suffix: "i", label: "i" },
        { id: "u", tag: "u", suffix: "u", label: "u" },
        { id: "small", tag: "small", suffix: "small", label: "small" },
        { id: "sub", tag: "sub", suffix: "sub", label: "sub" },
        { id: "sup", tag: "sup", suffix: "sup", label: "sup" },
        { id: "mark", tag: "mark", suffix: "mark", label: "mark" },
        { id: "hr", tag: "hr", suffix: "hr", label: "hr" }
      ],
      demoHtml: `
<h1 class="mystyle-h1">Заголовок 1</h1>
<h2 class="mystyle-h2">Заголовок 2</h2>
<h3 class="mystyle-h3">Заголовок 3</h3>
<h4 class="mystyle-h4">Заголовок 4</h4>
<h5 class="mystyle-h5">Заголовок 5</h5>
<h6 class="mystyle-h6">Заголовок 6</h6>
<p class="mystyle-p">Обычный абзац текста для проверки стилей.</p>
<blockquote class="mystyle-blockquote">Цитата — пример блочной цитаты.</blockquote>
<pre class="mystyle-pre"><code class="mystyle-code">const hello = "world";</code></pre>
<p>Инлайн-элементы:
  <span class="mystyle-span">span</span>,
  <strong class="mystyle-strong">strong</strong>,
  <em class="mystyle-em">em</em>,
  <b class="mystyle-b">b</b>,
  <i class="mystyle-i">i</i>,
  <u class="mystyle-u">u</u>,
  <small class="mystyle-small">small</small>,
  <sub class="mystyle-sub">sub</sub>,
  <sup class="mystyle-sup">sup</sup>,
  <mark class="mystyle-mark">mark</mark>.
</p>
<hr class="mystyle-hr">
`
    },
    {
      id: "lists",
      title: "Списки",
      elements: [
        { id: "ul", tag: "ul", suffix: "ul", label: "ul" },
        { id: "ol", tag: "ol", suffix: "ol", label: "ol" },
        { id: "li", tag: "li", suffix: "li", label: "li" },
        { id: "dl", tag: "dl", suffix: "dl", label: "dl" },
        { id: "dt", tag: "dt", suffix: "dt", label: "dt" },
        { id: "dd", tag: "dd", suffix: "dd", label: "dd" }
      ],
      demoHtml: `
<ul class="mystyle-ul">
  <li class="mystyle-li">Пункт маркированного списка 1</li>
  <li class="mystyle-li">Пункт маркированного списка 2</li>
</ul>
<ol class="mystyle-ol">
  <li class="mystyle-li">Пункт нумерованного списка 1</li>
  <li class="mystyle-li">Пункт нумерованного списка 2</li>
</ol>
<dl class="mystyle-dl">
  <dt class="mystyle-dt">Термин</dt>
  <dd class="mystyle-dd">Описание термина</dd>
</dl>
`
    },
    {
      id: "links",
      title: "Ссылки",
      elements: [
        { id: "a", tag: "a", suffix: "a", label: "a" }
      ],
      demoHtml: `
<a class="mystyle-a" href="#">Ссылка-пример</a>
`
    },
    {
      id: "tables",
      title: "Таблицы",
      elements: [
        { id: "table", tag: "table", suffix: "table", label: "table" },
        { id: "caption", tag: "caption", suffix: "caption", label: "caption" },
        { id: "thead", tag: "thead", suffix: "thead", label: "thead" },
        { id: "tbody", tag: "tbody", suffix: "tbody", label: "tbody" },
        { id: "tfoot", tag: "tfoot", suffix: "tfoot", label: "tfoot" },
        { id: "tr", tag: "tr", suffix: "tr", label: "tr" },
        { id: "th", tag: "th", suffix: "th", label: "th" },
        { id: "td", tag: "td", suffix: "td", label: "td" }
      ],
      demoHtml: `
<table class="mystyle-table">
  <caption class="mystyle-caption">Заголовок таблицы</caption>
  <thead class="mystyle-thead">
    <tr class="mystyle-tr">
      <th class="mystyle-th">Колонка 1</th>
      <th class="mystyle-th">Колонка 2</th>
    </tr>
  </thead>
  <tbody class="mystyle-tbody">
    <tr class="mystyle-tr">
      <td class="mystyle-td">Ячейка 1</td>
      <td class="mystyle-td">Ячейка 2</td>
    </tr>
    <tr class="mystyle-tr">
      <td class="mystyle-td">Ячейка 3</td>
      <td class="mystyle-td">Ячейка 4</td>
    </tr>
  </tbody>
  <tfoot class="mystyle-tfoot">
    <tr class="mystyle-tr">
      <td class="mystyle-td">Итог</td>
      <td class="mystyle-td">—</td>
    </tr>
  </tfoot>
</table>
`
    },
    {
      id: "forms",
      title: "Формы",
      elements: [
        { id: "form", tag: "form", suffix: "form", label: "form" },
        { id: "fieldset", tag: "fieldset", suffix: "fieldset", label: "fieldset" },
        { id: "legend", tag: "legend", suffix: "legend", label: "legend" },
        { id: "label", tag: "label", suffix: "label", label: "label" },
        { id: "input-text", tag: "input", suffix: "input-text", label: "input[text]" },
        { id: "input-password", tag: "input", suffix: "input-password", label: "input[password]" },
        { id: "input-email", tag: "input", suffix: "input-email", label: "input[email]" },
        { id: "input-number", tag: "input", suffix: "input-number", label: "input[number]" },
        { id: "input-range", tag: "input", suffix: "input-range", label: "input[range]" },
        { id: "input-checkbox", tag: "input", suffix: "input-checkbox", label: "input[checkbox]" },
        { id: "input-radio", tag: "input", suffix: "input-radio", label: "input[radio]" },
        { id: "input-color", tag: "input", suffix: "input-color", label: "input[color]" },
        { id: "input-date", tag: "input", suffix: "input-date", label: "input[date]" },
        { id: "input-search", tag: "input", suffix: "input-search", label: "input[search]" },
        { id: "input-submit", tag: "input", suffix: "input-submit", label: "input[submit]" },
        { id: "textarea", tag: "textarea", suffix: "textarea", label: "textarea" },
        { id: "select", tag: "select", suffix: "select", label: "select" },
        { id: "option", tag: "option", suffix: "option", label: "option" },
        { id: "button", tag: "button", suffix: "button", label: "button" }
      ],
      demoHtml: `
<form class="mystyle-form">
  <fieldset class="mystyle-fieldset">
    <legend class="mystyle-legend">Форма</legend>

    <div class="demo-form-row">
      <label class="mystyle-label" for="sc-input-text">Текстовое поле</label><br>
      <input class="mystyle-input-text" id="sc-input-text" type="text" placeholder="Введите текст">
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label" for="sc-input-password">Пароль</label><br>
      <input class="mystyle-input-password" id="sc-input-password" type="password" placeholder="••••••">
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label" for="sc-input-email">Email</label><br>
      <input class="mystyle-input-email" id="sc-input-email" type="email" placeholder="mail@example.com">
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label" for="sc-input-number">Число</label><br>
      <input class="mystyle-input-number" id="sc-input-number" type="number" value="42">
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label" for="sc-input-range">Диапазон</label><br>
      <input class="mystyle-input-range" id="sc-input-range" type="range" value="50">
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label">
        <input class="mystyle-input-checkbox" type="checkbox"> Чекбокс
      </label>
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label">
        <input class="mystyle-input-radio" type="radio"> Радио
      </label>
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label" for="sc-input-color">Цвет</label><br>
      <input class="mystyle-input-color" id="sc-input-color" type="color" value="#4f8cff">
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label" for="sc-input-date">Дата</label><br>
      <input class="mystyle-input-date" id="sc-input-date" type="date">
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label" for="sc-input-search">Поиск</label><br>
      <input class="mystyle-input-search" id="sc-input-search" type="search" placeholder="Поиск...">
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label" for="sc-textarea">Многострочное поле</label><br>
      <textarea class="mystyle-textarea" id="sc-textarea" rows="3">Текст</textarea>
    </div>

    <div class="demo-form-row">
      <label class="mystyle-label" for="sc-select">Выпадающий список</label><br>
      <select class="mystyle-select" id="sc-select">
        <option class="mystyle-option">Вариант 1</option>
        <option class="mystyle-option">Вариант 2</option>
      </select>
    </div>

    <div class="demo-form-row">
      <button class="mystyle-button" type="button">Кнопка</button>
      <input class="mystyle-input-submit" type="submit" value="Отправить">
    </div>
  </fieldset>
</form>
`
    },
    {
      id: "interactive",
      title: "Интерактивные",
      elements: [
        { id: "details", tag: "details", suffix: "details", label: "details" },
        { id: "summary", tag: "summary", suffix: "summary", label: "summary" },
        { id: "dialog", tag: "dialog", suffix: "dialog", label: "dialog" }
      ],
      demoHtml: `
<details class="mystyle-details" open>
  <summary class="mystyle-summary">Подробнее</summary>
  <p>Содержимое раскрывающегося блока.</p>
</details>

<dialog class="mystyle-dialog" open>
  <p>Содержимое диалога</p>
  <button type="button">Закрыть</button>
</dialog>
`
    }
  ];
})();