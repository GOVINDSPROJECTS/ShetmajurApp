import { useState, useMemo, useEffect } from 'react';

export function useLocalPagination<T>(data: T[], pageSize: number = 20) {
    const [page, setPage] = useState(1);

    // Reset pagination when data length changes drastically (e.g. filtering)
    // or we can expose a reset function.
    useEffect(() => {
        setPage(1);
    }, [data.length]); // Simple heuristic, might need refinement if data content changes but length doesn't

    const paginatedData = useMemo(() => {
        return data.slice(0, page * pageSize);
    }, [data, page, pageSize]);

    const loadMore = () => {
        if (paginatedData.length < data.length) {
            setPage(prev => prev + 1);
        }
    };

    const resetPagination = () => setPage(1);

    return {
        data: paginatedData,
        loadMore,
        resetPagination,
        hasMore: paginatedData.length < data.length,
    };
}
