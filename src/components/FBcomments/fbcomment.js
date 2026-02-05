'use client'
import { useEffect } from 'react';
import './fbcomments.css'
function FacebookComments({ slug })
{
  useEffect(() =>
  {
    if (typeof window !== 'undefined' && window.FB)
    {
      window.FB.XFBML.parse(); // Re-initialize Facebook Comments Plugin
    }
  }, [slug]);

  return (
    <div className="fb-comments"
      data-href={`https://phim247.vn/xem-phim/${slug}`}
      data-width="100%"
      data-numposts="5">
    </div>
  );
}

export default FacebookComments;