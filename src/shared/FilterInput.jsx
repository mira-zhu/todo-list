function FilterInput({ filterTerm, onFilterChange }) {
  return (
    <div className="space-x-2">
      <label htmlFor="filterInput">Search todos:</label>
      <input
        id="filterInput"
        type="text"
        value={filterTerm}
        onChange={(event) => onFilterChange(event.target.value)}
        placeholder="Search by title..."
        className="input w-60"
        maxLength={1000}
      ></input>
    </div>
  )

}

export default FilterInput;