const item = "rounded-md border border-slate-300 bg-white px-3 py-1 text-sm disabled:opacity-50";

function Pagination({ page, totalPages, onChange }) {
    if (totalPages <= 1) return null;

    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

    return (
        <nav aria-label="Pages" className="mt-4 flex justify-center">
            <ul className="flex flex-wrap gap-1">
                <li>
                    <button type="button" className={item} disabled={page <= 1} onClick={() => onChange(page - 1)}>
                        Prev
                    </button>
                </li>

                {pages.map((p) => (
                    <li key={p}>
                        <button type="button" aria-current={p === page ? 'page' : undefined} className={p === page ? `${item} !bg-brand text-white` : item} onClick={() => onChange(p)}>
                            {p}
                        </button>
                    </li>
                ))}

                <li>
                    <button type="button" className={item} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
                        Next
                    </button>
                </li>
            </ul>
        </nav>
    );
}

export default Pagination;