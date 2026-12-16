import { useSearchParams } from 'react-router';

function StatusFilter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentStatus = searchParams.get("status") || "all";

  function handleStatusChange(status) {
    
    const nextParams = new URLSearchParams(searchParams);

    if (status === "all") {
      nextParams.delete("status");
    } else {
      nextParams.set("status", status);
    }

    // reset pagination
    nextParams.set("page", "1");
    if (!nextParams.get("limit")) {
      nextParams.set("limit", "99");
    }

    setSearchParams(nextParams);
  }

  return (
    <div className="inline-block space-x-2">
      <label htmlFor="statusFilter">Status:</label>
      <select
        id="statusFilter"
        value={currentStatus}
        onChange={e => handleStatusChange(e.target.value)}
        className="select w-40"
      >
        <option value='all'>All Todos</option>
        <option value='active'>Active Todos</option>
        <option value='completed'>Completed Todos</option>
      </select>
    </div>
  )

}

export default StatusFilter;