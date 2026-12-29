import { useState } from 'react'
import { prefetch, useApi } from '../lib/useApi'
import { Button, Empty, Loaded } from './ui'

/** A list from the API, one page at a time. */
export default function PagedList({ path, empty, className = 'space-y-3', children }) {
  const [page, setPage] = useState(1)
  const address = (n) => `${path}${path.includes('?') ? '&' : '?'}page=${n}`
  const request = useApi(address(page), { keep: true })
  return (
    <Loaded request={request}>
      {(data) =>
        data.count === 0 ? (
          <Empty>{empty}</Empty>
        ) : (
          <>
            <ul className={className}>{data.results.map((item) => children(item, request.reload))}</ul>
            {(data.previous || data.next) && (
              <div className="mt-4 flex items-center justify-between">
                <Button kind="plain" disabled={!data.previous} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <span className="text-gray-600">Page {page}</span>
                <Button kind="plain" disabled={!data.next} onPointerEnter={() => data.next && prefetch(address(page + 1))} onClick={() => setPage(page + 1)}>
                  Next
                </Button>
              </div>
            )}
          </>
        )
      }
    </Loaded>
  )
}
