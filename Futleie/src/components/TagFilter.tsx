import React, { useState } from "react";
import "./TagFilter.css";

interface TagFilterProps {
  availableTags: string[];
  onSelectFilters: (
    tag: string | null,
    minPrice: number | null,
    maxPrice: number | null
  ) => void;
}

const TagFilter: React.FC<TagFilterProps> = ({
  availableTags,
  onSelectFilters,
}) => {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleTagChange = (tag: string) => {
    setSelectedTag(tag);
  };

  const handleApplyFilter = () => {
    onSelectFilters(selectedTag, minPrice, maxPrice);
  };

  const handleClearFilter = () => {
    setSelectedTag(null);
    setMinPrice(null);
    setMaxPrice(null);
    onSelectFilters(null, null, null);
  };

  return (
    <div
      className="filter-container"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <h3>Kategori</h3>
      <span>Hold over</span>
      {isHovered && (
        <div className="tag-filters">
          {/* Tag filter */}
          {availableTags.map((tag) => (
            <label key={tag} className="radio-label">
              <input
                type="radio"
                name="tag-filter"
                value={tag}
                checked={selectedTag === tag}
                onChange={() => handleTagChange(tag)}
              />
              <span>{tag}</span>
            </label>
          ))}

          {/* Prisfilter */}
          <div className="price-filter">
            <h4>Pris</h4>
            <div className="price-inputs">
              <input
                type="number"
                placeholder="Fra kr"
                value={minPrice ?? ""}
                onChange={(e) =>
                  setMinPrice(e.target.value ? Number(e.target.value) : null)
                }
              />
              <input
                type="number"
                placeholder="Til kr"
                value={maxPrice ?? ""}
                onChange={(e) =>
                  setMaxPrice(e.target.value ? Number(e.target.value) : null)
                }
              />
            </div>
          </div>

          {/* Filter-knapper */}
          <div className="filter-buttons">
            <button className="filter-btn" onClick={handleApplyFilter}>
              Vis
            </button>
            <button className="clear-btn" onClick={handleClearFilter}>
              Fjern filter
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TagFilter;
