import { usePageThumbs } from './usePageThumbs'
import { useThumbDrag } from './useThumbDrag'
import './pageScrollbar.css'

/** v1's PageScrollbar: the page's scrollbars drawn over the page, so no lane is taken out of it. */
export function PageScrollbar() {
  const { vertical, horizontal } = usePageThumbs()
  const { dragging, grab } = useThumbDrag()

  return (
    <>
      {vertical && (
        <div className="pscroll" aria-hidden="true">
          <div
            className={`pscroll-thumb${dragging === 'y' ? ' is-dragging' : ''}`}
            style={{ top: `${vertical.start}px`, height: `${vertical.size}px` }}
            onPointerDown={(event) => grab('y', event)}
          />
        </div>
      )}
      {horizontal && (
        <div className="pscroll pscroll-x" aria-hidden="true">
          <div
            className={`pscroll-thumb${dragging === 'x' ? ' is-dragging' : ''}`}
            style={{ left: `${horizontal.start}px`, width: `${horizontal.size}px` }}
            onPointerDown={(event) => grab('x', event)}
          />
        </div>
      )}
    </>
  )
}
