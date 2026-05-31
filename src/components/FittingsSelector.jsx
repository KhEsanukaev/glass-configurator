import { useEffect, useMemo, useState } from "react";
import { getFittings } from "../api/api";

const TCMO_SITE = "https://tcmo-pro.ru";
const BACKEND_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:5001";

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
  if (lowerName.includes("хром") || lowerName.includes("pss")) return "chrome";
  if (lowerName.includes("золот") || lowerName.includes("gold")) return "gold";
  if (lowerName.includes("чёрн") || lowerName.includes("черн") || lowerName.includes("black")) {
    return "black";
  }
  if (lowerName.includes("белый") || lowerName.includes("white")) return "white";
  if (lowerName.includes("матовый") || lowerName.includes("ss (")) return "black";
  if (lowerName.includes("бронз")) return "bronze";
  return "chrome";
};

const normalizeCategory = (category) => {
  if (category === "connector") return "door_closer";
  if (category === "lock") return "glass_lock";
  return category;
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
    const category = normalizeCategory(item.category);
    let itemPhoto =
      item.photo ||
      photoById[item.id] ||
      photoById[item._id] ||
      photoByCategory[category] ||
      null;
    let itemPhotos = item.photos || null;

    if (!itemPhotos && !itemPhoto) {
      itemPhotos =
        photosByColorById[item.id] ||
        photosByColorById[item._id] ||
        photosByColorByCategory[category] ||
        null;
    }

    if (!itemPhoto && itemPhotos) {
      const color = getColorFromName(item.name);
      itemPhoto = itemPhotos[color] || null;
    }

    return {
      ...item,
      category,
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
  { id: "profile", name: "Профили и системы" },
  { id: "connector", name: "Стеклодержатели" },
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
  const [selectedSource, setSelectedSource] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadFittings = async () => {
      setLoading(true);
      try {
        const response = await getFittings({
          category: selectedCategory !== "all" ? selectedCategory : undefined,
          source: selectedSource !== "all" ? selectedSource : undefined,
          search: searchQuery.trim() || undefined,
        });

        if (response.data && response.data.length > 0) {
          const mergedFittings = mergeFallbackPhotos(response.data, options);
          setFittings(mergedFittings);
          if (onFittingsLoaded) {
            onFittingsLoaded(mergedFittings);
          }
        } else if (!searchQuery && selectedCategory === "all" && selectedSource === "all") {
          setFittings(options);
        } else {
          setFittings([]);
        }
      } catch (error) {
        console.log("Используем фурнитуру по умолчанию", error);
        setFittings(options);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadFittings, searchQuery ? 350 : 0);
    return () => clearTimeout(timer);
  }, [options, onFittingsLoaded, selectedCategory, selectedSource, searchQuery]);

  const visibleFittings = useMemo(() => {
    return fittings.filter((item) => {
      const categoryMatch =
        selectedCategory === "all" ||
        normalizeCategory(item.category) === selectedCategory;
      const sourceMatch =
        selectedSource === "all" || item.source === selectedSource;
      const searchMatch =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        (item.sku &&
          item.sku.toLowerCase().includes(searchQuery.trim().toLowerCase()));

      return categoryMatch && sourceMatch && searchMatch;
    });
  }, [fittings, selectedCategory, selectedSource, searchQuery]);

  const tcmoCount = useMemo(
    () => fittings.filter((item) => item.source === "tcmo-pro").length,
    [fittings],
  );

  return (
    <div className={"form-group fittings-selector"}>
      <div className={"fittings-selector-header"}>
        <label>Фурнитура</label>
        <a
          href={TCMO_SITE}
          target="_blank"
          rel="noopener noreferrer"
          className={"fittings-catalog-link"}
        >
          Каталог TCMO-PRO →
        </a>
      </div>

      {tcmoCount > 0 && (
        <p className={"fittings-source-note"}>
          Загружено {tcmoCount} позиций с{" "}
          <a href={TCMO_SITE} target="_blank" rel="noopener noreferrer">
            tcmo-pro.ru
          </a>
        </p>
      )}

      <div className={"fittings-filters"}>
        <input
          type="search"
          placeholder="Поиск по названию или артикулу..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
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
        <select
          value={selectedSource}
          onChange={(e) => setSelectedSource(e.target.value)}
        >
          <option value="all">Все поставщики</option>
          <option value="tcmo-pro">TCMO-PRO</option>
          <option value="internal">Локальный каталог</option>
        </select>
      </div>

      {loading && (
        <p className={"fittings-loading"}>Загрузка каталога...</p>
      )}

      {!loading && visibleFittings.length === 0 && (
        <p className={"fittings-empty"}>Ничего не найдено</p>
      )}

      <div className={"checkbox-list fittings-list"}>
        {visibleFittings.map((item) => {
          const itemId = item._id || item.id;
          const photo = getPhotoByColor(item, fittingsColor);

          return (
            <label key={itemId} className={"checkbox-item"}>
              <input
                type={"checkbox"}
                checked={selected.includes(itemId)}
                onChange={() => onToggle(itemId)}
              />
              <div className={"checkbox-item-content"}>
                <div className={"fitting-item-header"}>
                  <span className={"fitting-item-name"}>
                    {item.name}
                  </span>
                  {item.source === "tcmo-pro" && (
                    <span className={"fitting-badge fitting-badge-tcmo"}>
                      TCMO
                    </span>
                  )}
                </div>
                <div className={"fitting-item-meta"}>
                  {item.sku && <span className={"fitting-sku"}>Арт. {item.sku}</span>}
                  <span className={"fitting-price"}>
                    от {item.price} ₽ / {item.unit || "шт"}
                  </span>
                </div>
                {item.sourceUrl && (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={"fitting-source-link"}
                    onClick={(e) => e.stopPropagation()}
                  >
                    Открыть на tcmo-pro.ru
                  </a>
                )}
                {photo && (
                  <img
                    src={getPhotoSrc(photo)}
                    alt={item.name}
                    className={"fitting-image"}
                    loading="lazy"
                  />
                )}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
