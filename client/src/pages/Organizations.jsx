// client/src/pages/Organizations.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchOrgs } from "../utils/api";
import { Search, X } from "lucide-react";

function toSlug(str = "") {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const Organizations = () => {
  const [orgs, setOrgs] = useState([]);
  const [filteredOrgs, setFilteredOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    const loadOrgs = async () => {
      try {
        const data = await fetchOrgs();
        setOrgs(data);
        setFilteredOrgs(data);
      } catch (err) {
        console.error("Failed to load orgs", err);
      } finally {
        setLoading(false);
      }
    };
    loadOrgs();
  }, []);

  // Get unique categories from all orgs
  const categories = ["All", ...new Set(
    orgs.flatMap(org => org.categories || [])
  )].filter(Boolean);

  // Filter organizations based on search query and category
  useEffect(() => {
    let filtered = orgs;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(org => 
        (org.displayName || org.name)?.toLowerCase().includes(query) ||
        org.description?.toLowerCase().includes(query) ||
        org.slug?.toLowerCase().includes(query) ||
        org.categories?.some(cat => cat.toLowerCase().includes(query))
      );
    }

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter(org => 
        org.categories?.includes(selectedCategory)
      );
    }

    setFilteredOrgs(filtered);
  }, [searchQuery, selectedCategory, orgs]);

  const clearSearch = () => {
    setSearchQuery("");
    setSelectedCategory("All");
  };

  if (loading) return <p className="text-center mt-8">Loading organizations...</p>;

  return (
    <div className="orgs-container">
      <div className="orgs-header">
        <h1 className="page-title">Organizations Directory</h1>
        <p className="page-subtitle">Discover and join student organizations at FIU</p>
      </div>

      {/* Search and Filter Section */}
      <div className="search-filter-section">
        {/* Search Bar */}
        <div className="search-bar">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search organizations by name, description, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="clear-search-btn"
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className="category-filter">
          <label htmlFor="category-select">Category:</label>
          <select
            id="category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-select"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Active Filters Display */}
        {(searchQuery || selectedCategory !== "All") && (
          <div className="active-filters">
            <span className="filter-label">Active filters:</span>
            {searchQuery && (
              <span className="filter-tag">
                Search: "{searchQuery}"
                <button onClick={() => setSearchQuery("")}>×</button>
              </span>
            )}
            {selectedCategory !== "All" && (
              <span className="filter-tag">
                Category: {selectedCategory}
                <button onClick={() => setSelectedCategory("All")}>×</button>
              </span>
            )}
            <button onClick={clearSearch} className="clear-all-btn">
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="results-count">
        Showing {filteredOrgs.length} of {orgs.length} organizations
      </div>

      {/* Organizations List */}
      {filteredOrgs.length === 0 ? (
        <div className="no-results">
          <Search size={48} />
          <h3>No organizations found</h3>
          <p>Try adjusting your search or filters</p>
          <button onClick={clearSearch} className="reset-btn">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="orgs-list">
          {filteredOrgs.map((org) => {
            const slug =
              org.slug ||
              org.username ||
              toSlug(org.displayName || org.name);

            const go = () => navigate(`/orgs/${encodeURIComponent(slug)}`);

            return (
              <div
                key={org._id}
                className="org-card hover:shadow-md transition-transform transform hover:scale-[1.01]"
                onClick={go}
                onKeyDown={(e) => e.key === "Enter" && go()}
                role="button"
                tabIndex={0}
                style={{ cursor: "pointer" }}
              >
                <div className="org-logo">
                  <img
                    src={org.avatar || "https://via.placeholder.com/80"}
                    alt={org.displayName || org.name}
                  />
                </div>
                <div className="org-info">
                  <h2 className="org-name">{org.displayName || org.name}</h2>
                  <p className="org-description">
                    {org.description || "This organization hasn't added a description yet."}
                  </p>
                  {org.categories && org.categories.length > 0 && (
                    <div className="org-categories">
                      {org.categories.slice(0, 3).map((cat, idx) => (
                        <span key={idx} className="category-badge">
                          {cat}
                        </span>
                      ))}
                      {org.categories.length > 3 && (
                        <span className="category-badge">
                          +{org.categories.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="org-stats-preview">
                  <div className="stat-mini">
                    <span className="stat-value">{org.followerCount || 0}</span>
                    <span className="stat-label">Members</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Organizations;