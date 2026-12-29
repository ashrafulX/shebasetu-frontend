import { useState } from 'react'
import { useApi } from '../lib/useApi'
import { Button, Empty, Loaded } from './ui'

/** A list from the API, one page at a time. */
export default function PagedList({ path, empty, children }) {
  const [page, setPage] = useState(1)
  const request = useApi(`${path}${path.includes('?') ? '&' : '?'}page=${page}`)
  return (
    <Loaded request={request}>
      {(data) =>
        data.count === 0 ? (
          <Empty>{empty}</Empty>
        ) : (
          <>
            <ul className="space-y-3">{data.results.map((item) => children(item, request.reload))}</ul>
            {(data.previous || data.next) && (
              <div className="mt-4 flex items-center justify-between">
                <Button kind="plain" disabled={!data.previous} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <span className="text-gray-600">Page {page}</span>
                <Button kind="plain" disabled={!data.next} onClick={() => setPage(page + 1)}>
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
