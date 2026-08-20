# 🏋️ 3D Anatomy Prompt & Visual Style Guide (FitPulse / GymHelper)

> **Стандарт и регламент 3-уровневой генерации 3D-анатомических иллюстраций упражнений.**

---

## 1. 🛑 Шлюз строгой проверки и автоматического отклонения

1. **Мышечные пучки:** Точное совпадение с `prototype/exercises_data.js` по цветам (Красный #EF4444, Оранжевый #F97316, Голубой #06B6D4).
2. **Изоляция пучков (Zero-Leakage):** Запрет паразитной подсветки боковых дельт, бицепсов, пресса и ног.
3. **Единый оттенок кожи (Skin Tone Uniformity):** Вся кожа тела, лица и шеи обязана быть строго **матовой темно-графитовой монохромной (`#1F2937`)**. Появление естественного телесного/бежевого цвета — **автоматическое отклонение ❌**.
4. **Экипировка и ракурс:** Черные шорты, черные кроссовки, объемный ракурс 3/4.

---

## 2. 👤 Единый персонаж и промпт-якорь
- `Ultra-shredded elite aesthetic bodybuilder physique with 6% body fat, deeply chiseled 8-pack abdominals, massive separated vascular quadriceps with deep cuts, razor-sharp muscle fiber striations and aesthetic V-taper frame. Handsome athletic male face with short neat black styled side-part hair and strong defined jawline, wearing black athletic gym shorts and black gym sneakers, with uniform matte dark charcoal monochrome muscular skin across entire body and face.`

---

## 3. 📐 Параметры кадра
- `Single athletic male model centered in frame, solo male model, medium full-body studio framing, athlete occupies 75-80% of vertical frame height with dark studio padding around edges, dynamic 3/4 elevated isometric top-side angle view, perfect square framing.`
- Флаги: `--ar 1:1 --v 6.0`.
