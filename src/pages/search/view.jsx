import React, { useState, useEffect } from "react"

const View = () => {
  const [state, setState] = useState({
    data: [1, 2, 3],
  })
  useEffect(() => {
    const fetchData = () => {}
    fetchData()
  }, [])
  return (
    <div className="max-w-screen-2xl h-full">
        <h1 className="text-7xl">search</h1>
    </div>
  )
}
export default View
