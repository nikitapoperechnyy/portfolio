# Как добавлять изображения и видео

## Структура папок

Материалы кейсов складываются по проектам:

```text
assets/
  cases/
    pastoral/
    posart/
    university-design/
    gryadut-priklyucheniya/
    kolobok/
  experiments/
```

Используйте латиницу, лапслок и дефисы без пробелов:

```text
pastoral-cover.png
pastoral-gameplay-01.png
pastoral-generator-grid-01.png
pastoral-process-01.png
```

## Подготовка изображений

- Основной формат исходников: PNG, экспортированный из Figma. Сайт напрямую поддерживает PNG, дополнительная конвертация в WebP не обязательна.
- JPG можно использовать для фотографий без прозрачности; SVG — для схем и векторной графики.
- Цветовое пространство: sRGB.
- Обложка проекта: 1880 × 1080 px.
- Основная ширина изображений внутри кейса: 1880 px. Высота может отличаться в зависимости от содержания макета.
- Вертикальные и дополнительные изображения можно экспортировать в естественных пропорциях — в кейсе они не будут принудительно обрезаться.
- Для PNG используйте Figma Export `1x`, если сам фрейм уже имеет ширину 1880 px.
- Желательно оптимизировать PNG перед публикацией. Ориентир — до 1–2 MB на изображение, если качество интерфейса и мелкого текста сохраняется.

Не увеличивайте маленькие исходники искусственно. Скриншоты интерфейсов лучше оставлять в PNG, чтобы сохранить мелкий текст и линии.

## Одно изображение на странице кейса

Внутри `<article class="case-content">` можно добавлять любое количество таких блоков:

```html
<figure class="case-image">
  <img
    src="../assets/cases/pastoral/pastoral-gameplay-01.png"
    alt="Generated island environment in the Pastoral prototype"
    loading="lazy"
  >
  <figcaption>Generated island environment with variable connections.</figcaption>
</figure>
```

## Сетка из нескольких изображений

```html
<div class="case-gallery">
  <figure class="case-image case-image--wide">
    <img src="../assets/cases/pastoral/pastoral-overview.png" alt="Pastoral overview" loading="lazy">
    <figcaption>Prototype overview.</figcaption>
  </figure>
  <figure class="case-image">
    <img src="../assets/cases/pastoral/pastoral-generator-01.png" alt="Grid generator" loading="lazy">
    <figcaption>Grid-based generator.</figcaption>
  </figure>
  <figure class="case-image">
    <img src="../assets/cases/pastoral/pastoral-generator-02.png" alt="Island generator" loading="lazy">
    <figcaption>Island-based generator.</figcaption>
  </figure>
</div>
```

На мобильном экране такая сетка автоматически становится одноколоночной.

## Локальное видео

MP4-файл положить в папку проекта или `assets/experiments/`. Рекомендуемый кодек — H.264, разрешение до 1920 × 1080, без чрезмерно высокого битрейта.

```html
<video controls muted playsinline preload="metadata" poster="assets/experiments/january-dump-cover.webp">
  <source src="assets/experiments/january-dump.mp4" type="video/mp4">
</video>
```

Большое видео лучше не хранить внутри сайта: оно увеличивает размер Netlify-публикации.

## Видео с Kinescope

В Kinescope нужно открыть видео, выбрать вариант публикации или встраивания и скопировать iframe-код. В карточке эксперимента изображение можно заменить на iframe:

```html
<figure class="experiment-item experiment-item--wide" data-category="generative">
  <iframe
    src="https://kinescope.io/embed/VIDEO_ID"
    allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
    allowfullscreen
    loading="lazy"
    title="january dump"
  ></iframe>
  <figcaption>
    <span>january dump</span>
    <span>TouchDesigner · 2025</span>
  </figcaption>
</figure>
```

Лучше использовать именно embed-ссылку или готовый код Kinescope, а не ссылку на страницу просмотра. Для видео внутри компактной сетки желательно иметь отдельную WebP-обложку; воспроизведение можно открывать по нажатию, чтобы несколько плееров не загружались одновременно.

## Добавление эксперимента

1. Поместить обложку в `assets/experiments/`.
2. Скопировать одну карточку `.experiment-item` в `index.html`.
3. Заменить имя файла, название, год и инструмент.
4. Указать категорию в `data-category`.
5. Если появляется новая категория, добавить кнопку с совпадающим `data-filter`.

Значение кнопки и `data-category` должно совпадать буквально.
