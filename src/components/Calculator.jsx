import { useMemo, useState } from "react";
import Drawing from "./Drawing";
import GlassSelector from "./GlassSelector";
import FittingsSelector from "./FittingsSelector";
import SizeInputs from "./SizeInputs";
import { saveCalculation } from "../api/api";

const glassOptions = [
  { id: "standard", name: "Стандартное закалённое стекло", pricePerM2: 1500 },
  { id: "extra_clear", name: "Матовое закалённое стекло", pricePerM2: 1700 },
  { id: "tempered", name: "Тонированное закалённое стекло", pricePerM2: 1900 },
];

const fittingsOptions = [
  {
    id: "handles",
    name: "Ручки",
    price: 250,
    category: "handle",
    photo: "/imeges/handle.jpg",
    photos: {
      chrome: "/imeges/handle.jpg",
      gold: "/imeges/handle-gold.jpg",
      black: "/imeges/handle-black.jpg",
      white: "/imeges/handle-white.jpg",
      bronze: "/imeges/handle-bronze.jpg",
    },
  },
  {
    id: "hinges",
    name: "Петли",
    price: 180,
    category: "hinge",
    photo: "/imeges/hinge-chrome.jpg",
    photos: {
      chrome: "/imeges/hinge-chrome.jpg",
      gold: "/imeges/hinge-gold.jpg",
      black: "/imeges/hinge-black.jpg",
      white: "/imeges/hinge-white.jpg",
      bronze: "/imeges/hinge-bronze.jpg",
    },
  },
  {
    id: "locks",
    name: "Замки",
    price: 320,
    category: "lock",
    photo: "/imeges/lock.jpg",
    photos: {
      chrome: "/imeges/lock.jpg",
      gold: "/imeges/lock-gold.jpg",
      black: "/imeges/lock-black.jpg",
      white: "/imeges/lock-white.jpg",
      bronze: "/imeges/lock-bronze.jpg",
    },
  },
  {
    id: "shower_handles",
    name: "Ручки для душевых",
    price: 320,
    category: "shower_handle",
    photo: "/imeges/shower-handle.jpg",
    photos: {
      chrome: "/imeges/shower-handle.jpg",
      gold: "/imeges/shower-handle-gold.jpg",
      black: "/imeges/shower-handle-black.jpg",
      white: "/imeges/shower-handle-white.jpg",
      bronze: "/imeges/shower-handle-bronze.jpg",
    },
  },
  {
    id: "door_closers",
    name: "Дверные доводчики",
    price: 450,
    category: "door_closer",
    photo: "/imeges/door-closer.jpg",
    photos: {
      chrome: "/imeges/door-closer.jpg",
      gold: "/imeges/door-closer-gold.jpg",
      black: "/imeges/door-closer-black.jpg",
      white: "/imeges/door-closer-white.jpg",
      bronze: "/imeges/door-closer-bronze.jpg",
    },
  },
  {
    id: "glass_locks",
    name: "Замки для стеклянных дверей",
    price: 380,
    category: "glass_lock",
    photo: "/imeges/glass-lock.jpg",
    photos: {
      chrome: "/imeges/glass-lock.jpg",
      gold: "/imeges/glass-lock-gold.jpg",
      black: "/imeges/glass-lock-black.jpg",
      white: "/imeges/glass-lock-white.jpg",
      bronze: "/imeges/glass-lock-bronze.jpg",
    },
  },
];

const doorOptions = [
  { id: "swing", name: "Распашная" },
  { id: "sliding", name: "Раздвижная" },
  { id: "none", name: "Без двери" },
];

const constructionOptions = [
  { id: "corner", name: "Угловая" },
  { id: "rectangular", name: "Прямоугольная" },
  { id: "pentagonal", name: "Пятиугольная" },
];

const colorOptions = [
  { id: "chrome", name: "Хром" },
  { id: "black", name: "Черный" },
  { id: "white", name: "Белый" },
  { id: "gold", name: "Золото" },
  { id: "bronze", name: "Бронза" },
];

const openingSideOptions = [
  { id: "left", name: "Левая" },
  { id: "right", name: "Правая" },
];

function buildHoles(width, height, selectedFittings) {
  if (width <= 0 || height <= 0) return [];
  const holes = [];
  if (
    selectedFittings.some(
      (item) => item.id === "handles" || item.category === "handle",
    )
  ) {
    holes.push({ x: width / 2, y: height / 2, r: 40 });
  }
  if (
    selectedFittings.some(
      (item) =>
        item.id === "locks" ||
        item.category === "lock" ||
        item.category === "glass_lock",
    )
  ) {
    holes.push({ x: width / 2, y: height / 4, r: 20 });
  }
  return holes;
}

export default function Calculator() {
  const [productType, setProductType] = useState("window");
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(1400);
  const [depth, setDepth] = useState(900);
  const [thickness, setThickness] = useState(6);
  const [glassType, setGlassType] = useState("standard");
  const [doorType, setDoorType] = useState("swing");
  const [doorSize, setDoorSize] = useState(800);
  const [selectedFittings, setSelectedFittings] = useState([]);
  const [constructionType, setConstructionType] = useState("corner");
  const [fittingsColor, setFittingsColor] = useState("chrome");
  const [openingSide, setOpeningSide] = useState("left");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [allFittings, setAllFittings] = useState(fittingsOptions);

  const glass = useMemo(
    () => glassOptions.find((item) => item.id === glassType) ?? glassOptions[0],
    [glassType],
  );

  const chosenFittings = useMemo(
    () =>
      allFittings.filter(
        (item) =>
          selectedFittings.includes(item.id) ||
          selectedFittings.includes(item._id),
      ),
    [selectedFittings, allFittings],
  );

  const area = useMemo(() => {
    const value = (width / 1000) * (height / 1000);
    return Number(value.toFixed(2));
  }, [width, height]);

  const fittingsPrice = useMemo(
    () => chosenFittings.reduce((sum, item) => sum + item.price, 0),
    [chosenFittings],
  );

  const total = useMemo(
    () => Number((area * glass.pricePerM2 + fittingsPrice).toFixed(0)),
    [area, glass.pricePerM2, fittingsPrice],
  );

  const holes = useMemo(
    () => buildHoles(width, height, chosenFittings),
    [width, height, chosenFittings],
  );

  const handleToggleFitting = (id) => {
    setSelectedFittings((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const handleCalculate = async () => {
    setLoading(true);
    setError(null);

    const calculationData = {
      productType,
      width,
      height,
      depth: productType === "shower" ? depth : null,
      thickness,
      glassType,
      glassPrice: glass.pricePerM2,
      area,
      doorType: productType === "shower" ? doorType : null,
      doorSize: productType === "shower" ? doorSize : null,
      constructionType: productType === "shower" ? constructionType : null,
      fittingsColor,
      openingSide: productType === "shower" ? openingSide : null,
      selectedFittings: selectedFittings,
      fittingsPrice,
      total,
    };

    try {
      const response = await saveCalculation(calculationData);
      setResult({
        ...calculationData,
        savedId: response.data._id || response.data.id,
        message: "Расчет успешно сохранен!",
      });
    } catch (err) {
      console.error("Ошибка при сохранении расчета:", err);
      setError(err.response?.data?.message || "Ошибка при сохранении расчета");
      // Показываем результат даже если не удалось сохранить
      setResult({
        area,
        glassPrice: glass.pricePerM2,
        fittingsPrice,
        total,
        thickness,
        doorType: productType === "shower" ? doorType : null,
        doorSize: productType === "shower" ? doorSize : null,
        constructionType: productType === "shower" ? constructionType : null,
        fittingsColor,
        openingSide: productType === "shower" ? openingSide : null,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={"calculator"}>
      <div className={"calculator-controls"}>
        <div className={"form-group"}>
          <label>Тип продукта</label>
          <select
            value={productType}
            onChange={(e) => setProductType(e.target.value)}
          >
            <option value="window">Остекление</option>
            <option value="shower">Душевая кабина</option>
            <option value="door">Дверь</option>
          </select>
        </div>

        <h2>
          {productType === "window"
            ? "Калькулятор окон"
            : productType === "shower"
              ? "Калькулятор душевых кабин"
              : "Калькулятор дверей"}
        </h2>

        <SizeInputs
          width={width}
          height={height}
          depth={depth}
          thickness={thickness}
          onWidthChange={setWidth}
          onHeightChange={setHeight}
          onDepthChange={setDepth}
          onThicknessChange={setThickness}
          showDepth={productType === "shower"}
        />

        {productType === "shower" && (
          <div className={"form-group"}>
            <label>Тип двери</label>
            <select
              value={doorType}
              onChange={(e) => setDoorType(e.target.value)}
            >
              {doorOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {productType === "shower" && (
          <div className={"form-group"}>
            <label>Ширина двери (мм)</label>
            <input
              type="number"
              min="0"
              step="10"
              value={doorSize}
              onChange={(e) => setDoorSize(Number(e.target.value) || 0)}
            />
          </div>
        )}

        {productType === "shower" && (
          <div className={"form-group"}>
            <label>Тип конструкции</label>
            <select
              value={constructionType}
              onChange={(e) => setConstructionType(e.target.value)}
            >
              {constructionOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {true && (
          <div className={"form-group"}>
            <label>Цвет фурнитуры</label>
            <select
              value={fittingsColor}
              onChange={(e) => setFittingsColor(e.target.value)}
            >
              {colorOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {productType === "shower" && (
          <div className={"form-group"}>
            <label>Сторона открывания</label>
            <select
              value={openingSide}
              onChange={(e) => setOpeningSide(e.target.value)}
            >
              {openingSideOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <GlassSelector
          options={glassOptions}
          value={glassType}
          onChange={setGlassType}
        />

        <FittingsSelector
          options={fittingsOptions}
          selected={selectedFittings}
          onToggle={handleToggleFitting}
          onFittingsLoaded={setAllFittings}
          fittingsColor={fittingsColor}
        />

        <button
          className={"button-primary"}
          onClick={handleCalculate}
          disabled={loading}
        >
          {loading ? "Сохранение..." : "Рассчитать"}
        </button>

        {error && (
          <div
            className={"error-message"}
            style={{ color: "red", marginTop: "10px" }}
          >
            ⚠️ {error}
          </div>
        )}

        {result && result.message && (
          <div
            className={"success-message"}
            style={{ color: "green", marginTop: "10px" }}
          >
            ✓ {result.message}
          </div>
        )}

        {result && (
          <div className={"calculator-result"}>
            <h3>Результат</h3>
            <p>Площадь: {result.area} м²</p>{" "}
            <p>Толщина: {result.thickness} мм</p>{" "}
            {result.doorType && (
              <p>
                Тип двери:{" "}
                {doorOptions.find((item) => item.id === result.doorType)?.name}
              </p>
            )}
            {result.constructionType && (
              <p>
                Тип конструкции:{" "}
                {
                  constructionOptions.find(
                    (item) => item.id === result.constructionType,
                  )?.name
                }
              </p>
            )}
            {result.fittingsColor && (
              <p>
                Цвет фурнитуры:{" "}
                {
                  colorOptions.find((item) => item.id === result.fittingsColor)
                    ?.name
                }
              </p>
            )}
            {result.openingSide && (
              <p>
                Сторона открывания:{" "}
                {
                  openingSideOptions.find(
                    (item) => item.id === result.openingSide,
                  )?.name
                }
              </p>
            )}{" "}
            {result.doorSize && <p>Ширина двери: {result.doorSize} мм</p>}{" "}
            <p>Цена стекла: {result.glassPrice} ₽ / м²</p>
            <p>Фурнитура: {result.fittingsPrice} ₽</p>
            <p className={"total"}>Итого: {result.total} ₽</p>
          </div>
        )}
      </div>

      <div className={"calculator-preview"}>
        <h3>Предварительный просмотр</h3>
        <Drawing
          width={width}
          height={height}
          depth={depth}
          holes={holes}
          productType={productType}
          doorType={doorType}
          doorSize={doorSize}
          openingSide={openingSide}
        />
      </div>
    </div>
  );
}
