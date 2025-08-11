import { useState, useEffect, useRef } from "react"
import spinner from "../assets/spinner.svg"
import usePhotos from "../hooks/usePhotos"

export default function List() {
  const [query, setQuery] = useState("random")
  const [pageNumber, setPageNumber] = useState(1)
  const lastPicRef = useRef()
  const searchRef = useRef()

  const photoApidata = usePhotos(query, pageNumber)
  
  useEffect(() => {
    if(lastPicRef.current) {
      const observer = new IntersectionObserver(([entry]) => {
        if(entry.isIntersecting && photoApidata.maxPages !== pageNumber){
          setPageNumber(pageNumber + 1)
          lastPicRef.current = null
          observer.disconnect()
        }
      })
      observer.observe(lastPicRef.current)
    }
  }, [photoApidata])

  function handleSubmit(e) {
    e.preventDefault()
    if(searchRef.current.value !== query && searchRef.current.value !== "") {
      setQuery(searchRef.current.value)
      setPageNumber(1)
    }
    else if(searchRef.current.value === "") {
      setQuery("random")
      setPageNumber(1)
    }
  }

  return (
    <>
        <h1 className='text-4xl'>Unsplash Clone</h1>
        <form onSubmit={handleSubmit}>
          <label className='block mb-4' htmlFor="search">Look for images...</label>
          <input
          ref={searchRef}
          placeholder="Look for something..."
          className='block w-full mb-14 text-slate-800 py-3 px-2 text-md outline-gray-500 rounded border border-slate-400'
          type='text'/>
        </form>

        {/* Error Message */}
        {photoApidata.error.status && (
          <p className="text-red-500 text-center mb-4">
            {photoApidata.error.msg}
          </p>
        )}

        {/* No results found */}
        {photoApidata.photos.length === 0 && !photoApidata.loading && !photoApidata.error.status && (
          <p className="text-gray-500 text-center mb-4">
            No results found for "{query}". Please try another search.
          </p>
        )}

        {/* List d'images */}
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(250px,_1fr))] auto-rows-[175px] gap-4 justify-center">
          {!photoApidata.loader &&
            photoApidata.photos.length !== 0 &&
            photoApidata.photos.map((photo, index) => {
              if(photoApidata.photos.length === index + 1 && photoApidata.maxPages > pageNumber) {
                return (
                  <li 
                  ref={lastPicRef}
                  key={photo.id}>
                  <img
                    className="w-full h-full object-cover"
                    src={photo.urls.regular}
                    alt={photo.alt_description}
                  />
                  </li>
                )
              }
              else {
                return (
                  <li key={photo.id}>
                  <img
                    className="w-full h-full object-cover"
                    src={photo.urls.regular}
                    alt={photo.alt_description}
                    />
                  </li>
                )
              }
            })
          }
        </ul>

        {/* Loader */}
        {(photoApidata.loading && !photoApidata.error.state) && (<img className="block mx-auto" src={spinner} alt="Loading..." />)}

        {/* No more images */}
        {photoApidata.maxPages === pageNumber && <p className="text-gray-500 text-center mt-10 mb-10">
            No more images found.
          </p>
        }
    </>
  )
}
