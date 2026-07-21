import { CATEGORIES } from "../../data/categories";
import "./CategoryGrid.css";

/*
  CategoryGrid.jsx — purely decorative "browse by category" chips.
  There's no destinations catalog to filter in this app, so these
  don't link or filter anything — they're a visual section only, per
  the redesign brief.
*/
function CategoryGrid() {
  return (
    <div className="category-grid-section">
      <div className="ott-landing__section-head">
        <h2 className="ott-landing__section-title">Browse by Category</h2>
      </div>

      <div className="category-grid">
        {CATEGORIES.map((category) => (
          <div key={category.id} className="category-chip">
            <span className="category-chip__icon">{category.icon}</span>
            <span className="category-chip__label">{category.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CategoryGrid;
