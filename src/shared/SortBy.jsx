function SortBy({ sortBy, sortDirection, onSortByChange, onSortDirectionChange }) {
  return (
    <>
      <div className="inline-block space-x-2">
        <label htmlFor="sortby">Sort by:</label>
        <select 
          id="sortby"
          value={sortBy}
          onChange={(event) => onSortByChange(event.target.value)}
          className="select w-40"
        >
          <option value="createdAt">Created At</option>
          <option value="title">Title</option>
        </select>
      </div>
      <div className="inline-block space-x-2">
        <label htmlFor="order">Order:</label>
        <select 
          id="order"
          value={sortDirection}
          onChange={(event) => onSortDirectionChange(event.target.value)}
          className="select w-40"
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>
    </>
  )
}

export default SortBy;