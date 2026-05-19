import { useEffect, useMemo, useState } from "react";
import { getFittings } from "../api/api";

const BACKEND_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

const getPhotoSrc = (photo) => {
  if (!photo) return null;
  if (/^(https?:)?\/\//.test(photo)) return photo;
  return `${BACKEND_URL}${photo.startsWith("/") ? "" : "/"}${photo}`;
};

const getPhotoByColor = (item, color) => {
  if (color && item.photos && item.photos[color]) {
    return item.photos[color];
  }
  return item.photo;
};

const getColorFromName = (name) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes("хром")) return "chrome";
  if (lowerName.includes("золот")) return "gold";
  if (lowerName.includes("чёрн") || lowerName.includes("черн")) return "black";
  if (lowerName.includes("белый") || lowerName.includes("белый"))
    return "white";
  if (lowerName.includes("матовый")) return "black";
  if (lowerName.includes("бронз")) return "bronze";
  return "chrome";
};

const mergeFallbackPhotos = (items, options) => {
  const photoById = Object.fromEntries(
    options
      .filter((option) => option.id && option.photo)
      .map((option) => [option.id, option.photo]),
  );

  const photoByCategory = Object.fromEntries(
    options
      .filter((option) => option.category && option.photo)
      .map((option) => [option.category, option.photo]),
  );

  const photosByColorById = Object.fromEntries(
    options
      .filter((option) => option.id && option.photos)
      .map((option) => [option.id, option.photos]),
  );

  const photosByColorByCategory = Object.fromEntries(
    options
      .filter((option) => option.category && option.photos)
      .map((option) => [option.category, option.photos]),
  );

  return items.map((item) => {
    let itemPhoto =
      item.photo ||
      photoById[item.id] ||
      photoById[item._id] ||
      photoByCategory[item.category] ||
      null;
    let itemPhotos = item.photos || null;

    if (!itemPhotos && !itemPhoto) {
      itemPhotos =
        photosByColorById[item.id] ||
        photosByColorById[item._id] ||
        photosByColorByCategory[item.category] ||
        null;
    }

    // Если фото не найдено, попытаться извлечь из названия и photos
    if (!itemPhoto && itemPhotos) {
      const color = getColorFromName(item.name);
      itemPhoto = itemPhotos[color] || null;
    }

    return {
      ...item,
      photo: itemPhoto,
      photos: itemPhotos,
    };
  });
};

const fittingCategories = [
  { id: "all", name: "Все" },
  { id: "hinge", name: "Петли" },
  { id: "handle", name: "Ручки" },
  { id: "shower_handle", name: "Ручки для душевых" },
  { id: "door_closer", name: "Дверные доводчики" },
  { id: "glass_lock", name: "Замки для стеклянных дверей" },
];

export default function FittingsSelector({
  options,
  selected,
  onToggle,
  onFittingsLoaded,
  fittingsColor,
}) {
  const [fittings, setFittings] = useState(options);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadFittings = async () => {
      setLoading(true);
      try {
        const response = await getFittings();
        if (response.data && response.data.length > 0) {
          const mergedFittings = mergeFallbackPhotos(response.data, options);
          // Если получили фурнитуру с бэкенда, используем её с запасными фото
          setFittings(mergedFittings);
          if (onFittingsLoaded) {
            onFittingsLoaded(mergedFittings);
          }
        }
      } catch (error) {
        console.log("Используем фурнитуру по умолчанию", error);
        // Если ошибка, используем дефолтные параметры
        setFittings(options);
      } finally {
        setLoading(false);
      }
    };

    loadFittings();
  }, [options, onFittingsLoaded, fittingsColor]);

  const visibleFittings = useMemo(() => {
    if (selectedCategory === "all") {
      return fittings;
    }
    return fittings.filter((item) => item.category === selectedCategory);
  }, [fittings, selectedCategory]);

  return (
    <div className={"form-group"}>
      <label>Фурнитура</label>
      <div className={"form-group"}>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          {fittingCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      {loading && (
        <p style={{ fontSize: "12px", color: "#666" }}>Загрузка...</p>
      )}
      <div className={"checkbox-list"}>
        {visibleFittings.map((item) => (
          <label key={item._id || item.id} className={"checkbox-item"}>
            <input
              type={"checkbox"}
              checked={selected.includes(item._id || item.id)}
              onChange={() => onToggle(item._id || item.id)}
            />
            <div className={"checkbox-item-content"}>
              <span>
                {item.name} (+{item.price} ₽)
              </span>
              {getPhotoByColor(item, fittingsColor) && (
                <img
                  src={getPhotoSrc(getPhotoByColor(item, fittingsColor))}
                  alt={item.name}
                  className={"fitting-image"}
                />
              )}
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
