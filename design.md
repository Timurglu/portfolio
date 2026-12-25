# Дизайн-система Silkway

Дизайн-система iOS-приложения Silkway. Документ описывает существующие коллекции Figma, роли токенов, варианты компонентов и их представление в портфолио.

## Где смотреть

- [UI-Kit в Figma](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=799-4118) — существующая страница файла.
- [Silkway · Foundations](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15037-54907) — палитра, образцы типографики, отступы, радиусы и размеры.
- [Silkway · Components](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15038-55714) — пять семейств компонентов с привязками к переменным.
- [SILKWAY PROD](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=7284-60120) — исходные экраны и варианты, на которые опирается UI-кит.
- [UI-кит на локальном сайте](http://localhost:4173/portfolio/silkway/design-system/#ui-kit) — HTML-примеры для кейса.

В новом интерфейсе Figma переменные открываются через **Variables** в левой вертикальной панели. В прежнем интерфейсе сними выделение клавишей **Esc** и открой **Design → Local variables → Open variables** справа. Коллекции доступны из любой страницы файла.

## Как устроены токены

**Базовое значение → токен с назначением → свойство компонента.** Например, `palette/ff0011` хранит красный. `color/action/default` ссылается на него, а кнопка использует этот токен для заливки. У `color/button/red` тот же базовый цвет, но другая роль. Чтобы обновить только основные действия, измени ссылку у `color/action/default`. Изменение самого `palette/ff0011` затронет все роли, которые на него ссылаются.

| Коллекция Figma | Режим | Состав и применение |
| --- | --- | --- |
| **Silkway · Primitives** | Value | 41 базовое значение. Цвета `palette/*` и числа `number/*` служат основой для ссылок из других коллекций. |
| **Silkway · Color** | Light | 37 цветовых ролей со ссылками на базовую палитру. Используются в заливках, тексте или обводках в зависимости от роли. |
| **Silkway · Typography** | Value | 36 числовых токенов для 18 стилей. У каждого стиля есть `/size` и `/line-height`. |
| **Spacing** | Mode 1 | 9 существующих переменных для промежутков и внутренних отступов в Auto Layout. |
| **Radius** | Mode 1 | 7 существующих переменных для скруглений. |
| **Size** | Mode 1 | 10 существующих переменных для ширины и высоты. |

Базовые числа типографики: `number/8`, `number/10`, `number/12`, `number/14`, `number/15`, `number/16`, `number/18`, `number/20`, `number/24`. Цветовые примитивы перечислены рядом с ролями в таблицах ниже. Суффикс `-30`, `-50` или `-70` в имени цветового примитива обозначает непрозрачность в процентах.

## Цвет

Используй `action` для состояний основных действий, `text` для текста, `icon` для иконок, `line` для границ и разделителей, `background` для поверхностей. `status` передаёт смысл результата, `button` хранит дополнительные цвета кнопок, а `keyboard` описывает цвета клавиатуры. Ошибку и успешный результат стоит обозначать также текстом или иконкой, чтобы смысл сохранялся без цвета.

Таблицы отражают значения переменных Figma. Колонка «CSS в демо» содержит только имена, уже объявленные в репозитории.

### Action

| Токен | Значение | Базовое значение | CSS в демо |
| --- | --- | --- | --- |
| `color/action/default` | `#FF0011` | `palette/ff0011` | `--kit-action` |
| `color/action/pressed` | `#C12020` | `palette/c12020` | `--kit-pressed` |
| `color/action/active` | `#9E0909` | `palette/9e0909` | `--kit-active` |
| `color/action/disabled` | `#D1D7E1` | `palette/d1d7e1` | `--kit-disabled` |

### Text

| Токен | Значение | Базовое значение | CSS в демо |
| --- | --- | --- | --- |
| `color/text/primary` | `#2A2A2A` | `palette/2a2a2a` | `--kit-ink` |
| `color/text/secondary` | `#777878` | `palette/777878` | `--kit-muted` |
| `color/text/placeholder` | `#9B9B9B` | `palette/9b9b9b` | — |
| `color/text/disabled` | `#E2E2E2` | `palette/e2e2e2` | — |
| `color/text/invert` | `#FFFFFF` | `palette/ffffff` | — |

### Icon

| Токен | Значение | Базовое значение | CSS в демо |
| --- | --- | --- | --- |
| `color/icon/primary` | `#000000` | `palette/000000` | — |
| `color/icon/secondary` | `#A1A5A9` | `palette/a1a5a9` | — |
| `color/icon/disabled` | `#C9C9C9` | `palette/c9c9c9` | — |
| `color/icon/invert` | `#FFFFFF` | `palette/ffffff` | — |

### Line

| Токен | Значение | Базовое значение | CSS в демо |
| --- | --- | --- | --- |
| `color/line/base` | `#F0F0F0` | `palette/f0f0f0` | `--kit-line` |
| `color/line/pressed` | `#D2D2D2` | `palette/d2d2d2` | — |
| `color/line/disabled` | `#FAFAFA` | `palette/fafafa` | — |
| `color/line/invert` | `#FFFFFF` | `palette/ffffff` | — |

### Background

| Токен | Значение | Базовое значение | CSS в демо |
| --- | --- | --- | --- |
| `color/background/primary` | `#FFFFFF` | `palette/ffffff` | — |
| `color/background/secondary` | `#F5F7FA` | `palette/f5f7fa` | `--kit-surface` |
| `color/background/pressed` | `#FDFDFD` | `palette/fdfdfd` | — |
| `color/background/active` | `#F7F7F7` | `palette/f7f7f7` | — |
| `color/background/disabled` | `#FBFBFB` | `palette/fbfbfb` | — |
| `color/background/invert` | `#232324` | `palette/232324` | `--kit-invert` |
| `color/background/modal` | `#000000` · 30% | `palette/000000-30` | — |
| `color/background/light` | `#FFFFFF` · 50% | `palette/ffffff-50` | — |
| `color/background/pink` | `#FFC0C0` | `palette/ffc0c0` | — |

### Status

| Токен | Значение | Базовое значение | CSS в демо |
| --- | --- | --- | --- |
| `color/status/success` | `#80C856` | `palette/80c856` | `--kit-success` |
| `color/status/warning` | `#FCCE58` | `palette/fcce58` | — |
| `color/status/error` | `#DD3333` | `palette/dd3333` | `--kit-error` |

### Keyboard

| Токен | Значение | Базовое значение | CSS в демо |
| --- | --- | --- | --- |
| `color/keyboard/blue` | `#0F77F0` | `palette/0f77f0` | — |
| `color/keyboard/grey` | `#50555C` | `palette/50555c` | — |
| `color/keyboard/light-grey` | `#CED2D9` · 70% | `palette/ced2d9-70` | — |
| `color/keyboard/white` | `#FFFFFF` | `palette/ffffff` | — |

### Button

| Токен | Значение | Базовое значение | CSS в демо |
| --- | --- | --- | --- |
| `color/button/yellow` | `#FEB200` | `palette/feb200` | — |
| `color/button/red` | `#FF0011` | `palette/ff0011` | — |
| `color/button/green` | `#21C700` | `palette/21c700` | — |
| `color/button/blue` | `#0C73FE` | `palette/0c73fe` | — |

Палитра в кейсе показывает 32 образца с продакшен-фрейма. В коллекции Figma дополнительно есть четыре роли `color/keyboard/*` и `color/background/pink`. У `Line / Disabled` в той демонстрации заливка `#FBFBFB`, у одноимённой переменной в Figma — `#FAFAFA`.

## Типографика

Шрифт продукта в исходных текстовых стилях Figma — **GT Eesti Pro Display**. `Headlines` задаёт иерархию заголовков, `Subtitle` используется для подзаголовков, `Body` — для основного текста, `Caption` — для подписей, `Button` — для надписей на кнопках, `Sale` — для коммерческих акцентов.

| Стиль Figma | Начертание | Кегль, px | Интерлиньяж, px | Префикс переменных |
| --- | --- | ---: | ---: | --- |
| `Headlines/H1, 18-24` | Medium | 18 | 24 | `type/headlines/h1-18-24` |
| `Headlines/H2, 18-24` | Regular | 18 | 24 | `type/headlines/h2-18-24` |
| `Headlines/H3, 16-20` | Regular | 16 | 20 | `type/headlines/h3-16-20` |
| `Headlines/H3 bold 16-20` | Bold | 16 | 20 | `type/headlines/h3-bold-16-20` |
| `Headlines/H2 18-24 medium` | Medium | 18 | 24 | `type/headlines/h2-18-24-medium` |
| `Headlines/H3, 16-20 medium` | Medium | 16 | 20 | `type/headlines/h3-16-20-medium` |
| `Subtitle/Regular, 14-18` | Regular | 14 | 18 | `type/subtitle/regular-14-18` |
| `Body/Regular, 14-18` | Regular | 14 | 18 | `type/body/regular-14-18` |
| `Body/Regular, 15-20` | Regular | 15 | 20 | `type/body/regular-15-20` |
| `Body/Light 12-14` | Light | 12 | 14 | `type/body/light-12-14` |
| `Caption/Regular, 12-14` | Regular | 12 | 14 | `type/caption/regular-12-14` |
| `Caption/Regular 8-10` | Regular | 8 | 10 | `type/caption/regular-8-10` |
| `Button/Medium, 14-20` | Medium | 14 | 20 | `type/button/medium-14-20` |
| `Button/Regular, 14-20` | Regular | 14 | 20 | `type/button/regular-14-20` |
| `Button/Bold 14-20` | Bold | 14 | 20 | `type/button/bold-14-20` |
| `Button/Medium 16-20` | Medium | 16 | 20 | `type/button/medium-16-20` |
| `Sale/Medium 12-20` | Medium | 12 | 20 | `type/sale/medium-12-20` |
| `Sale/H1` | Medium | 24 | 24 | `type/sale/h1` |

Например, `type/button/medium-14-20/size` ссылается на `number/14`, а `type/button/medium-14-20/line-height` — на `number/20`. Для готового оформления текста в продуктовых макетах можно применять исходный текстовый стиль, который содержит и начертание. Образцы на стенде Foundations показаны в **Inter**, HTML-витрина портфолио использует **Medeo Sans**.

## Отступы, радиусы и размеры

Эти коллекции уже существовали в исходном файле. На стенде Foundations показаны их разрешённые значения. В макете подбирай переменную по назначению: один и тот же размер может быть отступом, радиусом или габаритом и управляться отдельно.

### Spacing

| Переменная | Значение, px |
| --- | ---: |
| `spacing-x0` | 0 |
| `spacing-x0,5` | 2 |
| `spacing-x1` | 4 |
| `spacing-x1,5` | 6 |
| `spacing-x2` | 8 |
| `spacing-x3` | 12 |
| `spacing-x4` | 16 |
| `spacing-x5` | 20 |
| `spacing-x6` | 24 |

### Radius

| Переменная | Значение, px |
| --- | ---: |
| `extra-small-container` | 8 |
| `small-container` | 12 |
| `square-icon-buttons` | 12 |
| `medium-container` | 16 |
| `input` | 16 |
| `large-container` | 24 |
| `buttons-and-controls` | 32 |

### Size

| Переменная | Значение, px |
| --- | ---: |
| `size-5x-small` | 8 |
| `size-4x-small` | 12 |
| `size-3x-small` | 16 |
| `size-2x-small` | 20 |
| `size-small` | 24 |
| `size-medium` | 28 |
| `size-2x-medium` | 32 |
| `size-3x-medium` | 36 |
| `size-x2-large` | 44 |
| `size-x3-large` | 48 |

## Компоненты

На стенде **Silkway · Components** собраны варианты из SILKWAY PROD. В них к токенам привязаны подходящие заливки, обводки и свойства Auto Layout. В исходных текстовых слоях сохранены существующие стили.

| Семейство | Варианты | Что покрывает |
| --- | ---: | --- |
| [Silkway / Button](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15038-55720) | 24 | Размер, тип и состояние. Варианты основной, вторичной и акцентной кнопки. |
| [Silkway / Radiobutton](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15038-55867) | 6 | Выбранное и невыбранное состояние, включая нажатие и недоступность. |
| [Silkway / Checkbox](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15038-55882) | 7 | Обычное, нажатое, выбранное, выбранное при нажатии, недоступное, выбранное и недоступное, ошибка. |
| [Silkway / Switch](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15038-55895) | 2 | Включён и выключен. |
| [Silkway / Input](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15038-55904) | 6 | Обычное поле, фокус, заполненное, недоступное, ошибка и успешная проверка. |

Радиокнопка подходит для выбора одного варианта из группы, чекбокс — для независимого выбора, переключатель — для изменения настройки. У поля ввода используются подпись, пример значения и пояснение или сообщение об ошибке.

## Как использовать в Figma

1. Открой **Assets** и вставь экземпляр нужного компонента Silkway. Выбери размер, тип и состояние в свойствах экземпляра.
2. Для нового элемента назначь переменную через соответствующее свойство. Для заливки выбирай роль поверхности или действия, для текста — цвет текста или текстовый стиль, для Auto Layout — подходящий токен из Spacing, Radius или Size.
3. Если нужно изменить значение во всех местах с одной ролью, открой эту роль в **Variables** и переукажи её ссылку. Если меняешь базовое значение, сначала проверь, какие ещё роли на него ссылаются.
4. Проверь результат на вариантах с фокусом, нажатием, недоступностью и ошибкой, которые предусмотрены у компонента.

## Как устроена веб-версия

Этот репозиторий содержит портфолио и HTML-демо дизайн-системы. Код iOS-приложения Silkway находится за пределами этого репозитория.

Все пять блоков на сайте опираются на фреймы со страницы SILKWAY PROD.

| Блок на сайте | Исходный фрейм Figma |
| --- | --- |
| [Цветовая палитра](http://localhost:4173/portfolio/silkway/design-system/#ui-kit-colors) | [Colors](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15032-84768) |
| [Типографика](http://localhost:4173/portfolio/silkway/design-system/#ui-kit-typography) | [Text](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15032-84711) |
| [Кнопки](http://localhost:4173/portfolio/silkway/design-system/#ui-kit-buttons) | [Button](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15033-84932) |
| [Элементы управления](http://localhost:4173/portfolio/silkway/design-system/#ui-kit-controls) | [Controls](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15033-85218) |
| [Поля ввода](http://localhost:4173/portfolio/silkway/design-system/#ui-kit-inputs) | [Input](https://www.figma.com/design/AHL32NMC1k34DErPoO6OTc/Yabao---UI-Design--Copy-?node-id=15033-85331) |

| Файл | Назначение |
| --- | --- |
| [silkway-profile.html](silkway-profile.html) | Страница кейса. Палитра, типографика, кнопки, элементы управления и поля ввода размечены в HTML. |
| [css/styles.css](css/styles.css) | Общая верстка портфолио и стенды палитры и типографики Silkway. |
| [css/silkway-kit-controls.css](css/silkway-kit-controls.css) | Стили HTML-компонентов и переменные `--kit-*` внутри `.silkway-components`. |
| [assets/cases/silkway/task2/components](assets/cases/silkway/task2/components/) | SVG-иконки из Figma для HTML-примеров. |

В браузере кнопки, элементы управления и поля ввода показывают визуальные состояния компонентов. Атрибут `inert` отключает взаимодействие внутри этих блоков.

При добавлении HTML-примера, вручную или с помощью ИИ, начни с существующей разметки и классов. Внутри `.silkway-components` для основной кнопки уже есть `.kit-button.kit-accent` и переменные для её состояний.

```html
<button class="kit-button kit-accent" type="button">Продолжить</button>
```

Значения Figma и CSS сейчас поддерживаются вручную. При изменении токена сверяй его с таблицей и с конкретным объявлением `--kit-*` на сайте. Для новой роли зафиксируй назначение и базовое значение в Figma, затем добавь или обнови соответствующий CSS-токен там, где он используется.

### Карточка заказа

Пример разметки заказа из ролика. Для фона используй `color/background/secondary`, для скругления — `medium-container`, для боковых отступов — `spacing-x4`. Кнопка оплаты использует акцентный цвет и компактный размер.

```html
<article class="order-card">
  <header>
    <h3>Заказ от 11 июня</h3>
    <span>№ 0006786886690</span>
  </header>
  <strong>128 499 ¥</strong>
  <span>2 товара</span>
  <button class="kit-button kit-accent kit-compact">
    Оплатить
  </button>
</article>
```
