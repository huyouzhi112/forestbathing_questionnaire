import React, { useState, useEffect, useRef } from 'react';

const SearchDropdown = ({ 
  placeholder,
  items = [], // Add default empty array
  displayField,
  selected,
  onSelect
}) => {
  const [searchText, setSearchText] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Update searchText when selected prop changes
  useEffect(() => {
    if (selected) {
      if (Array.isArray(selected)) {
        // For multi-select (tags), don't update searchText
        setSearchText('');
      } else {
        // For single select (region/poster), update searchText
        setSearchText(selected[displayField] || '');
      }
    } else {
      setSearchText('');
    }
  }, [selected, displayField]);

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setShowDropdown(false);
    }
  };

  // Handle clicking outside of dropdown
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter items based on search text
  const filteredItems = items?.filter(item =>
    item[displayField]?.toLowerCase().includes(searchText.toLowerCase())
  ) || [];

  // Handle search input change 
  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
    setShowDropdown(true);
  };

  // Handle item selection
  const handleSelect = (item) => {
    if (!Array.isArray(selected)) {
      setSearchText(item[displayField]);
    }
    onSelect(item);
    setShowDropdown(false);
  };

  const isSelected = (item) => {
    return Array.isArray(selected) 
                ? selected.some(s => s.id === item.id)
                : selected?.id === item.id;
  };

  if (!items?.length) {
    return (
      <input
        type="text"
        className="form-control mb-3"
        placeholder={placeholder}
        disabled
        value="No items available"
      />
    );
  }

  return (
    <div className="position-relative" ref={dropdownRef}>
      <input
        type="text" 
        className="form-control mb-3"
        placeholder={placeholder}
        value={searchText}
        onChange={handleSearchChange}
        onFocus={() => setShowDropdown(true)}
      />
      {showDropdown && (
        <div className="position-absolute w-full bg-white border rounded-md shadow-lg mt-1 max-h-60 overflow-auto" 
          style={{ 
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 1050,
            position: 'absolute',
            backgroundColor: '#fff',
            marginTop: '-10px'
          }}>
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className={`px-4 py-2 cursor-pointer hover:bg-gray-100 ${
                  isSelected(item) ? 'bg-gray-100' : ''
                }`}
                onClick={() => handleSelect(item)}
              >
                {item[displayField]}
              </div>
            ))
          ) : (
            <div className="px-4 py-2 text-gray-400 select-none italic">
              No results found
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchDropdown;